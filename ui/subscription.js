function backoff(attempt, limit) {
  return Math.min(limit, 500 * 2 ** Math.min(attempt, 5))
}

// One read or long poll per visible surface. A manual refresh supersedes either.
export function subscribe({ call, load, apply, failed, interval }) {
  let visible = false,
    closed = false,
    foreground = false,
    legacy = false
  let timer,
    controller,
    snapshot,
    failures = 0

  function cancel() {
    clearTimeout(timer)
    controller?.abort()
  }
  function schedule(action, ms) {
    if (visible && !closed) timer = setTimeout(action, ms)
  }
  function retry(error) {
    if ([401, 403].includes(error.status)) snapshot = undefined
    failed(error)
    schedule(read, backoff(failures++, interval))
  }
  async function read(next, manual = false) {
    if (closed || (!manual && !visible)) return
    cancel()
    foreground = manual
    const { signal } = (controller = new AbortController())
    if (next) {
      snapshot = undefined
      legacy = false
    }
    try {
      const value = await load(snapshot, next, signal)
      if (signal.aborted) return
      snapshot = value
      apply(value)
      failures = 0
      foreground = false
      if (visible && snapshot?.cursor && !legacy) watch()
      else schedule(read, interval)
    } catch (error) {
      if (signal.aborted) return
      foreground = false
      retry(error)
    }
  }
  async function watch() {
    if (!visible || closed) return
    const { signal } = (controller = new AbortController())
    const started = Date.now()
    try {
      const result = await call('changes', { cursor: snapshot.cursor }, signal)
      if (signal.aborted) return
      if (typeof result?.changed !== 'boolean') legacy = true
      else if (result.changed || snapshot.invites?.some((invite) => invite.expires <= Date.now())) {
        // Let a burst settle, including the foreground refresh after our own write.
        schedule(read, 60)
        return
      } else {
        // A proxy that returns immediately must not create a busy loop.
        const delay = 200 - (Date.now() - started)
        if (delay > 0) schedule(watch, delay)
        else watch()
        return
      }
    } catch (error) {
      if (signal.aborted) return
      if (![400, 404, 405, 501].includes(error.status)) return retry(error)
      legacy = true
    }
    schedule(read, interval)
  }
  return {
    refresh: (next) => read(next, true),
    setVisible(value) {
      if (closed || visible === value) return
      visible = value
      if (foreground) return
      if (visible) read()
      else cancel()
    },
    close() {
      closed = true
      cancel()
      snapshot = undefined
    },
  }
}

// Debounce user input once. While a read is running, collapse background
// changes into one follow-up without cancelling the result already on its way.
export function createQuery({ load, apply, failed, delay = 0 }) {
  let timer,
    retry,
    controller,
    failures = 0,
    pending = false,
    first = true,
    closed = false
  function pause() {
    clearTimeout(timer)
    clearTimeout(retry)
    timer = undefined
    pending = false
    controller?.abort()
    controller = undefined
  }
  async function reload() {
    if (closed) return
    pause()
    const { signal } = (controller = new AbortController())
    try {
      const value = await load(signal)
      if (signal.aborted) return
      failures = 0
      apply(value)
    } catch (error) {
      if (signal.aborted) return
      failed(error)
      // A quiet team may never emit another change. Recover even when this was
      // the only failed read. Never keep retrying a denial or missing record.
      const status = error.status
      if (!status || status === 408 || status === 429 || status >= 500) {
        if (!pending) retry = setTimeout(reload, backoff(failures++, 2500))
      } else {
        pending = false
        failures = 0
      }
    } finally {
      if (!signal.aborted) {
        controller = undefined
        if (pending) reload()
      }
    }
  }
  return {
    notify() {
      if (closed || timer !== undefined) return
      if (controller) pending = true
      else if (first && delay) timer = setTimeout(reload, delay)
      else reload()
      first = false
    },
    reload,
    pause,
    close() {
      closed = true
      pause()
    },
  }
}

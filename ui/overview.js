// Never carry a local cache between identities, including a re-pair on the same machine.
function sameDevice(a, b) {
  return (
    a?.teamId &&
    a.teamId === b.teamId &&
    a.me?.id &&
    a.me.id === b.me?.id &&
    a.me.deviceId &&
    a.me.deviceId === b.me.deviceId
  )
}

// UI pickers also need older projects, evidence and predecessor issues. Keep each response bounded.
export async function readOverview(call, previous, signal, rechecks = 0) {
  const since = previous?.cursor
  const first = await call('overview', since ? { since } : {}, signal)
  const allowed = new Set(first.libraries.map((l) => l.id))
  if (first.delta) {
    if (!since || !sameDevice(previous, first)) {
      if (!since) throw Error('无法同步团队空间，请重试')
      return readOverview(call, undefined, signal)
    }
    const replaced = new Set(first.removed)
    const items = []
    for (const item of first.items) {
      if (allowed.has(item.libraryId) && !replaced.has(item.id)) items.push(item)
      replaced.add(item.id)
    }
    for (const item of previous.items) {
      if (allowed.has(item.libraryId) && !replaced.has(item.id)) items.push(item)
    }
    items.sort((a, b) => b.updatedAt - a.updatedAt)
    return { ...first, items, more: false }
  }
  if (!first.more) return first
  const rows = new Map(first.items.map((item) => [item.id, item]))
  let page = first
  let offset = page.items.length
  while (page.more) {
    const last = page.items.at(-1)
    const position = first.cursor && last ? { before: { id: last.id, updatedAt: last.updatedAt } } : { offset }
    page = await call('search', { limit: 1000, ...position }, signal)
    const count = rows.size
    for (const item of page.items) if (allowed.has(item.libraryId)) rows.set(item.id, item)
    if (rows.size === count) break
    offset += page.items.length
  }
  const complete = { ...first, items: [...rows.values()], more: false }
  if (!first.cursor) return complete
  // Apply updates and recheck permissions before exposing a multi-page result.
  // An expired cursor can require a restart. Bound retries under sustained churn.
  if (rechecks >= 3) throw Error('资料库正在更新，请重试')
  return readOverview(call, complete, signal, rechecks + 1)
}

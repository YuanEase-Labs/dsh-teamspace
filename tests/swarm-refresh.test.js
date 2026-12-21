import test from 'node:test'
import assert from 'node:assert/strict'
import { setImmediate as flush } from 'node:timers/promises'
import { team } from './helpers.js'
import { Store } from '../src/store.js'
import { subscribe, createQuery } from '../ui/subscription.js'
import { readOverview } from '../ui/overview.js'

const row = (id, updatedAt, libraryId = 'visible') => ({ id, updatedAt, libraryId })
const before = {
  me: { id: 'member', deviceId: 'laptop' },
  teamId: 'design',
  cursor: 'first',
  libraries: [{ id: 'visible' }, { id: 'private' }],
  items: [row('revoked', 6, 'private'), row('archived', 5), row('kept', 4), row('edited', 3), row('older', 2)],
  notifications: [{ id: 'private-note' }],
}
test('a change keeps old pickers complete and drops revoked libraries, archives and stale inbox entries', async () => {
  const requests = []
  const next = await readOverview(async (op, args) => {
    requests.push([op, args])
    return {
      ...before,
      cursor: 'second',
      libraries: [{ id: 'visible' }],
      delta: true,
      removed: ['archived'],
      notifications: [],
      items: [row('new', 8), row('edited', 7), row('oops', 6, 'private')],
    }
  }, before)
  assert.deepEqual(next.items, [row('new', 8), row('edited', 7), row('kept', 4), row('older', 2)])
  assert.deepEqual(next.notifications, [])
  assert.deepEqual(requests, [['overview', { since: 'first' }]])
  assert.equal(before.items.at(-2).updatedAt, 3)
})

test('never merge summaries from a different team or paired identity', async () => {
  for (const change of [
    { teamId: 'other' },
    { me: { ...before.me, deviceId: 'desktop' } },
    { me: { ...before.me, id: 'other' } },
  ]) {
    const current = { ...before, ...change, cursor: 'new-session', items: [row('only-new-team', 5)] }
    const next = await readOverview(
      async (op, args) => (args?.since ? { ...current, delta: true, removed: [], items: [] } : current),
      before,
    )
    assert.deepEqual(next.items, current.items)
  }
})

test('legacy and full replacements follow every page and never reintroduce old summaries', async () => {
  for (const previous of [before, { ...before, cursor: undefined }]) {
    const next = await readOverview(
      async (op, args) =>
        op === 'overview'
          ? { libraries: [{ id: 'visible' }], items: [row('first', 3)], more: true }
          : { items: [row('page' + args.offset, 3 - args.offset)], more: args.offset === 1 },
      previous,
    )
    assert.deepEqual(
      next.items.map((item) => item.id),
      ['first', 'page1', 'page2'],
    )
    assert.equal(next.more, false)
  }
})

function fakeFeed(t, initial = { cursor: 'v1', unread: 0 }) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] })
  const seen = [],
    errors = [],
    changes = [],
    reads = []
  let snapshot = initial
  const feed = subscribe({
    call(op, args, signal) {
      assert.equal(op, 'changes')
      return new Promise((resolve, reject) => changes.push({ cursor: args.cursor, signal, resolve, reject }))
    },
    load(previous, next, signal) {
      reads.push({ previous, next, signal })
      return next || snapshot
    },
    apply: (value) => seen.push(value),
    failed: (error) => errors.push(error),
    interval: 6000,
  })
  t.after(() => feed.close())
  return {
    feed,
    seen,
    changes,
    errors,
    reads,
    returning: (value) => {
      snapshot = value
    },
    async tick(ms = 0) {
      t.mock.timers.tick(ms)
      await flush()
    },
  }
}

test('an idle connection waits with the last displayed cursor and coalesces writes before the next read', async (t) => {
  const { feed, changes, seen, tick, returning } = fakeFeed(t)
  feed.setVisible(true)
  await tick()
  assert.equal(changes[0].cursor, 'v1')
  await tick(8000)
  changes[0].resolve({ changed: false })
  await tick()
  assert.equal(seen.length, 1)
  assert.equal(changes[1].cursor, 'v1')
  changes[1].resolve({ changed: true })
  await tick()
  assert.equal(seen.length, 1)
  returning({ cursor: 'v3', unread: 2 })
  await tick(90)
  assert.equal(seen.at(-1).unread, 2)
  assert.equal(changes[2].cursor, 'v3')
})

test('old hosts without a cursor or changes support keep polling at their original interval', async (t) => {
  for (const mode of ['no-cursor', 'unknown-op', 'invalid-response']) {
    await t.test(mode, async (t) => {
      const { feed, changes, seen, tick, returning } = fakeFeed(
        t,
        mode === 'no-cursor' ? { unread: 0 } : undefined,
      )
      feed.setVisible(true)
      await tick()
      if (mode === 'unknown-op') changes[0].reject(Object.assign(Error('unknown op'), { status: 400 }))
      if (mode === 'invalid-response') changes[0].resolve({})
      await tick()
      returning({ cursor: mode === 'no-cursor' ? undefined : 'v2', unread: 4 })
      await tick(5999)
      assert.equal(seen.length, 1)
      await tick(1)
      assert.equal(seen.at(-1).unread, 4)
      assert.equal(changes.length, mode === 'no-cursor' ? 0 : 1)
    })
  }
})

test('revoke clears the prior snapshot, retries with backoff and never merges the old identity', async (t) => {
  const { feed, changes, reads, errors, tick, returning } = fakeFeed(t)
  feed.setVisible(true)
  await tick()
  changes[0].reject(Object.assign(Error('unauthorized'), { status: 401 }))
  await tick()
  assert.equal(errors[0].status, 401)
  await tick(100)
  assert.equal(reads.length, 1)
  returning({ cursor: 'v4', unread: 1 })
  await tick(6000)
  assert.ok(!reads[1].previous)
  assert.equal(changes[1].cursor, 'v4')
})

test('a delayed passive response cannot replace a foreground save or a new connection', async (t) => {
  const { feed, changes, seen, reads, tick, returning } = fakeFeed(t)
  feed.setVisible(true)
  await tick()
  const pending = Promise.withResolvers()
  returning(pending.promise)
  changes[0].resolve({ changed: true })
  await tick()
  await tick(90)
  assert.equal(reads.length, 2)
  await feed.refresh({ cursor: 'after-save', unread: 0 })
  assert.equal(reads[1].signal.aborted, true)
  pending.resolve({ cursor: 'stale', unread: 10 })
  await tick()
  assert.equal(seen.at(-1).cursor, 'after-save')
  assert.equal(changes.at(-1).cursor, 'after-save')
  feed.setVisible(false)
  assert.equal(changes.at(-1).signal.aborted, true)
  changes.at(-1).resolve({ changed: true })
  await tick(6000)
  assert.equal(reads.length, 3)
  returning({ cursor: 'shown', unread: 3 })
  feed.setVisible(true)
  await tick()
  assert.equal(seen.at(-1).unread, 3)
  feed.close()
  assert.equal(changes.at(-1).signal.aborted, true)
  await tick(6000)
  assert.equal(reads.length, 4)
})

test('notifications do not restart search debounce or starve slow reads, and stale results cannot publish after a scope switch', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const jobs = [],
    results = []
  const query = createQuery({
    delay: 200,
    load: (signal) => new Promise((resolve) => jobs.push({ signal, resolve })),
    apply: (value) => results.push(value),
    failed: assert.fail,
  })
  query.notify()
  for (let n = 0; n < 5; n++) {
    t.mock.timers.tick(50)
    query.notify()
  }
  assert.equal(jobs.length, 1)
  jobs[0].resolve('first')
  await flush()
  assert.deepEqual(results, ['first'])
  assert.equal(jobs.length, 2)
  const reload = query.reload()
  assert.equal(jobs[1].signal.aborted, true)
  jobs[1].resolve('stale')
  jobs[2].resolve('fresh')
  await reload
  query.notify()
  query.close()
  assert.equal(jobs[3].signal.aborted, true)
  jobs[3].resolve('no-longer-visible')
  await flush()
  assert.deepEqual(results, ['first', 'fresh'])
})

test('paired devices update the changed detail and mentions, keep older items, then lose access on revocation', async (t) => {
  const store = new Store(':memory:', '评审组')
  t.after(() => store.close())
  const join = (name, ticket) => {
    const { token } = store.dispatch(null, { op: 'join', name, ticket })
    return (op, args = {}) => store.dispatch(token, { ...args, op })
  }
  const owner = join('李工', store.bootstrap().ticket)
  const user = join('张工', owner('invite').ticket)
  const { me, libraries } = user('overview')
  const lib = owner('library.create', { title: '试制预算', grants: { [me.id]: 'edit' } })
  const older = owner('doc.save', { title: '项目清单', libraryId: libraries[0].id })
  const doc = owner('doc.save', { title: '报价', libraryId: lib.id })
  const toArchive = owner('doc.save', { title: '旧版', libraryId: lib.id })
  const before = await readOverview(user)
  const find = (view, item) => view.items.find((i) => i.id === item.id)
  owner('comment', { id: doc.id, body: '@张工 请确认' })
  owner('archive', { id: toArchive.id, version: toArchive.version })
  const changed = await readOverview(user, before)
  assert.equal(changed.delta, true)
  assert.equal(changed.unread, 1)
  assert.equal(changed.notifications[0].itemId, doc.id)
  assert.ok(!find(changed, toArchive))
  assert.notStrictEqual(find(changed, doc), find(before, doc))
  assert.strictEqual(find(changed, older), find(before, older))
  owner('library.share', { id: lib.id, version: lib.version, grants: {} })
  const removed = await readOverview(user, changed)
  assert.deepEqual(
    removed.items.map((item) => item.id),
    [older.id],
  )
  assert.equal(removed.unread, 0)
  assert.deepEqual(removed.notifications, [])
  assert.ok(!removed.libraries.some((l) => l.id === lib.id))
})

test('own writes cancel the queued passive refresh, and expiring invites are rechecked on idle', async (t) => {
  const { feed, changes, seen, tick, returning } = fakeFeed(t)
  feed.setVisible(true)
  await tick()
  changes[0].resolve({ changed: true })
  await tick()
  returning({ cursor: 'saved', unread: 0, invites: [{ expires: 6000 }] })
  await feed.refresh()
  await tick(8000)
  assert.equal(seen.length, 2)
  assert.equal(changes[1].cursor, 'saved')
  changes[1].resolve({ changed: false })
  await tick()
  returning({ cursor: 'saved', unread: 0, invites: [] })
  await tick(90)
  assert.deepEqual(seen.at(-1).invites, [])
})

test('network failures back off on repeated reads, reconnect and resume with the latest cursor', async (t) => {
  const { feed, changes, seen, reads, errors, tick, returning } = fakeFeed(t)
  feed.setVisible(true)
  await tick()
  changes[0].reject(new Error('lost connection'))
  await tick()
  assert.equal(errors.length, 1)
  const read = Promise.withResolvers()
  returning(read.promise)
  await tick(499)
  assert.equal(reads.length, 1)
  await tick(1)
  read.reject(new Error('still offline'))
  await tick()
  assert.equal(errors.length, 2)
  returning({ cursor: 'recovered', unread: 3 })
  await tick(999)
  assert.equal(reads.length, 2)
  await tick(1)
  assert.equal(seen.at(-1).unread, 3)
  assert.equal(changes.at(-1).cursor, 'recovered')
})

test('hidden panels cancel pending queries and resume from a clean read', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const jobs = [],
    seen = []
  const query = createQuery({
    delay: 200,
    load: (signal) => new Promise((resolve) => jobs.push({ signal, resolve })),
    apply: (value) => seen.push(value),
    failed: assert.fail,
  })
  query.notify()
  query.pause()
  t.mock.timers.tick(250)
  assert.equal(jobs.length, 0)
  query.notify()
  query.pause()
  assert.equal(jobs[0].signal.aborted, true)
  jobs[0].resolve('revoked')
  query.notify()
  jobs[1].resolve('current')
  await flush()
  assert.deepEqual(seen, ['current'])
  query.close()
})

test(
  'a live feed receives mentions and drops revoked content over the paired TLS route',
  { timeout: 15000 },
  async (t) => {
    const { host, join } = await team(t)
    const client = await join('唐工')
    const { me } = await client('overview')
    const lib = await host('library.create', { title: '招标', grants: { [me.id]: 'view' } })
    const doc = await host('doc.save', { title: '询价', libraryId: lib.id })
    let next = Promise.withResolvers()
    const feed = subscribe({
      call: client,
      load: (previous, _, signal) => readOverview(client, previous, signal),
      apply: (value) => next.resolve(value),
      failed: (error) => next.reject(error),
      interval: 6000,
    })
    try {
      feed.setVisible(true)
      const first = await next.promise
      assert.ok(first.items.some((item) => item.id === doc.id))
      next = Promise.withResolvers()
      await host('comment', { id: doc.id, body: '@唐工 请确认' })
      const notified = await next.promise
      assert.equal(notified.unread, 1)
      assert.equal(notified.notifications[0].itemId, doc.id)
      next = Promise.withResolvers()
      await host('library.share', { id: lib.id, version: lib.version, grants: {} })
      const withheld = await next.promise
      assert.equal(withheld.unread, 0)
      assert.ok(!withheld.items.some((item) => item.id === doc.id))
      assert.ok(!withheld.libraries.some((l) => l.id === lib.id))
      next = Promise.withResolvers()
      const denied = assert.rejects(next.promise, { status: 401 })
      await host('revoke', { memberId: me.id })
      await denied
    } finally {
      feed.close()
    }
  },
)

test('a transient detail error heals on a quiet team, while permission errors await a new scope', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const network = Object.assign(Error('host busy'), { status: 503 })
  const denied = Object.assign(Error('access revoked'), { status: 403 })
  const responses = [network, 'recovered', denied, 'unexpected']
  const seen = []
  const query = createQuery({
    load: async () => {
      const value = responses.shift()
      if (value instanceof Error) throw value
      return value
    },
    apply: (value) => seen.push(value),
    failed: (error) => seen.push(error.status),
  })
  t.after(() => query.close())
  query.notify()
  await flush()
  t.mock.timers.tick(499)
  await flush()
  assert.deepEqual(seen, [503])
  t.mock.timers.tick(1)
  await flush()
  assert.deepEqual(seen, [503, 'recovered'])
  await query.reload()
  t.mock.timers.tick(6000)
  await flush()
  assert.deepEqual(seen, [503, 'recovered', 403])
})

test('new data, visibility changes and disposal cancel queued retries', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const seen = []
  const query = createQuery({
    load: async () => {
      throw Error('offline')
    },
    failed: (e) => seen.push(e.message),
    apply: assert.fail,
  })
  query.notify()
  await flush()
  t.mock.timers.tick(200)
  query.notify()
  await flush()
  t.mock.timers.tick(300)
  await flush()
  assert.equal(seen.length, 2)
  query.pause()
  t.mock.timers.tick(6000)
  await flush()
  assert.equal(seen.length, 2)
  query.notify()
  await flush()
  query.close()
  t.mock.timers.tick(6000)
  await flush()
  assert.equal(seen.length, 3)
})

test('a denied or missing detail cancels any already queued reread', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  for (const status of [401, 403, 404]) {
    const result = Promise.withResolvers()
    const seen = []
    const query = createQuery({
      load: () => result.promise,
      apply: assert.fail,
      failed: (e) => seen.push(e.status),
    })
    query.notify()
    query.notify()
    result.reject(Object.assign(Error('denied'), { status }))
    await flush()
    t.mock.timers.tick(15000)
    await flush()
    assert.deepEqual(seen, [status])
    query.close()
  }
})

test('background retries space out to 2.5 seconds and recover within fifteen seconds on an idle feed', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] })
  const attempts = [],
    seen = []
  const query = createQuery({
    load: async () => {
      attempts.push(Date.now())
      if (Date.now() < 12000) throw Object.assign(Error('offline'), { status: 502 })
      return 'available'
    },
    failed: () => {},
    apply: (value) => seen.push(value),
  })
  t.after(() => query.close())
  query.notify()
  await flush()
  for (let n = 0; n < 30; n++) {
    t.mock.timers.tick(500)
    await flush()
  }
  assert.deepEqual(attempts, [0, 500, 1500, 3500, 6000, 8500, 11000, 13500])
  assert.deepEqual(seen, ['available'])
})

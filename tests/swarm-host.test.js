import { Store } from '../src/store.js'
import { readOverview } from '../ui/overview.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { team, denied } from './helpers.js'
import { PairedAgent, readInvite, send } from '../src/network.js'
import { setTimeout as delay } from 'node:timers/promises'

test('50 co-located members join with distinct valid invitations and invalid requests still hit the quota', async (t) => {
  const { host, join } = await team(t)
  const results = await Promise.allSettled(Array.from({ length: 49 }, (_, i) => join('同事' + i)))
  assert.deepEqual(
    results.filter((x) => x.status === 'rejected').map((x) => x.reason.status),
    [],
  )
  assert.equal((await host('overview')).members.length, 50)
  const addr = readInvite((await host('invite')).invite)
  for (let n = 0; n < 25; n++) await denied(send(addr, { op: 'overview' }), 401)
  await denied(send(addr, { op: 'overview' }), 429)
})
test('A paired client receives private changes only when admitted, including revocation and expired cursors', async (t) => {
  const { host, join } = await team(t)
  const viewer = await join('小陈')
  const who = (await viewer('overview')).me
  const lib = await host('library.create', { title: '保密' })
  const start = await viewer('overview')
  assert.ok(start.cursor)
  const wake = viewer('changes', { cursor: start.cursor })
  const id = (await host('doc.save', { title: '秘密图纸', libraryId: lib.id, body: '原文' })).id
  assert.equal(await Promise.race([wake, delay(55, 'asleep')]), 'asleep')
  const shared = await host('library.share', { id: lib.id, version: 1, grants: { [who.id]: 'view' } })
  assert.deepEqual(await wake, { changed: true })
  const after = await viewer('overview', { since: start.cursor })
  assert.ok(!after.delta && after.items.some((x) => x.id === id))
  await host('library.share', { id: lib.id, version: shared.version, grants: {} })
  assert.deepEqual(await viewer('changes', { cursor: after.cursor }), { changed: true })
  const out = await viewer('overview', { since: after.cursor })
  assert.ok(!out.delta && !out.items.some((x) => x.id === id))
  assert.ok(!(await viewer('overview', { since: 'previous-host' })).delta)
  assert.ok(!(await viewer('overview', { since: (await host('overview')).cursor })).delta)
  const invalidated = viewer('changes', { cursor: out.cursor })
  await delay(35)
  await host('revoke', { memberId: who.id })
  await denied(invalidated, 401)
})
test('Incremental overview tracks content, comment counts, inbox reads, archive, and live updates', async (t) => {
  const { host, join } = await team(t)
  const viewer = await join('老林')
  const start = await viewer('overview')
  assert.ok(start.cursor)
  const libraryId = start.libraries[0].id
  const item = await host('doc.save', { title: '发布单', body: '核对', libraryId })
  await host('comment', { id: item.id, body: '@老林 校验' })
  const changed = await viewer('overview', { since: start.cursor })
  assert.equal(changed.delta, true)
  assert.equal(changed.items.length, 1)
  assert.equal(changed.items[0].commentCount, 1)
  assert.equal(changed.unread, 1)
  await viewer('read', { id: changed.notifications[0].id })
  const read = await viewer('overview', { since: changed.cursor })
  assert.equal(read.unread, 0)
  assert.deepEqual(read.items, [])
  await host('archive', { id: item.id, version: 1 })
  const archived = await viewer('overview', { since: read.cursor })
  assert.deepEqual(archived.removed, [item.id])
  assert.deepEqual(archived.items, [])
  await host('archive', { id: item.id, version: 1, archived: false })
  assert.equal((await viewer('overview', { since: archived.cursor })).items[0].id, item.id)
  const again = await viewer('overview')
  assert.notEqual(again.cursor, archived.cursor)
  const wait = viewer('changes', { cursor: again.cursor })
  await delay(25)
  await host('doc.save', { id: item.id, version: 1, title: '修改标题' })
  assert.deepEqual(await wait, { changed: true })
  assert.equal((await viewer('overview', { since: again.cursor })).items[0].title, '修改标题')
})

test('An administrator cancelling a personal invite also invalidates its issuer', async (t) => {
  const { host, join } = await team(t)
  const user = await join('潘工')
  await user('invite', { personal: true })
  const view = await user('overview')
  assert.equal(view.invites.length, 1)
  await host('cancelInvite', { id: view.invites[0].id })
  const changed = await user('overview', { since: view.cursor })
  assert.notEqual(changed.cursor, view.cursor)
  assert.deepEqual(changed.invites, [])
})
test('Archiving an earlier row during initial pagination cannot permanently skip a later row', async (t) => {
  const db = new Store(':memory:', '水样复核')
  t.after(() => db.close())
  const { token } = db.dispatch(null, { op: 'join', name: '赵工', ticket: db.bootstrap().ticket })
  const api = (op, args = {}) => db.dispatch(token, { ...args, op })
  const libraryId = api('overview').libraries[0].id
  const actual = new Set()
  for (let i = 0; i < 1003; i++) actual.add(api('doc.save', { libraryId, title: '记录' + i }).id)
  const target = api('overview').items[0]
  let first = true
  const view = await readOverview((op, args) => {
    if (op === 'search' && first) {
      first = false
      api('archive', { id: target.id, version: 1 })
      actual.delete(target.id)
    }
    return api(op, args)
  })
  const synced = await readOverview(api, view)
  assert.equal(synced.items.length, 1002)
  assert.deepEqual(new Set(synced.items.map((i) => i.id)), actual)
  assert.ok(!view.items.some((i) => i.id === target.id))
})
test('A single paired device reuses verified TLS across sequential reads and writes only for its current host', async (t) => {
  const { Device } = await import('../src/device.js')
  const { channel } = await import('node:diagnostics_channel')
  const { host, client, dir, defer } = await team(t)
  const user = await new Device(dir + '/transport').open()
  defer(() => user.close())
  await user.request({ op: 'join', name: '何工', ...(await host('invite')) })
  const sockets = []
  const requests = channel('http.client.request.start')
  const record = ({ request }) => sockets.push(request.socket)
  requests.subscribe(record)
  try {
    const { libraries } = await user.request({ op: 'overview' })
    const item = await user.request({ op: 'doc.save', title: '首检', libraryId: libraries[0].id })
    assert.equal((await user.request({ op: 'get', id: item.id })).title, '首检')
    assert.equal((await user.request({ op: 'ping' })).teamId, user.config.teamId)
    assert.equal(sockets.length, 4)
    assert.ok(sockets[0]?.encrypted)
    assert.equal(new Set(sockets).size, 1)
    const target = { ...user.config.server, token: user.config.token }
    const original = user.agent
    for (const patch of [
      { pin: '0'.repeat(64) },
      { ca: target.ca + '\n' },
      { port: target.port === 65535 ? 65534 : target.port + 1 },
      { host: '10.0.0.1' },
    ]) {
      await assert.rejects(send({ ...target, ...patch }, { op: 'ping' }, undefined, original), {
        code: 'identity',
      })
    }
    assert.equal(sockets.length, 4)
    const wrong = { ...target, pin: '0'.repeat(64) }
    const wrongAgent = new PairedAgent(wrong)
    defer(() => wrongAgent.destroy())
    await denied(send(wrong, { op: 'ping' }, undefined, wrongAgent), 502)
    const other = await client('second-team')
    await other('create', { team: '新项目', name: '施工', host: '127.0.0.1', port: 0 })
    await denied(user.request({ op: 'relocate', host: '127.0.0.1', port: (await other('status')).port }), 502)
    assert.equal((await user.request({ op: 'get', id: item.id })).title, '首检')
    assert.equal(sockets.at(-1), sockets[0])
    await user.request({ op: 'leave' })
    await assert.rejects(send(target, { op: 'ping' }, undefined, original), { code: 'identity' })
    await user.request({ op: 'join', name: '何工', ...(await other('invite')) })
    assert.equal((await user.request({ op: 'overview' })).team, '新项目')
    assert.notEqual(sockets.at(-1), sockets[0])
  } finally {
    requests.unsubscribe(record)
  }
})

test('The first read on an idle connection survives a fast host restart', async (t) => {
  const { host, client, join } = await team(t)
  const user = await join('柯工')
  const expected = await user('overview')
  await host.stop()
  await client('host')
  const restored = await user('overview', { since: expected.cursor })
  assert.equal(restored.teamId, expected.teamId)
  assert.ok(!restored.delta)
})

test('Eight views of the same device can wait for a change without blocking a foreground read', async (t) => {
  const { host, join } = await team(t)
  const user = await join('王师傅')
  const { cursor, libraries } = await user('overview')
  const views = Promise.allSettled(Array.from({ length: 8 }, () => user('changes', { cursor })))
  await delay(35)
  const check = await user('ping')
  assert.ok(check.memberId)
  await host('doc.save', { libraryId: libraries[0].id, title: '工作交接' })
  assert.deepEqual(
    (await views).map((r) => r.value?.changed || r.reason?.status),
    Array(8).fill(true),
  )
})
test('First save immediately after a restart is transmitted exactly once', async (t) => {
  const { host, client, join } = await team(t)
  const user = await join('沈工')
  const { libraries } = await user('overview')
  await host.stop()
  const next = await client('host')
  const item = await user('doc.save', { title: '唯一交接单', libraryId: libraries[0].id })
  assert.deepEqual(
    (await next('search', { kind: 'doc' })).items.map((i) => i.id),
    [item.id],
  )
})
test('Closing one window preserves another subscription and revocation invalidates further waits', async (t) => {
  const { Device } = await import('../src/device.js')
  const { dir, defer, host } = await team(t)
  const device = await new Device(dir + '/shared-client').open()
  defer(() => device.close())
  await device.request({ op: 'join', name: '何工', ...(await host('invite')) })
  const view = await device.request({ op: 'overview' })
  const signal = new AbortController()
  const change = { op: 'changes', cursor: view.cursor }
  const left = device.request(change, signal.signal)
  const right = device.request(change)
  signal.abort()
  await assert.rejects(left, { name: 'AbortError' })
  await host('doc.save', { title: '交接', libraryId: view.libraries[0].id })
  assert.deepEqual(await right, { changed: true })
  await host('revoke', { memberId: view.me.id })
  await assert.rejects(device.request({ op: 'changes' }), (e) => e.status === 401)
})

test('Large libraries transfer identical summaries to old and gzip-aware clients without crossing access scopes', async (t) => {
  const { Device } = await import('../src/device.js')
  const { request } = await import('node:https')
  const { gunzipSync } = await import('node:zlib')
  const { dir, defer, host, join } = await team(t)
  const device = await new Device(dir + '/transfer').open()
  defer(() => device.close())
  await device.request({ op: 'join', name: '陈工', ...(await host('invite')) })
  const other = await join('罗工')
  const user = (op, args = {}) => device.request({ op, ...args })
  const initial = await user('overview')
  const libraryId = initial.libraries[0].id
  for (let i = 0; i < 150; i++) await host('doc.save', { libraryId, title: '首检生产单 ' + i })
  const restricted = await host('library.create', { title: '保密', grants: { [initial.me.id]: 'view' } })
  const doc = await host('doc.save', { libraryId: restricted.id, title: '保密生产单' })
  const raw = (gzip) =>
    new Promise((resolve, reject) => {
      const { server, token } = device.config
      const req = request(
        {
          host: server.host,
          port: server.port,
          ca: server.ca,
          servername: 'teamspace.lan',
          method: 'POST',
          agent: false,
          path: '/v1/teamspace',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + token,
            ...(gzip ? { 'Accept-Encoding': 'gzip' } : {}),
          },
        },
        (res) => {
          const body = []
          res.on('data', (chunk) => body.push(chunk))
          res.on('end', () => resolve({ body: Buffer.concat(body), encoding: res.headers['content-encoding'] }))
        },
      )
      req.on('error', reject)
      req.end(JSON.stringify({ op: 'overview' }))
    })
  const old = await raw(false),
    packed = await raw(true)
  assert.equal(old.encoding, undefined)
  assert.equal(packed.encoding, 'gzip')
  assert.ok(packed.body.length < old.body.length / 2)
  assert.deepEqual(JSON.parse(gunzipSync(packed.body)), JSON.parse(old.body))
  const view = await user('overview')
  assert.equal(view.items.length, 151)
  assert.ok(view.items.some((i) => i.id === doc.id))
  assert.equal((await other('overview')).items.length, 150)
  await host('library.share', { id: restricted.id, version: 1, grants: {} })
  const revoked = await user('overview', { since: view.cursor })
  assert.equal(revoked.items.length, 150)
  assert.ok(!revoked.items.some((i) => i.id === doc.id))
  const update = await host('doc.save', { id: revoked.items[0].id, version: 1, title: '修改后的生产单' })
  await user('comment', { id: update.id, body: '已核对' })
  const row = (await other('overview')).items.find((r) => r.id === update.id)
  assert.equal(row.title, update.title)
  assert.equal(row.commentCount, 1)
})

test('Revoking a library during compression prevents sending the obsolete snapshot', async (t) => {
  const { Device } = await import('../src/device.js')
  const { dir, defer } = await team(t)
  const owner = await new Device(dir + '/isolated-host').open()
  const viewer = await new Device(dir + '/isolated-reader').open()
  defer(() => viewer.close())
  defer(() => owner.close())
  await owner.request({ op: 'create', team: '交接', name: '管理员', host: '127.0.0.1', port: 0 })
  await viewer.request({ op: 'join', name: '读者', ...(await owner.request({ op: 'invite' })) })
  const store = owner.hub.store
  const dispatch = store.dispatch.bind(store)
  const write = (op, args) => dispatch(owner.config.token, { op, ...args })
  const grants = { [viewer.config.memberId]: 'view' }
  let lib = write('library.create', { title: '内部', grants })
  for (let i = 0; i < 120; i++) write('doc.save', { libraryId: lib.id, title: '样本' + i })
  for (const op of ['overview', 'search']) {
    let pending = true
    store.dispatch = (token, input) => {
      const result = dispatch(token, input)
      if (pending && op === input.op) {
        pending = false
        assert.equal(result.items.length, 120)
        queueMicrotask(() => {
          lib = write('library.share', { id: lib.id, version: lib.version, grants: {} })
        })
      }
      return result
    }
    const view = await viewer.request({ op, limit: 200 })
    assert.equal(pending, false)
    assert.equal(view.items.length, 0)
    assert.ok(!view.libraries?.some((l) => l.id === lib.id))
    lib = write('library.share', { id: lib.id, version: lib.version, grants })
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { team, denied } from './helpers.js'
import { Store } from '../src/store.js'

test('A second administrator computer cannot disconnect the actual desktop host, including after restart and address changes', async (t) => {
  const { host, client } = await team(t)
  const other = await client('other')
  await other('join', await host('invite', { personal: true }))
  const owner = (await host('overview')).me
  const verify = async (local) => {
    await denied(other('revokeDevice', { id: owner.deviceId }), 409)
    assert.ok((await other('overview')).devices.find((d) => d.id === owner.deviceId).hosting)
    assert.equal((await local('overview')).me.deviceId, owner.deviceId)
  }
  await verify(host)
  await host.stop()
  const restored = await client('host')
  await verify(restored)
  const { host: address, port } = await restored('relocate', { host: '127.0.0.1', port: 0 })
  await other('relocate', { host: address, port })
  await verify(restored)
})

test('The last device can leave only after handing libraries to another editor. Reusing a name cannot recover old permissions.', async (t) => {
  const { host, join } = await team(t)
  const user = await join('徐工')
  const recipient = await join('金工')
  const member = (await user('overview')).me
  const next = (await recipient('overview')).me
  const secret = await host('library.create', { title: '预算', grants: { [member.id]: 'edit' } })
  const lib = await user('library.create', { title: '工艺记录', grants: { [next.id]: 'edit' } })
  await denied(user('leave'), 409)
  await denied(host('revokeDevice', { id: member.deviceId }), 409)
  await denied(recipient('library.transfer', { id: lib.id, version: lib.version, memberId: next.id }), 403)
  await denied(
    user('library.transfer', { id: lib.id, version: lib.version, memberId: (await host('overview')).me.id }),
    403,
  )
  await user('library.transfer', { id: lib.id, version: lib.version, memberId: next.id })
  await denied(user('library.share', { id: lib.id, version: 2, teamRole: 'view' }), 403)
  assert.equal((await recipient('overview')).libraries.find((l) => l.id === lib.id).access, 'owner')
  assert.equal((await user('overview')).libraries.find((l) => l.id === lib.id).access, 'edit')
  await user('leave')
  assert.ok(!(await host('overview')).members.some((m) => m.id === member.id))
  const fresh = await join('徐工', 'replacement')
  assert.notEqual((await fresh('overview')).me.id, member.id)
  assert.ok(!(await fresh('overview')).libraries.some((l) => [lib.id, secret.id].includes(l.id)))
})

test('Editing access governs assignment. Revocation unassigns current work, removes notifications and access without exposing private libraries.', async (t) => {
  const { host, join } = await team(t)
  const user = await join('小莫')
  const { me } = await user('overview')
  const priv = await user('library.create', { title: '私有' })
  const lib = await host('library.create', { title: '设计', grants: { [me.id]: 'edit' } })
  const project = await host('project.save', { title: '目标', key: 'D1', libraryId: lib.id })
  const issue = await host('issue.save', { title: '设计变更', projectId: project.id, assignee: me.id })
  const downgraded = await host('library.share', { id: lib.id, version: 1, grants: { [me.id]: 'view' } })
  const actual = await host('get', { id: issue.id })
  assert.equal(actual.details.assignee, null)
  assert.equal(actual.version, 2)
  assert.ok(downgraded.readers.includes(me.id))
  assert.ok(!downgraded.editors.includes(me.id))
  assert.equal((await host('get', { id: issue.id, version: 1 })).details.assignee, me.id)
  assert.equal((await user('inbox')).unread, 0)
  const removed = await host('library.share', { id: lib.id, version: 2, grants: {} })
  assert.ok(!removed.readers.includes(me.id))
  const shared = (await host('overview')).libraries[0]
  const p = await host('project.save', { title: '全组', key: 'D2', libraryId: shared.id })
  const i = await host('issue.save', { title: '试制', projectId: p.id, assignee: me.id })
  await host('revoke', { memberId: me.id })
  assert.equal((await host('get', { id: i.id })).details.assignee, null)
  assert.ok(!(await host('overview')).libraries.some((l) => l.id === priv.id))
  await denied(user('overview'), 401)
})

test('A project and its issues remain selectable after the first thousand newer records', async (t) => {
  const store = new Store(':memory:', '档案组')
  t.after(() => store.close())
  const { token } = store.dispatch(null, { op: 'join', name: '张工', ticket: store.bootstrap().ticket })
  const api = (op, args = {}) => store.dispatch(token, { ...args, op })
  const libraryId = api('overview').libraries[0].id
  const p = api('project.save', { libraryId, title: '首个项目', key: 'PM' })
  const i = api('issue.save', { projectId: p.id, title: '工序确认' })
  for (let n = 0; n < 1001; n++) api('doc.save', { libraryId, title: '试验 ' + n })
  const data = api('overview')
  assert.ok(data.more)
  const { readOverview } = await import('../ui/overview.js')
  const view = await readOverview(api)
  assert.ok(view.items.some((row) => row.id === p.id))
  assert.ok(view.items.some((row) => row.id === i.id))
  assert.equal(new Set(view.items.map((row) => row.id)).size, 1003)
})

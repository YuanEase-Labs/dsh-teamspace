import test from 'node:test'
import assert from 'node:assert/strict'
import { team, denied } from './helpers.js'

test('Native tools share the same library ACL and version checks. Model output omits credentials, local chat IDs and device lists', async (t) => {
  const { host, join } = await team(t)
  const worker = await join('小邓')
  const meta = await worker.run('overview')
  assert.equal(meta.me.name, '小邓')
  assert.equal(meta.devices, undefined)
  assert.equal(meta.invites, undefined)
  assert.equal(meta.me.deviceId, undefined)
  const libraryId = meta.libraries[0].id
  const doc = await host.run('document', { libraryId, title: '节拍', body: '30 秒' })
  const result = await worker.run('search', { query: '节拍' })
  assert.equal(result.items[0].id, doc.id)
  assert.equal((await worker.run('read', { id: doc.id })).body, '30 秒')
  await denied(worker.run('document', { id: doc.id, version: 0, body: '旧版' }), 409)
  const restricted = await host('library.create', { title: '隔离' })
  await denied(worker.run('document', { libraryId: restricted.id, title: '无权写入' }), 404)
  await denied(worker.run('search', { op: 'invite' }), 400)
  const idea = await worker.run('idea', { libraryId, title: '缩短空行程', sourceIds: [doc.id] })
  const project = await worker.run('project', { libraryId, key: 'LINE', title: '试验线' })
  const issue = await worker.run('convert', { id: idea.id, version: 1, projectId: project.id })
  await worker.run('issue', { id: issue.id, version: 1, status: 'in_progress' })
  await worker.run('bind', { id: 'LINE-1' })
  await denied(worker.run('bind', { id: issue.id, sessionId: 'someone-else' }), 400)
  const copy = await worker.run('read', { id: issue.id })
  assert.ok(!JSON.stringify(copy).includes('this-device-only'))
  assert.equal((await worker('get', { id: issue.id })).bindings[0].sessionId, 'this-device-only')
  await host.run('comment', { id: issue.id, body: '@小邓 预计何时完成？' })
  assert.equal((await worker.run('inbox')).notifications[0].itemId, issue.id)
})

test('Writes ask for DSH approval, preserve denials, and do not register membership or permission tools', async (t) => {
  const { host } = await team(t)
  assert.ok(host.tools.size >= 10)
  for (const name of ['document', 'idea', 'convert', 'issue', 'project', 'comment', 'bind']) {
    assert.equal((await host.gate('teamspace_' + name)).kind, 'ask')
    assert.equal((await host.gate('teamspace_' + name, 'deny')).kind, 'deny')
  }
  for (const name of ['teamspace_search', 'teamspace_read', 'teamspace_inbox', 'unrelated']) {
    assert.equal((await host.gate(name)).kind, 'allow')
  }
  for (const name of host.tools.keys()) assert.doesNotMatch(name, /invite|grant|share|device|revoke|join/)
})

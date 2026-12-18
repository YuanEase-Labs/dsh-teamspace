import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join as path } from 'node:path'
import { team, denied } from './helpers.js'

test('Only the binding device can locally resolve and detach a DSH session, including after restart', async (t) => {
  const { host, join, client, dir } = await team(t)
  let member = await join('老杨', 'A')
  const { me, libraries } = await member('overview')
  const peer = await client('A2')
  await peer('join', { invite: (await member('invite', { personal: true })).invite, label: '工作站' })
  const p = await host('project.save', { libraryId: libraries[0].id, title: '改造', key: 'QC' })
  const issue = await host('issue.save', { projectId: p.id, title: '完成校准', assignee: me.id })
  const sessionId = 'local-session-d43a47f0'
  await member('session.bind', { id: issue.identifier, sessionId })
  const remote = await host('get', { id: issue.id })
  assert.deepEqual(remote.bindings, [{ memberId: me.id, local: false }])
  assert.equal(JSON.stringify(remote).includes(sessionId), false)
  for (const file of readdirSync(path(dir, 'host', 'host'))) {
    assert.equal(readFileSync(path(dir, 'host', 'host', file)).includes(sessionId), false)
  }
  assert.equal((await peer('get', { id: issue.id })).bindings[0].sessionId, undefined)
  await denied(peer('session.unbind', { id: issue.id }), 404)
  await denied(host('session.unbind', { id: issue.id }), 404)
  await host('comment', { id: issue.id, body: '@老杨 请问进展如何？' })
  await member.stop()
  member = await client('A')
  const n = (await member('inbox')).notifications[0]
  const linked = await member('get', { id: n.itemId })
  assert.deepEqual(linked.bindings, [{ memberId: me.id, local: true, sessionId }])
  await member('session.bind', { id: issue.id, sessionId: 'updated-session' })
  const mine = (await member('get', { id: issue.id })).bindings
  assert.equal(mine.length, 1)
  assert.equal(mine[0].sessionId, 'updated-session')
  await member('session.unbind', { id: issue.id })
  assert.deepEqual((await host('get', { id: issue.id })).bindings, [])
  await member('session.bind', { id: issue.id, sessionId })
  await host('revokeDevice', { id: me.deviceId })
  assert.deepEqual((await host('get', { id: issue.id })).bindings, [])
})

test('Session links are only for issues inside the active member’s access', async (t) => {
  const { host, join } = await team(t)
  const member = await join('同事')
  const personal = await host('library.create', { title: '私人' })
  const p = await host('project.save', { libraryId: personal.id, title: '试验', key: 'LAB' })
  const i = await host('issue.save', { projectId: p.id, title: '打样' })
  await denied(member('session.bind', { id: i.id, sessionId: 'local' }), 404)
  await denied(host('session.bind', { id: p.id, sessionId: 'local' }), 400)
  await denied(host('session.bind', { id: i.id, sessionId: '' }), 400)
})

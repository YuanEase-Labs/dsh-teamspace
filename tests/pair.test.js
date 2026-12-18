import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fixture, denied } from './helpers.js'

test('A new host admits a member once. A revoked device loses access immediately.', async (t) => {
  const { client } = fixture(t)
  const host = await client('mac')
  const b = await client('win')
  const c = await client('nuc')
  assert.equal((await host('status')).connected, false)
  await host('create', { team: '研发小组', name: '林工', host: '127.0.0.1', port: 0 })
  const { invite } = await host('invite')
  await b('join', { name: '张工', invite })
  await denied(c('join', { name: '陈工', invite }), 401)
  const snapshot = await b('overview')
  assert.equal(snapshot.team, '研发小组')
  assert.deepEqual(snapshot.members.map((m) => m.name).sort(), ['张工', '林工'])
  assert.equal(snapshot.me.role, 'member')
  await denied(b('invite'))
  assert.equal(JSON.stringify(snapshot).includes(invite), false)
  await host('revoke', { memberId: snapshot.me.id })
  await denied(b('overview'), 401)
})

import { startHub, readInvite, send } from '../src/network.js'
import { join as pathJoin } from 'node:path'
import { readFileSync } from 'node:fs'
import { team } from './helpers.js'

test('Forged destination cannot receive a pairing ticket. Tickets expire and can be cancelled.', async (t) => {
  const { client, dir } = fixture(t)
  const a = await startHub({ dir: pathJoin(dir, 'a'), team: 'A', port: 0 })
  const b = await startHub({ dir: pathJoin(dir, 'b'), team: 'B', port: 0 })
  t.after(async () => {
    await a.close()
    await b.close()
  })
  const invite = a.bootstrap().invite
  const { ticket, ...target } = readInvite(invite)
  await denied(send(target, { op: 'overview' }), 401)
  await denied(send({ ...target, pin: b.info.pin }, { op: 'join', ticket, name: '橙子' }), 502)
  await denied(send({ ...target, port: b.info.port }, { op: 'join', ticket, name: '橙子' }), 502)
  await denied(send({ ...target, host: '203.0.113.2' }, { op: 'join', ticket, name: '橙子' }), 400)
  const admin = await client('admin')
  await admin('join', { name: '橙子', invite })
  const user = await client('user')
  const invitation = await admin('invite')
  await admin('cancelInvite', { id: invitation.id })
  await denied(user('join', { invite: invitation.invite, name: '阿青' }), 401)
  const later = await admin('invite')
  a.store.run('UPDATE invites SET expires=0')
  await denied(user('join', { invite: later.invite, name: '阿青' }), 401)
})

test('Separate computers can share one identity and revoke just one device across restarts.', async (t) => {
  const { host, join, client, dir } = await team(t)
  const a = await join('安琪')
  const b = await client('laptop')
  const { invite } = await a('invite', { personal: true })
  await b('join', { invite, label: '便携电脑' })
  const { me } = await b('overview')
  assert.equal(me.id, (await a('overview')).me.id)
  assert.notEqual(me.deviceId, (await a('overview')).me.deviceId)
  assert.equal((await host('overview')).members.length, 2)
  const { token } = JSON.parse(readFileSync(pathJoin(dir, 'laptop', 'device.json')))
  assert.equal(readFileSync(pathJoin(dir, 'host', 'host', 'team.sqlite')).includes(token), false)
  await host.stop()
  await denied(b('overview'), 503)
  const restored = await client('host')
  assert.equal((await restored('overview')).team, '精密制造小组')
  await a('revokeDevice', { id: me.deviceId })
  await denied(b('overview'), 401)
  assert.equal((await a('overview')).me.name, '安琪')
})

test('Two clients racing on an invite cannot both get in', async (t) => {
  const { host, client } = await team(t)
  const a = await client('A'),
    b = await client('B')
  const { invite } = await host('invite')
  const outcomes = await Promise.allSettled([
    a('join', { invite, name: 'Alice' }),
    b('join', { invite, name: 'Bob' }),
  ])
  assert.equal(outcomes.filter((o) => o.status === 'fulfilled').length, 1)
  assert.equal(outcomes.find((o) => o.status === 'rejected').reason.status, 401)
  assert.equal((await host('overview')).members.length, 2)
})

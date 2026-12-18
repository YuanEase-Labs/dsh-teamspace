import test from 'node:test'
import assert from 'node:assert/strict'
import { team, denied } from './helpers.js'
import { startHub } from '../src/network.js'
import { join as path } from 'node:path'

test('A host can change port without losing data. Paired members follow manually, retaining the original certificate', async (t) => {
  const { host, join, dir, defer } = await team(t)
  const member = await join('小陶')
  const original = await host('status')
  const { me, libraries } = await member('overview')
  const doc = await member('doc.save', { libraryId: libraries[0].id, title: '设备记录' })
  await denied(host('relocate', { host: '0.0.0.0', port: 42331 }), 400)
  const other = await startHub({ dir: path(dir, 'other'), team: 'Other', port: 0 })
  defer(() => other.close())
  await denied(host('relocate', { host: original.host, port: other.info.port }), 409)
  assert.equal((await host('get', { id: doc.id })).title, doc.title)
  await denied(member('relocate', { host: original.host, port: other.info.port }), 502)
  assert.equal((await member('status')).port, original.port)
  const updated = await host('relocate', { host: original.host, port: 0 })
  assert.notEqual(updated.port, original.port)
  await denied(member('overview'), 503)
  await member('relocate', { host: updated.host, port: updated.port })
  assert.equal((await member('overview')).me.id, me.id)
  assert.equal((await member('get', { id: doc.id })).title, doc.title)
})
test('Only paired clients can disconnect and pair again. Forgetting a revoked computer works offline', async (t) => {
  const { host, join } = await team(t)
  const member = await join('甲')
  await denied(host('leave'), 409)
  const personal = await member('invite', { personal: true })
  const me = (await member('overview')).me
  await member('leave')
  assert.equal((await member('status')).connected, false)
  const root = await host('overview')
  assert.ok(!root.devices.some((d) => d.id === me.deviceId))
  await denied(member('join', { invite: personal.invite }), 401)
  await member('join', { name: '乙', invite: (await host('invite')).invite })
  await host('revoke', { memberId: (await member('overview')).me.id })
  await member('leave')
  assert.equal((await member('status')).connected, false)
})

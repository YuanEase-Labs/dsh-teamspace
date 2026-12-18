import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'
import { fixture, denied } from './helpers.js'
import { readInvite, send } from '../src/network.js'
import { startHub } from '../src/network.js'

const script = resolve('bin/teamspace.js')
const args = ['--host', '127.0.0.1', '--port', '0', '--team', '工艺组']
test('Dedicated host, short-lived bootstrap, an online backup and a pinned restore', async (t) => {
  const { client, dir, defer } = fixture(t)
  const base = join(dir, 'nuc'),
    out = join(dir, 'snapshot'),
    code = join(base, 'first-pairing.txt')
  const child = spawn(process.execPath, [script, 'serve', '--data', base, ...args], {
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let log = ''
  for (const channel of [child.stdout, child.stderr]) channel.on('data', (b) => (log += b.toString()))
  const stopped = once(child, 'exit')
  defer(async () => {
    if (child.exitCode === null && !child.signalCode) child.kill()
    await stopped
  })
  for (let i = 0; i < 200 && !existsSync(code) && child.exitCode === null; i++) await delay(50)
  assert.ok(existsSync(code), 'A new headless host must provide a local first-pairing.txt')
  const invite = readFileSync(code, 'utf8').trim()
  const { host, port, ca, pin } = readInvite(invite)
  await denied(send({ host, port, ca, pin }, { op: 'overview' }), 401)
  if (process.platform !== 'win32') assert.equal(statSync(code).mode & 0o777, 0o600)
  const admin = await client('admin')
  await admin('join', { invite, name: '顾工' })
  const { me, libraries } = await admin('overview')
  assert.equal(me.role, 'owner')
  for (let i = 0; i < 40 && existsSync(code); i++) await delay(100)
  assert.ok(!existsSync(code))
  assert.ok(!log.includes('YTS1~'))
  const doc = await admin('doc.save', { libraryId: libraries[0].id, title: '主机备份验证', body: '已保存' })
  const expired = (await admin('invite')).invite
  const backup = () =>
    execFileSync(process.execPath, [script, 'backup', '--data', base, '--out', out], { stdio: 'pipe' })
  backup()
  assert.throws(backup, 'Backups never overwrite another copy')
  child.kill()
  await stopped
  const restored = await startHub({ dir: out, host, port: 0 })
  defer(() => restored.close())
  assert.equal(restored.info.pin, pin)
  await admin('relocate', { host, port: restored.info.port })
  assert.equal((await admin('get', { id: doc.id })).body, '已保存')
  const guest = await client('guest')
  await denied(
    guest('join', { invite: expired.replace('~' + port + '~', '~' + restored.info.port + '~'), name: '周工' }),
    401,
  )
})

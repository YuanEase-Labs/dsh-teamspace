import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { readInvite, send } from '../src/network.js'

// Only run in the isolated Compose project created by CI. Pairing secrets must stay off stdout.
const read = () =>
  execFileSync('docker', ['compose', 'exec', '-T', 'teamspace', 'cat', '/data/first-pairing.txt'], {
    stdio: 'pipe',
    encoding: 'utf8',
  }).trim()
assert.equal(process.env.GITHUB_ACTIONS, 'true')
assert.match(process.env.COMPOSE_PROJECT_NAME || '', /^ci-teamspace-\d+$/)
let code
for (let i = 0; i < 45; i++) {
  try {
    code = read()
    if (code) break
  } catch {}
  await delay(500)
}
const { ticket, ...target } = readInvite(code)
assert.equal(target.host, process.env.TEAMSPACE_IP)
await assert.rejects(send(target, { op: 'overview' }), (e) => e.status === 401)
const { token } = await send(target, { op: 'join', ticket, name: '测试主机' })
const admin = { ...target, token }
const { me, libraries } = await send(admin, { op: 'overview' })
assert.equal(me.role, 'owner')
const document = await send(admin, { op: 'doc.save', libraryId: libraries[0].id, title: '上线检查' })
const { ticket: next } = await send(admin, { op: 'invite' })
const guest = await send(target, { op: 'join', ticket: next, name: '测试成员' })
const shared = await send({ ...target, token: guest.token }, { op: 'get', id: document.id })
assert.equal(shared.title, '上线检查')
await delay(1500)
assert.throws(read)
console.log(
  'PASS · Compose, unauthorized request denied, admin bootstrap, pairing, shared document and ticket cleanup',
)

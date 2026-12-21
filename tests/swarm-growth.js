// Exercise every membership count while preserving one shared document through turnover.
// Uses the real installed plugin, but no human's DSH configuration.
import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const install = resolve(process.argv[2])
const manifest = JSON.parse(readFileSync(join(install, 'install.json')))
const profile = manifest.results.find((r) => r.id === 'team-001' && r.success)
const { Device } = await import(
  pathToFileURL(join(install, profile.profile, 'node_modules/dsh-teamspace/src/device.js'))
)
const dir = mkdtempSync(join(tmpdir(), 'teamspace-growth-'))
const devices = [],
  members = [],
  steps = []
const report = { sha256: manifest.current.sha256, steps, passed: false }
const add = async (i) => {
  const device = await new Device(join(dir, String(i))).open()
  devices.push(device)
  return (op, params = {}) => device.request({ op, ...params })
}
try {
  const admin = await add(0)
  await admin('create', { team: '交接团队', name: '工位0', host: '127.0.0.1', port: 0 })
  const start = await admin('overview')
  members.push({ id: start.me.id, call: admin })
  const libraryId = start.libraries[0].id
  let doc = await admin('doc.save', { title: '交接计划', libraryId, body: '开始' })
  const secret = await admin('library.create', { title: '管理记录' })
  const verify = async (direction) => {
    const n = members.length
    const t = performance.now()
    const expected = members.map((m) => m.id).sort()
    await Promise.all(
      members.map(async ({ id, call }) => {
        const view = await call('overview')
        assert.equal(view.me.id, id)
        assert.deepEqual(view.members.map((m) => m.id).sort(), expected)
        assert.equal(
          view.libraries.some((l) => l.id === secret.id),
          id === start.me.id,
        )
        const row = await call('get', { id: doc.id })
        assert.equal(row.version, doc.version)
        assert.equal(row.body, doc.body)
      }),
    )
    steps.push({ n, direction, readbacks: n, version: doc.version, elapsed: +(performance.now() - t).toFixed(3) })
  }
  await verify('join')
  for (let i = 1; i < 50; i++) {
    const call = await add(i)
    await call('join', { name: '工位' + i, ...(await admin('invite')) })
    const id = (await call('overview')).me.id
    members.push({ id, call })
    doc = await call('doc.save', { id: doc.id, version: doc.version, body: '第' + i + '次交接' })
    await verify('join')
  }
  while (members.length > 1) {
    const removed = members.pop()
    await admin('revoke', { memberId: removed.id })
    await assert.rejects(removed.call('get', { id: doc.id }), (e) => e.status === 401)
    await verify('revoke')
  }
  assert.equal(doc.version, 50)
  report.passed = true
} finally {
  await Promise.allSettled(devices.reverse().map((d) => d.close()))
  rmSync(dir, { recursive: true, force: true, maxRetries: 3 })
  console.log(JSON.stringify(report, null, 2))
}

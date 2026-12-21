import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'
import { setTimeout as wait } from 'node:timers/promises'
import { lstatSync, readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { office } from './documents.js'
import { variant } from './swarm-variants.js'
import { exercise } from './swarm-load.js'

const args = process.argv.slice(2)
const option = (name, fallback) => (args.includes('--' + name) ? args[args.indexOf('--' + name) + 1] : fallback)
const out = resolve(option('out', './.tmp/swarm'))
const installs = resolve(option('installs', './.tmp/installed'))
const baseline = args.includes('--allow-window-retry')
const remoteInvite = option('invite-file')
const first = +option('first', 1),
  count = +option('count', 100),
  jobs = +option('jobs', 3)
const sizes = [2, 3, 5, 8, 12, 20, 30, 40, 50, 50]
const scenarios = [
  '装配线换型',
  '仓配拣货',
  '软件缺陷',
  '合同审阅',
  '采购询价',
  '硬件调试',
  '售后工单',
  '项目交接',
  '新品试制',
  '门店巡检',
]
const manifest = JSON.parse(readFileSync(join(installs, 'install.json')))
assert.ok(
  [first, count, jobs].every((x) => Number.isSafeInteger(x) && x > 0) &&
    jobs <= 8 &&
    first + count - 1 <= manifest.count,
)
if (remoteInvite) {
  const file = lstatSync(remoteInvite)
  assert.ok(
    !baseline && file.isFile() && !(file.mode & 0o077) && count === 1,
    'Use one disposable host and a private first-pairing file',
  )
}
mkdirSync(out, { recursive: true })
const hash = (b) => createHash('sha256').update(b).digest('hex')
async function server(pkg, dir, name, port = 0) {
  const child = spawn(
    process.execPath,
    [join(pkg, 'bin/teamspace.js'), 'serve', '--port', String(port), '--data', dir, '--team', name],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  )
  const exited = once(child, 'exit')
  const ready = new Promise((resolve, reject) => {
    const stream = createInterface({ input: child.stdout })
    stream.on('line', (l) => {
      const m = l.match(/127\.0\.0\.1:(\d+) · TLS 1.3/)
      if (m) resolve(+m[1])
    })
    child.stderr.resume()
    child.once('exit', () => reject(Error('host stopped during startup')))
  })
  const stop = async () => {
    if (child.exitCode === null) child.kill('SIGTERM')
    const [code] = await exited
    assert.equal(code, 0)
  }
  const timer = setTimeout(() => child.kill('SIGTERM'), 20000)
  try {
    return { port: await ready, pid: child.pid, stop }
  } finally {
    clearTimeout(timer)
  }
}
async function batch(entries, fn, limit = 12) {
  const result = []
  for (let j = 0; j < entries.length; j += limit)
    result.push(...(await Promise.all(entries.slice(j, j + limit).map((v, k) => fn(v, k + j)))))
  return result
}
async function journey(no) {
  const id = 'team-' + String(no).padStart(3, '0')
  const n = sizes[(no - 1) % sizes.length],
    sector = scenarios[Math.floor((no - 1) / 10) % scenarios.length]
  const history = +option('history', [6, 12, 24, 32, 50, 65, 80, 100, 160, 360][(no - 1) % 10])
  const mixed = +option('mixed', 12),
    bursts = +option('bursts', n === 50 ? 1 : 0)
  const metrics = [],
    facts = { id, n, sector, history, mixed, bursts, started: new Date().toISOString(), phases: [], joins: [] }
  const run = mkdtempSync(join(tmpdir(), 'teamspace-' + id + '-'))
  const dir = join(run, 'host'),
    profile = manifest.results.find((r) => r.id === id)
  const pkg = join(installs, profile.profile, 'node_modules', 'dsh-teamspace')
  const devices = [],
    records = []
  let host,
    step = 'load'
  const stage = (phase) => {
    step = phase
    facts.phases.push({ phase, ms: Math.round(performance.now() - start) })
  }
  const start = performance.now()
  try {
    assert.equal(profile.id, id)
    facts.installer = profile.scenario
    facts.build = hash(readFileSync(join(pkg, 'src/network.js')))
    const { Device } = await import(pathToFileURL(join(pkg, 'src/device.js')))
    const { send, readInvite } = await import(pathToFileURL(join(pkg, 'src/network.js')))
    const connect = async (i) => {
      const dev = await new Device(join(run, 'user-' + i)).open()
      devices[i] = dev
      return (op, args = {}) => dev.request({ op, ...args })
    }
    const clients = await Promise.all(Array.from({ length: n }, (_, i) => connect(i)))
    const [admin, b] = clients
    const denied = async (req, status) => {
      await assert.rejects(req, (e) => e.status === status)
      records.push(status)
    }
    stage('deploy')
    if (!remoteInvite) {
      host = await server(pkg, dir, sector)
      facts.pid = host.pid
    } else facts.external = true
    const invite = readFileSync(remoteInvite || join(dir, 'first-pairing.txt'), 'utf8').trim()
    const target = readInvite(invite)
    if (host) assert.equal(target.port, host.port)
    await denied(send(target, { op: 'overview' }), 401)
    stage('pair')
    await admin('join', { invite, name: 'member0', label: 'workstation0' })
    const initial = await admin('overview')
    assert.ok(
      initial.me.role === 'owner' &&
        initial.members.length === 1 &&
        initial.libraries.length === 1 &&
        !initial.items.length &&
        !initial.invites.length &&
        initial.devices.length === 1,
    )
    if (remoteInvite) assert.equal(initial.team, 'Teamspace swarm lab')
    facts.team = hash(initial.teamId).slice(0, 18)
    const invitations = await batch(clients.slice(1), () => admin('invite'))
    const add = async (idx, attempt) => {
      const t = performance.now()
      try {
        await clients[idx]('join', {
          invite: invitations[idx - 1].invite,
          name: 'member' + idx,
          label: 'workstation' + idx,
        })
        facts.joins.push({ idx, attempt, status: 200, ms: Math.round(performance.now() - t) })
        return true
      } catch (e) {
        facts.joins.push({ idx, attempt, status: e.status, ms: Math.round(performance.now() - t) })
        if (e.status !== 429 || !baseline) throw e
        return false
      }
    }
    let results = await Promise.allSettled(invitations.map((_, i) => add(i + 1, 1)))
    const bad = results.find((r) => r.status === 'rejected')
    if (bad) throw bad.reason
    for (let attempt = 2; results.some((r) => !r.value) && attempt <= 4; attempt++) {
      await wait(60100 - (Date.now() % 60000))
      results = await Promise.all(results.map(async (r, i) => ({ value: r.value || (await add(i + 1, attempt)) })))
    }
    const o = await admin('overview')
    assert.equal(o.members.length, n)
    assert.equal(o.invites.length, 0)
    const ids = clients.map((_, i) => o.members.find((m) => m.name === 'member' + i).id)
    assert.equal(new Set(ids).size, n)
    facts.paired = n
    const libraryId = o.libraries[0].id
    if (!baseline) await denied(send(target, { op: 'join', ticket: target.ticket, name: 'other' }), 401)
    stage('share')
    const lib = await admin('library.create', {
      title: '受控资料',
      grants: { [ids[1]]: 'comment', ...(n > 2 ? { [ids[2]]: 'view' } : {}) },
    })
    const marker = 'ZX-' + (80000 + no)
    const body = sector + ' ' + marker + ' 合同样本'
    const secret = await admin('doc.save', { libraryId: lib.id, body, title: '内部记录' })
    const req = { id: secret.id }
    assert.equal((await b('get', req)).body, body)
    await denied(b('doc.save', { ...req, version: 1, body: '修改' }), 403)
    await b('comment', { ...req, body: '@member0 待确认' })
    assert.ok((await admin('inbox')).notifications.some((x) => x.itemId === secret.id))
    if (n > 2) await denied(clients[2]('comment', { ...req, body: '不允许' }), 403)
    if (n > 3) await denied(clients[3]('get', req), 404)
    assert.equal((await b('knowledge.context', { query: marker })).sources[0].id, secret.id)
    await admin('library.share', { id: lib.id, version: 1, grants: {} })
    await denied(b('get', req), 404)
    await denied(b('knowledge.graph', req), 404)
    for (const op of ['search', 'knowledge.search', 'knowledge.context']) {
      const found = await b(op, { query: marker })
      assert.equal((found.items || found.sources).length, 0)
    }
    stage('original')
    const data = office({
      'word/document.xml':
        '<w:document><w:body><w:p><w:r><w:t>现场验收记录</w:t></w:r></w:p><w:p><w:r><w:t>复核批次 ' +
        marker +
        ' 通过</w:t></w:r></w:p></w:body></w:document>',
    })
    const file = await b('doc.save', { title: '报告', libraryId, source: { data, name: '试验.docx' } })
    const deadline = Date.now() + 15000
    let state
    do {
      state = (await admin('get', { id: file.id })).extraction
      if (state !== 'pending') break
      await wait(45)
    } while (Date.now() < deadline)
    assert.equal(state, 'ready')
    assert.equal((await admin('file.read', { id: file.id })).data, data)
    const sources = (await b('knowledge.context', { query: marker })).sources
    assert.ok(sources.some((x) => x.id === file.id && x.locator.includes('第 2 段') && x.text.includes('通过')))
    assert.ok(!sources.some((x) => x.id === secret.id))
    stage('convert')
    const projectId = (await admin('project.save', { title: sector, key: 'QC', libraryId, body: '验收' })).id
    const idea = await b('idea.save', {
      title: sector + ' 改进',
      body: '实验结论',
      libraryId,
      status: 'validated',
      outcome: '复测合格',
      sourceIds: [file.id],
    })
    const convert = { id: idea.id, version: 1, projectId, assignee: ids[1] }
    const task = await admin('idea.convert', convert)
    assert.equal((await admin('idea.convert', convert)).id, task.id)
    const graph = await b('knowledge.graph', { id: task.id })
    assert.ok([projectId, idea.id, file.id].every((x) => graph.nodes.some((y) => y.id === x)))
    stage('mention')
    const sessionId = 'fixture-' + id
    await b('session.bind', { id: task.id, sessionId })
    assert.equal((await b('get', { id: task.id })).bindings[0].sessionId, sessionId)
    const external = (await admin('get', { id: task.id })).bindings[0]
    assert.equal(external.sessionId, undefined)
    assert.equal(external.local, false)
    const ping = await admin('comment', { id: task.id, body: '@member1 请报告进展' })
    const inbox = await b('inbox')
    const alert = inbox.notifications.find((r) => r.commentId === ping.id)
    assert.ok(alert && alert.itemId === task.id && !alert.readAt)
    assert.equal((await b('read', { id: alert.id })).unread, inbox.unread - 1)
    const reply = await b('comment', { id: task.id, body: '@member0 已核对' })
    assert.ok((await admin('inbox')).notifications.some((r) => r.commentId === reply.id))
    stage('edit-conflict')
    const changes = await Promise.allSettled(
      [admin, b].map((call, i) => call('doc.save', { id: file.id, version: 1, body: '修订' + i })),
    )
    assert.equal(changes.filter((r) => r.status === 'fulfilled').length, 1)
    assert.equal(changes.find((r) => r.status === 'rejected').reason.status, 409)
    assert.equal(
      (await admin('get', { id: file.id })).body,
      changes.find((r) => r.status === 'fulfilled').value.body,
    )
    stage('history')
    for (let j = 0; j < history; j += 12)
      await Promise.all(
        Array.from({ length: Math.min(12, history - j) }, (_, k) =>
          clients[(j + k) % n]('doc.save', {
            title: sector + ' 抽检记录 ' + (j + k),
            libraryId,
            body: ('质量验收 量具复核 历史批次 请按作业指导书核对编号。' + (j + k) + '\n').repeat(
              8 + (no % 6) * 2,
            ),
          }),
        ),
      )
    const docs = await batch(clients, (call, i) =>
      call('doc.save', {
        title: '成员报告 ' + i,
        libraryId,
        body: sector + ' 工位 SP-' + (30000 + i) + ' [[批次' + i + ']] 复核合格，工序卡一式两份。',
      }),
    )
    const tasks = await batch(clients, (call, i) =>
      i === 1 ? task : call('issue.save', { projectId, title: '跟进 ' + i, body: '核对', assignee: ids[i] }),
    )
    stage('load')
    await exercise({
      clients,
      ids,
      libraryId,
      projectId,
      label: id,
      docs,
      tasks,
      record: (r) => metrics.push(r),
      mixed,
      bursts,
      interval: +option('interval', 230),
    })
    stage('variant')
    facts.variant = await variant(Math.floor((no - 1) / 10) % scenarios.length, {
      clients,
      ids,
      libraryId,
      projectId,
      file,
      task,
      denied,
      connect,
    })
    if (!remoteInvite) {
      stage('restart')
      const port = host.port
      await host.stop()
      host = null
      await denied(admin('ping'), 503)
      for (const dev of devices) await dev.close()
      host = await server(pkg, dir, sector, port)
      assert.notEqual(facts.pid, host.pid)
      facts.restarted = host.pid
      assert.ok(!existsSync(join(dir, 'first-pairing.txt')))
    } else {
      stage('client-restart')
      for (const dev of devices) await dev.close()
    }
    const rejoined = await batch(clients, async (_, i) => {
      const call = await connect(i)
      const who = await call('ping')
      assert.equal(who.memberId, ids[i])
      assert.equal(who.teamId, o.teamId)
      const row = await call('get', { id: docs[i].id })
      assert.equal(row.body, docs[i].body)
      assert.equal(row.version, docs[i].version)
      return call
    })
    assert.equal((await rejoined[1]('get', { id: task.id })).bindings[0].sessionId, sessionId)
    await denied(rejoined[1]('get', req), 404)
    assert.equal((await rejoined[0]('file.read', { id: file.id })).data, data)
    await rejoined[0]('revoke', { memberId: ids[1] })
    await denied(rejoined[1]('ping'), 401)
    if (!remoteInvite) {
      stage('integrity')
      await host.stop()
      host = null
      const db = new DatabaseSync(join(dir, 'team.sqlite'), { readOnly: true })
      try {
        facts.integrity = db.prepare('PRAGMA integrity_check').get().integrity_check
        assert.equal(facts.integrity, 'ok')
        assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), [])
      } finally {
        db.close()
      }
    }
    facts.pass = true
  } catch (e) {
    facts.pass = false
    facts.failure = {
      step,
      error: e.code || e.name,
      status: e.status,
      where: e.stack
        ?.split('\n')
        .filter((s) => s.includes('swarm.js') || s.includes('swarm-load.js'))
        .map((l) => l.split('/').pop()),
      detail: e.metrics,
    }
  } finally {
    await Promise.all(devices.map((x) => x.close()))
    await host?.stop()
    rmSync(run, { force: true, recursive: true, maxRetries: 4 })
    facts.cleaned = !existsSync(run)
    facts.expectedDenials = records
    facts.elapsedMs = Math.round(performance.now() - start)
    facts.attempts = metrics.length
    writeFileSync(join(out, id + '.ndjson'), metrics.map((r) => JSON.stringify(r)).join('\n') + '\n')
    writeFileSync(join(out, id + '.json'), JSON.stringify(facts, null, 2))
  }
  console.log(id, n, facts.pass, facts.elapsedMs, metrics.length, JSON.stringify(facts.failure || ''))
  return facts.pass
}

let current = first
let success = 0
const worker = async () => {
  while (current < first + count) {
    if (await journey(current++)) success++
  }
}
await Promise.all(Array.from({ length: jobs }, worker))
console.log({ success, count, jobs })
if (success !== count) process.exitCode = 1

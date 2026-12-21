// node tests/swarm-resilience.js [evidence-directory] [dist-directory]
// Deliberately isolated: only the verified release, loopback, newly created profiles and our child CLI.
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { DatabaseSync } from 'node:sqlite'
import { setTimeout as delay } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { pdf } from './documents.js'

const out = resolve(process.argv[2] || '.tmp/resilience')
const dist = resolve(process.argv[3] || 'dist')
const read = (file) => readFileSync(file, 'utf8')
const report = {
  started: new Date().toISOString(),
  node: process.version,
  transport: 'loopback TLS, packaged Device and CLI',
  members: 50,
  cases: [],
  bursts: [],
}
const scratch = mkdtempSync(join(tmpdir(), 'teamspace-resilience-'))
const pack = join(scratch, 'package')
const cli = join(pack, 'bin/teamspace.js')
const data = join(scratch, 'data'),
  snapshot = join(scratch, 'cold copy')
const endpoint = '127.0.0.1'
let running,
  port,
  Device,
  stage = 'unpack'
const clients = []
const call = (client, op, input = {}) => client.request({ op, ...input })
const owner = (op, input) => call(clients[0], op, input)
const open = (i) => new Device(join(scratch, 'desktop-' + i)).open()
const status = (e) => (Number.isInteger(e.status) ? e.status : 0)
const elapsed = (start) => Math.round((performance.now() - start) * 100) / 100
function record(name, details = {}, ok = true) {
  report.cases.push({ name, ok, ...details })
  console.log(ok ? 'PASS' : 'FAIL', name, JSON.stringify(details))
}
async function denied(p, code) {
  await assert.rejects(p, (e) => status(e) === code)
}
async function waitFor(check) {
  const end = Date.now() + 20000
  while (!(await check())) {
    assert(Date.now() < end, 'wait timeout')
    await delay(45)
  }
}
async function start(dir = data) {
  const command = spawn(
    process.execPath,
    [cli, 'serve', '--host', endpoint, '--port', String(port ?? 0), '--team', '复核小组', '--data', dir],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  )
  const child = { command, stopped: once(command, 'close'), text: '' }
  running = child
  for (const stream of [command.stdout, command.stderr]) stream.on('data', (d) => (child.text += d.toString()))
  await waitFor(() => {
    assert.equal(command.exitCode, null, 'host failed')
    assert.equal(command.signalCode, null, 'host stopped')
    return running.text.includes(' · TLS 1.3')
  })
  const actual = Number(running.text.match(/127\.0\.0\.1:(\d+)/)?.[1])
  assert(actual > 1023)
  port ??= actual
  assert.equal(actual, port)
}
async function stop(signal = 'SIGTERM') {
  if (!running) return
  const child = running
  if (child.command.exitCode === null && !child.command.signalCode) child.command.kill(signal)
  const [code, reason] = await child.stopped
  running = null
  assert(!child.text.includes('YTS1~'))
  if (signal === 'SIGTERM' && process.platform !== 'win32') assert.equal(code, 0)
  else if (process.platform !== 'win32') assert.equal(reason, signal)
}
async function burst(name, group, operation) {
  const t0 = performance.now()
  const results = await Promise.all(
    group.map(async (client, i) => {
      const begin = performance.now()
      try {
        const value = await operation(client, i)
        return { status: 200, ms: elapsed(begin), value }
      } catch (error) {
        return { status: status(error), ms: elapsed(begin) }
      }
    }),
  )
  const ms = results.map((r) => r.ms)
  const counts = {}
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1
  report.bursts.push({
    name,
    wallMs: elapsed(t0),
    count: group.length,
    counts,
    status: results.map((r) => r.status),
    ms,
  })
  return { results, counts }
}
const label = (i) => '成员' + i
// Distinct values of equal width keep the PDF cross-reference offsets intact.
function batchPdf(i) {
  const decoded = Buffer.from(pdf(), 'base64').toString('ascii')
  return Buffer.from(decoded.replace('725 kPa', 730 + i + ' kPa')).toString('base64')
}

async function assemble() {
  const lines = read(join(dist, 'SHA256SUMS')).trim().split('\n')
  const [hash, file] = lines.find((line) => line.endsWith('.tgz')).split('  ')
  assert.match(file, /^dsh-teamspace-[\w.-]+\.tgz$/)
  const archive = readFileSync(join(dist, file))
  assert.equal(createHash('sha256').update(archive).digest('hex'), hash)
  report.sha256 = hash
  execFileSync('tar', ['xzf', '-', '-C', scratch], { input: archive, stdio: 'pipe' })
  report.version = JSON.parse(read(join(pack, 'package.json'))).version
  ;({ Device } = await import(pathToFileURL(join(pack, 'src/device.js'))))
  const { send, readInvite } = await import(pathToFileURL(join(pack, 'src/network.js')))
  await start()
  const codeFile = join(data, 'first-pairing.txt')
  const initial = read(codeFile).trim()
  const target = readInvite(initial)
  assert.equal(target.host, endpoint)
  assert.equal(target.port, port)
  for (let i = 0; i < report.members; i++) clients.push(await open(i))
  await owner('join', { invite: initial, name: label(0) })
  stage = 'valid invitation burst'
  const pending = clients.slice(1)
  const tickets = await Promise.all(pending.map(() => owner('invite')))
  const pair = (client, i) =>
    call(client, 'join', { invite: tickets[i].invite, name: label(i + 1), label: 'desk-' + i })
  const first = await burst('valid concurrent joins', pending, pair)
  record(stage, { admin: 1, attempts: pending.length, counts: first.counts }, first.counts[200] === pending.length)
  assert(first.results.every((r) => [200, 429].includes(r.status)))
  if (first.counts[429]) {
    // A valid invitation remains usable. Keep the original failed attempts in the verdict.
    await delay(60_100)
    const failed = pending.filter((_, i) => first.results[i].status === 429)
    const retry = await burst('retry throttled invitations', failed, (c) => pair(c, pending.indexOf(c)))
    assert.equal(retry.counts[200], failed.length)
    record('throttled invite recovery', { retried: failed.length })
  }
  stage = 'pairing state'
  const initialState = await owner('overview')
  assert.equal(initialState.members.length, clients.length)
  assert.equal(initialState.devices.length, clients.length)
  assert.equal(initialState.invites.length, 0)
  assert.equal(new Set(initialState.members.map((m) => m.name)).size, 50)
  assert.equal(new Set(clients.map((c) => c.config.memberId)).size, 50)
  await waitFor(() => !existsSync(codeFile))
  record(stage, { members: 50, devices: 50, unused: 0 })
  return { target, send, libraryId: initialState.libraries[0].id }
}

async function collisions(libraryId) {
  stage = 'optimistic document race'
  const doc = await owner('doc.save', { libraryId, title: '点检记录', body: '检测值待确认' })
  const writes = await burst(stage, clients, (c, i) =>
    call(c, 'doc.save', { id: doc.id, version: 1, body: '工位复测 ' + i }),
  )
  assert.deepEqual(writes.counts, { 200: 1, 409: 49 })
  const winner = writes.results.findIndex((r) => r.status === 200)
  const current = await owner('get', { id: doc.id })
  assert.equal(current.body, '工位复测 ' + winner)
  assert.equal(current.version, 2)
  assert.equal(current.history.length, 2)
  assert.equal((await owner('get', { id: doc.id, version: 1 })).body, '检测值待确认')
  assert.equal((await owner('knowledge.context', { query: '工位复测' })).sources[0].text, current.body)
  record(stage, { ...writes.counts, revisions: 2, winner })

  stage = 'convert one idea under duplicate delivery'
  const project = await owner('project.save', { libraryId, title: '生产复盘', key: 'QC' })
  const idea = await owner('idea.save', {
    libraryId,
    title: '改良装夹',
    sourceIds: [doc.id],
    status: 'validated',
    outcome: '首件复检合格',
  })
  const convert = { id: idea.id, version: 1, projectId: project.id }
  const links = await burst(stage, clients, (c) => call(c, 'idea.convert', convert))
  assert.equal(links.counts[200], 50)
  const ids = new Set(links.results.map((r) => r.value.id))
  assert.equal(ids.size, 1)
  const id = links.results[0].value.id
  assert.equal((await owner('search', { kind: 'issue' })).items.length, 1)
  record(stage, { requests: 50, uniqueIssues: ids.size })

  stage = 'task status race'
  const update = await burst(stage, clients, (c, i) =>
    call(c, 'issue.save', { id, version: 1, status: i % 2 ? 'in_progress' : 'blocked', title: '复测' + i }),
  )
  assert.deepEqual(update.counts, { 200: 1, 409: 49 })
  const actual = await owner('get', { id })
  const lead = update.results.findIndex((r) => r.status === 200)
  assert.equal(actual.title, '复测' + lead)
  assert.equal(actual.details.status, lead % 2 ? 'in_progress' : 'blocked')
  assert.equal(actual.version, 2)
  assert.equal(actual.history.length, 2)
  record(stage, { ...update.counts, revisions: 2, winner: lead })

  stage = 'concurrent comments and mentions'
  const submit = await burst(stage, clients, (c, i) =>
    call(c, 'comment', { id, body: '@' + label((i + 1) % 50) + ' 复测编号 ' + i }),
  )
  assert.equal(submit.counts[200], 50)
  const notes = (await owner('get', { id })).comments
  assert.equal(new Set(notes.map((n) => n.id)).size, 50)
  assert.equal(notes.length, 50)
  const inbox = await burst('verify inbox for each recipient', clients, (c) => call(c, 'inbox'))
  assert.equal(inbox.counts[200], 50)
  for (const [i, r] of inbox.results.entries()) {
    const sent = submit.results[(i + 49) % 50].value
    assert.equal(r.value.unread, 1)
    assert.equal(r.value.notifications.length, 1)
    const n = r.value.notifications[0]
    assert.equal(n.commentId, sent.id)
    assert.equal(n.itemId, id)
    assert.equal(n.body, sent.body)
    assert.equal(n.byId, sent.byId)
  }
  record(stage, { submitted: 50, stored: 50, correctRecipients: 50 })
  stage = 'local session scope'
  const sessionId = 'synthetic-local-session-' + process.pid
  await call(clients[2], 'session.bind', { id, sessionId })
  const bindings = await burst(stage, clients, (c) => call(c, 'get', { id }))
  assert.equal(bindings.counts[200], 50)
  for (const [i, r] of bindings.results.entries()) {
    const [binding] = r.value.bindings
    assert.equal(binding.local, i === 2)
    assert.equal(binding.sessionId, i === 2 ? sessionId : undefined)
  }
  record(stage, { local: 1, hiddenFrom: 49 })
  return { id, docId: doc.id, body: current.body, convert, sessionId, comments: notes.map((n) => n.id) }
}
function state(dir) {
  const db = new DatabaseSync(join(dir, 'team.sqlite'), { readOnly: true, allowExtension: false })
  try {
    const count = (sql) => db.prepare(sql).get().n
    const integrity = db.prepare('PRAGMA integrity_check').get().integrity_check
    assert.equal(integrity, 'ok')
    assert.equal(db.prepare('PRAGMA foreign_key_check').all().length, 0)
    return {
      integrity,
      pending: count("SELECT count(*) n FROM kb_docs WHERE extraction='pending'"),
      revisions: count('SELECT count(*) n FROM revisions'),
      comments: count('SELECT count(*) n FROM comments'),
      originals: count('SELECT count(*) n FROM originals'),
      pendingInvites: count('SELECT count(*) n FROM invites'),
      members: count('SELECT count(*) n FROM members WHERE revoked IS NULL'),
    }
  } finally {
    db.close()
  }
}
async function retained(s) {
  const issue = await call(clients[2], 'get', { id: s.id })
  assert.equal(issue.bindings[0].sessionId, s.sessionId)
  assert(!JSON.stringify(await owner('get', { id: s.id })).includes(s.sessionId))
  assert.deepEqual(
    issue.comments.map((c) => c.id),
    s.comments,
  )
  const document = await owner('get', { id: s.docId })
  assert.equal(document.body, s.body)
  assert.equal(document.version, 2)
  assert.equal((await owner('idea.convert', s.convert)).id, s.id)
  assert.equal((await owner('search', { kind: 'issue' })).items.length, 1)
}
async function crash({ libraryId, send, target }, s) {
  stage = 'kill with pending extraction'
  const docs = await burst('upload PDFs', clients.slice(0, 10), (c, i) =>
    call(c, 'doc.save', { libraryId, title: '批次' + i, source: { name: '合格证.pdf', data: batchPdf(i) } }),
  )
  assert.equal(docs.counts[200], 10)
  await stop('SIGKILL')
  const afterKill = state(data)
  assert(afterKill.pending > 0)
  assert.equal(afterKill.originals, 10)
  assert.equal(afterKill.comments, 50)
  record(stage, afterKill)

  stage = 'all clients offline'
  const offline = await burst(stage, clients, (c) => call(c, 'overview'))
  assert.deepEqual(offline.counts, { 503: 50 })
  await denied(owner('comment', { id: s.id, body: '断网时提交' }), 503)
  record(stage, { ...offline.counts, unsentCommentStatus: 503 })
  await clients[2].close()
  clients[2] = await open(2)
  stage = 'same data and clients after restart'
  await start()
  await denied(send(target, { op: 'overview' }), 401)
  const online = await burst('reconnect after crash', clients, (c) => call(c, 'overview'))
  assert.equal(online.counts[200], 50)
  for (const [i, r] of online.results.entries()) {
    assert.equal(r.value.me.id, clients[i].config.memberId)
    assert.equal(r.value.me.name, label(i))
    assert.equal(r.value.unread, 1)
  }
  await retained(s)
  record(stage, {
    reconnected: 50,
    unauthenticated: 401,
    storedComments: 50,
    localSessionPreserved: true,
    replayedConversionIssues: 1,
  })

  stage = 'recover pending PDF queue and verify bytes'
  await waitFor(async () => {
    const states = await Promise.all(docs.results.map((r) => owner('get', { id: r.value.id })))
    return states.every((row) => row.extraction !== 'pending')
  })
  const originals = new Map()
  const rows = await owner('knowledge.search', { query: 'pressure', limit: 50 })
  assert.equal(rows.items.length, 10)
  for (const [i, r] of docs.results.entries()) {
    const id = r.value.id
    const reader = clients[i + 1]
    assert.equal((await call(reader, 'get', { id })).extraction, 'ready')
    originals.set(id, batchPdf(i))
    assert.equal((await call(reader, 'file.read', { id })).data, originals.get(id))
    const hit = rows.items.find((row) => row.id === id)
    assert.equal(hit.locator, '第 1 页')
    assert.equal(hit.source, 'original')
    assert(hit.text.includes(730 + i + ' kPa'))
  }
  assert.equal(new Set(originals.values()).size, 10)
  record(stage, { pendingAtCrash: afterKill.pending, verifiedUniqueOriginals: 10, firstPageHits: 10 })
  return originals
}

async function revoke(s, originals) {
  stage = 'revoke a reader who already retrieved the item'
  const reader = clients[3]
  const grants = { [reader.config.memberId]: 'comment' }
  const lib = await owner('library.create', { title: '受限文件', grants })
  const doc = await owner('doc.save', {
    libraryId: lib.id,
    title: '预算表',
    body: '[[RESILIENCEPRIVATE]] 内部原文',
    source: { name: '依据.pdf', data: pdf() },
  })
  const id = doc.id,
    query = 'RESILIENCEPRIVATE'
  originals.set(id, pdf())
  await owner('comment', { id, body: '@' + label(3) + ' 请复核报价' })
  assert.equal((await call(reader, 'get', { id })).body, doc.body)
  assert.equal((await call(reader, 'knowledge.context', { query })).sources[0].id, id)
  assert((await call(reader, 'knowledge.graph', { id })).nodes.some((n) => n.id === id))
  assert((await call(reader, 'inbox')).notifications.some((n) => n.itemId === id))
  assert.equal((await call(reader, 'file.read', { id })).data, pdf())
  await owner('library.share', { id: lib.id, version: lib.version, grants: {} })
  await waitFor(async () => (await owner('get', { id })).extraction === 'ready')
  const hidden = async () => {
    for (const [op, input] of [
      ['get', { id }],
      ['get', { id, version: 1 }],
      ['knowledge.graph', { id }],
      ['file.read', { id }],
      ['file.info', { id }],
      ['comment', { id, body: '撤权后留言' }],
      ['doc.save', { id, version: 1, body: '撤权后修改' }],
    ])
      await denied(call(reader, op, input), 404)
    assert.deepEqual((await call(reader, 'search', { query })).items, [])
    assert.deepEqual((await call(reader, 'knowledge.search', { query })).items, [])
    assert.deepEqual((await call(reader, 'knowledge.context', { query })).sources, [])
    assert(!(await call(reader, 'inbox')).notifications.some((n) => n.itemId === id))
    const overview = await call(reader, 'overview')
    assert.equal(overview.unread, 1)
    assert(!JSON.stringify(overview).includes(id))
    assert(!overview.libraries.some((row) => row.id === lib.id))
    const visible = await call(reader, 'knowledge.search', { query: 'pressure', limit: 50 })
    assert.equal(visible.items.length, 10)
    assert(!visible.items.some((row) => row.id === id))
    const original = await owner('get', { id })
    assert.equal(original.version, 1)
    assert.equal(original.comments.length, 1)
    assert.equal(original.body, doc.body)
  }
  await hidden()
  record(stage, {
    denied404: 7,
    hiddenFrom: ['search', 'knowledge.search', 'knowledge.context', 'inbox', 'overview'],
    savedChangesAfterRemoval: 0,
  })

  stage = 'paired device revoked without removing its member'
  const extra = await open('extra')
  const editor = clients[2]
  const personal = await call(editor, 'invite', { personal: true })
  await call(extra, 'join', { invite: personal.invite, label: '附加设备' })
  assert.equal(extra.config.memberId, editor.config.memberId)
  assert.notEqual(extra.config.deviceId, editor.config.deviceId)
  assert.equal((await call(extra, 'overview')).me.deviceId, extra.config.deviceId)
  const [otherDevice] = (await call(extra, 'get', { id: s.id })).bindings
  assert.equal(otherDevice.local, false)
  assert.equal(otherDevice.sessionId, undefined)
  const link = await call(extra, 'invite', { personal: true })
  await call(editor, 'revokeDevice', { id: extra.config.deviceId })
  await denied(call(extra, 'overview'), 401)
  const rejected = await open('rejected')
  await denied(call(rejected, 'join', { invite: link.invite }), 401)
  assert.equal((await call(editor, 'overview')).me.id, editor.config.memberId)
  record(stage, {
    device: 401,
    pendingPersonalInvite: 401,
    remainingDevice: 200,
    sessionHiddenFromSecondDevice: true,
  })

  stage = 'reuse the display name of a removed team member'
  const removed = clients[49],
    oldId = removed.config.memberId
  const priv = await owner('library.create', { title: '成员直授', grants: { [oldId]: 'edit' } })
  const secret = await owner('doc.save', { title: '授权资料', libraryId: priv.id })
  assert.equal((await call(removed, 'get', { id: secret.id })).title, '授权资料')
  await owner('revoke', { memberId: oldId })
  await denied(call(removed, 'overview'), 401)
  const replacement = await open('replacement')
  await call(replacement, 'join', { invite: (await owner('invite')).invite, name: label(49) })
  assert.notEqual(replacement.config.memberId, oldId)
  await denied(call(replacement, 'get', { id: secret.id }), 404)
  assert.equal((await call(replacement, 'inbox')).notifications.length, 0)
  clients[49] = replacement
  record(stage, { oldDevice: 401, oldLibrary: 404, inheritedNotifications: 0, distinctIdentity: true })
  return { hidden, extra, removed, rejected }
}
async function restore(s, access, originals) {
  stage = 'online backup and refusal to overwrite'
  const outstanding = await owner('invite')
  const backup = () =>
    execFileSync(process.execPath, [cli, 'backup', '--data', data, '--out', snapshot], { stdio: 'pipe' })
  backup()
  assert.throws(backup)
  const captured = state(snapshot)
  assert.equal(captured.members, 50)
  assert.equal(captured.pendingInvites, 0)
  assert.equal(captured.originals, 11)
  assert.equal(captured.comments, 51)
  assert(!readFileSync(join(snapshot, 'team.sqlite')).includes(s.sessionId))
  const after = await owner('doc.save', { id: s.docId, version: 2, body: '备份后的修改' })
  assert.equal(after.version, 3)
  record(stage, captured)
  await stop()
  stage = 'restore on a new port with original host identity'
  const oldPort = port
  port = undefined
  await start(snapshot)
  assert.notEqual(port, oldPort)
  const reconnect = await burst(stage, clients, (c) => call(c, 'relocate', { host: endpoint, port }))
  assert.deepEqual(reconnect.counts, { 200: 50 })
  const peers = await burst('restored identities', clients, (c) => call(c, 'overview'))
  assert.deepEqual(peers.counts, { 200: 50 })
  for (const [i, r] of peers.results.entries()) {
    assert.equal(r.value.me.id, clients[i].config.memberId)
    assert.equal(r.value.me.name, label(i))
    assert.equal(r.value.members.length, 50)
  }
  for (const old of [access.extra, access.removed]) {
    await denied(call(old, 'relocate', { host: endpoint, port }), 401)
  }
  // Keep the original trust anchor while resolving a host migration to a different port.
  const movedInvite = outstanding.invite.split('~')
  movedInvite[2] = String(port)
  await denied(call(access.rejected, 'join', { invite: movedInvite.join('~'), name: '新同事' }), 401)
  await retained(s)
  await access.hidden()
  const evidence = await owner('knowledge.search', { query: 'pressure', limit: 50 })
  assert.equal(evidence.items.length, 11)
  assert.equal(new Set(evidence.items.map((item) => item.id)).size, 11)
  assert.equal(new Set(originals.values()).size, 11)
  for (const item of evidence.items)
    assert.equal((await owner('file.read', { id: item.id })).data, originals.get(item.id))
  await stop()
  record(stage, {
    restored: 50,
    persistedRevocations: 2,
    expiredInviteStatus: 401,
    oldRevision: 2,
    uniqueOriginalsVerified: 11,
    integrity: state(snapshot).integrity,
  })
}
try {
  mkdirSync(out, { recursive: true })
  const initial = await assemble()
  const shared = await collisions(initial.libraryId)
  const originals = await crash(initial, shared)
  const access = await revoke(shared, originals)
  await restore(shared, access, originals)
} catch (e) {
  record(
    stage,
    { error: e.name, status: status(e), line: e.stack?.match(/swarm-resilience\.js:(\d+)/)?.[1] },
    false,
  )
} finally {
  try {
    await stop()
    await Promise.all(clients.map((c) => c.close()))
  } catch {
    record('clean shutdown', {}, false)
  } finally {
    rmSync(scratch, { recursive: true, force: true, maxRetries: 3 })
  }
  report.finished = new Date().toISOString()
  report.passed = report.cases.every((c) => c.ok)
  writeFileSync(join(out, 'resilience.json'), JSON.stringify(report, null, 2) + '\n')
  if (!report.passed) process.exitCode = 1
}

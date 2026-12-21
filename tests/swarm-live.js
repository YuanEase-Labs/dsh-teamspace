// node tests/swarm-live.js [--package archive.tgz] [--invite-file FIRST_PAIRING] > live.json
// The external option consumes a single-use bootstrap file for a disposable, empty test host only.
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { lstatSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { readOverview } from '../ui/overview.js'
import { subscribe } from '../ui/subscription.js'

const N = 49,
  rounds = 110,
  limitMs = 500
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
const report = {
  started: new Date().toISOString(),
  node: process.version,
  transport: 'TLS 1.3',
  members: N + 1,
  subscribers: N,
  rounds,
  limitMs,
  endpoint: 'overview applied before rendering',
  events: [],
  metrics: {},
  passed: false,
}
const root = mkdtempSync(join(tmpdir(), 'teamspace-live-'))
const pkg = join(root, 'package')
const devices = [],
  feeds = [],
  snapshots = [],
  watching = new Set()
const name = (i) => '组员' + (i + 1)
const now = () => performance.now()
const roundMs = (ms) => Math.round(ms * 1000) / 1000
let child,
  stopped,
  active,
  problem,
  stage = 'package'

async function boot() {
  const dir = join(root, 'host')
  child = spawn(
    process.execPath,
    [
      join(pkg, 'bin/teamspace.js'),
      'serve',
      '--host',
      '127.0.0.1',
      '--port',
      '0',
      '--data',
      dir,
      '--team',
      '临时调度组',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  )
  stopped = once(child, 'close')
  child.stderr.resume()
  const timer = setTimeout(() => child.kill('SIGTERM'), 20000)
  try {
    for await (const line of createInterface({ input: child.stdout }))
      if (/127\.0\.0\.1:\d+ · TLS 1\.3/.test(line)) return join(dir, 'first-pairing.txt')
    throw Error()
  } finally {
    clearTimeout(timer)
  }
}

async function setup() {
  const { values } = parseArgs({ options: { package: { type: 'string' }, 'invite-file': { type: 'string' } } })
  const archive = readFileSync(values.package ?? 'dist/dsh-teamspace-0.2.0.tgz')
  report.sha256 = sha(archive)
  if (!values.package)
    assert(
      readFileSync('dist/SHA256SUMS', 'utf8')
        .split(/\r?\n/)
        .includes(report.sha256 + '  dsh-teamspace-0.2.0.tgz'),
    )
  execFileSync('tar', ['xzf', '-', '-C', root], { input: archive, stdio: 'pipe' })
  const meta = JSON.parse(readFileSync(join(pkg, 'package.json')))
  assert.equal(meta.name, 'dsh-teamspace')
  report.version = meta.version
  report.uiSha256 = Object.fromEntries(
    ['overview', 'subscription'].map((key) => [
      key,
      sha(readFileSync(new URL('../ui/' + key + '.js', import.meta.url))),
    ]),
  )
  const { Device } = await import(pathToFileURL(join(pkg, 'src/device.js')))
  stage = 'bootstrap'
  report.host = values['invite-file'] === undefined ? 'loopback' : 'isolated-external'
  const file = values['invite-file'] ?? (await boot())
  const stat = lstatSync(file)
  assert(stat.isFile() && stat.size <= 4097)
  if (process.platform !== 'win32') assert.equal(stat.mode & 0o077, 0)
  const invite = readFileSync(file, 'utf8').trim()
  assert(invite.endsWith('~M'))
  const calls = []
  for (let i = 0; i <= N; i++) {
    const device = await new Device(join(root, 'device-' + i)).open()
    devices.push(device)
    calls.push((op, args = {}, signal) => device.request({ op, ...args }, signal))
  }
  const [admin, ...peers] = calls
  await admin('join', { invite, name: '值班主管' })
  const first = await admin('overview')
  assert.equal(first.me.role, 'owner')
  assert(
    first.members.length === 1 &&
      first.devices.length === 1 &&
      first.libraries.length === 1 &&
      !first.items.length &&
      !first.invites.length,
  )
  assert(first.cursor)
  stage = 'pair'
  const invites = await Promise.all(peers.map(() => admin('invite')))
  await Promise.all(peers.map((call, i) => call('join', { invite: invites[i].invite, name: name(i) })))
  const paired = await admin('overview')
  assert.equal(paired.devices.length, N + 1)
  assert.equal(new Set(paired.members.map((m) => m.id)).size, N + 1)
  assert(!paired.invites.length)
  report.paired = paired.devices.length
  return { admin, peers, libraryId: first.libraries[0].id }
}

// Use the production watcher, including its 60 ms coalescing delay and the same complete
// overview merge as the workspace. Do not manually refresh or wait for server-side events.
function observe(call, i, checkHidden) {
  const request = async (op, args, signal) => {
    if (op === 'changes') {
      assert(!watching.has(i))
      watching.add(i)
      try {
        const response = await call(op, args, signal)
        if (response.changed) active.notified[i] = now()
        return response
      } finally {
        watching.delete(i)
      }
    }
    const result = await call(op, args, signal)
    if (op === 'overview') {
      assert.equal(args.since, snapshots[i]?.cursor)
      if (stage === 'revoke') checkHidden(result)
    }
    return result
  }
  const feed = subscribe({
    call: request,
    interval: 6000,
    async load(previous, _next, signal) {
      assert((await call('status', {}, signal)).connected)
      return readOverview(request, previous, signal)
    },
    apply(value) {
      const arrival = now()
      assert(value.cursor && value.cursor !== snapshots[i]?.cursor)
      assert.equal(value.me.id, devices[i + 1].config.memberId)
      assert(!active.seen[i])
      snapshots[i] = value
      active.seen[i] = arrival
      if (++active.count === N) active.finish()
    },
    failed(error) {
      problem ??= error
      active.finish()
    },
  })
  feeds.push(feed)
  feed.setVisible(true)
}

async function measure(kind, iteration, write, verify, target) {
  stage = kind
  assert(!problem)
  if (iteration) assert.equal(watching.size, N)
  const { promise, resolve } = Promise.withResolvers()
  active = { seen: [], notified: [], count: 0, finish: resolve, iteration }
  const timer = setTimeout(() => {
    problem ??= Error()
    resolve()
  }, 20000)
  try {
    const start = now()
    const result = await write()
    const ack = now() - start
    await promise
    if (problem) throw problem
    assert.equal(active.count, N)
    assert.equal(watching.size, N)
    for (let i = 0; i < N; i++) {
      if (iteration) {
        assert(active.notified[i] >= start && active.notified[i] <= active.seen[i])
        assert.equal(!!snapshots[i].delta, kind === 'mention' || kind === 'document')
      }
      verify(snapshots[i], i, result)
    }
    if (iteration) {
      const peersMs = active.seen.map((t) => roundMs(t - start))
      report.events.push({
        kind,
        iteration,
        ackMs: roundMs(ack),
        target: target === undefined ? undefined : target + 1,
        targetMs: peersMs[target],
        allMs: Math.max(...peersMs),
        lastWakeMs: roundMs(Math.max(...active.notified) - start),
        peersMs,
      })
    }
    return result
  } finally {
    clearTimeout(timer)
  }
}

async function run() {
  const { admin, peers, libraryId } = await setup()
  stage = 'fixtures'
  const project = await admin('project.save', { libraryId, title: '交接班', key: 'SHIFT' })
  const issue = await admin('issue.save', { projectId: project.id, title: '确认交接记录' })
  let lib = await admin('library.create', { title: '内部定价底稿', teamRole: 'view' })
  const secret = await admin('doc.save', { libraryId: lib.id, title: '采购底价记录', body: '定价讨论稿' })
  const privateNote = await admin('comment', {
    id: secret.id,
    body: peers.map((_, i) => '@' + name(i)).join(' ') + ' 请复核预算',
  })
  const hidden = (view) => {
    assert(!view.libraries.some((l) => l.id === lib.id))
    assert(!view.items.some((d) => d.libraryId === lib.id || d.id === secret.id))
    assert(!view.notifications.some((n) => n.itemId === secret.id || n.commentId === privateNote.id))
    assert(!view.removed?.includes(secret.id))
  }
  const visible = (view) => {
    assert(view.libraries.some((l) => l.id === lib.id))
    assert(view.items.some((d) => d.id === secret.id && d.title === secret.title))
    assert(view.notifications.some((n) => n.commentId === privateNote.id))
  }
  await measure('initial', 0, () => peers.forEach((call, i) => observe(call, i, hidden)), visible)
  const expected = peers.map(() => new Set())
  const publicDocs = new Set()
  const checkPublic = (view, i, priv = true) => {
    assert.equal(view.unread, expected[i].size + Number(priv))
    const notes = view.notifications.filter((n) => n.itemId === issue.id)
    assert.equal(notes.length, expected[i].size)
    assert.deepEqual(new Set(notes.map((n) => n.commentId)), expected[i])
    assert.equal(view.items.length, 2 + publicDocs.size + Number(priv))
    for (const row of view.items)
      if (row.libraryId === libraryId && row.kind === 'doc') assert(publicDocs.has(row.id))
  }
  for (let iteration = 1; iteration <= rounds; iteration++) {
    const target = (iteration - 1) % N,
      body = '@' + name(target) + ' 请确认第 ' + iteration + ' 批交接'
    await measure(
      'mention',
      iteration,
      () => admin('comment', { id: issue.id, body }),
      (view, i, note) => {
        assert.equal(view.items.find((d) => d.id === issue.id)?.commentCount, iteration)
        if (i === target) {
          expected[i].add(note.id)
          assert(
            view.notifications.some((n) => n.commentId === note.id && n.body === body && n.kind === 'mention'),
          )
        }
        checkPublic(view, i)
      },
      target,
    )
    await measure(
      'document',
      iteration,
      () => admin('doc.save', { libraryId, title: '交接记录 ' + iteration, body: '已完成交接' }),
      (view, i, doc) => {
        publicDocs.add(doc.id)
        assert(view.items.some((d) => d.id === doc.id && d.title === doc.title))
        checkPublic(view, i)
      },
    )
    const share = (teamRole) => admin('library.share', { id: lib.id, version: lib.version, teamRole })
    lib = await measure(
      'revoke',
      iteration,
      () => share('none'),
      (view, i) => {
        hidden(view)
        checkPublic(view, i, false)
      },
    )
    await assert.rejects(peers[target]('get', { id: secret.id }), (e) => e.status === 404)
    lib = await measure(
      'grant',
      iteration,
      () => share('view'),
      (view, i) => {
        visible(view)
        checkPublic(view, i)
      },
    )
  }
  stage = 'delivery'
  assert.equal((await admin('get', { id: issue.id })).comments.length, rounds)
  assert.equal(publicDocs.size, rounds)
  assert.equal(new Set(expected.flatMap((s) => [...s])).size, rounds)
  report.confirmed = {
    mentions: rounds,
    distinctRecipients: expected.filter((s) => s.size).length,
    documents: publicDocs.size,
    revokedCursors: rounds * N,
    deniedReads: rounds,
    restoredCursors: rounds * N,
    applied: report.events.length * N,
  }
}

function summary(values) {
  values.sort((a, b) => a - b)
  const p = (q) => values[Math.ceil(q * values.length) - 1]
  return {
    n: values.length,
    p50: p(0.5),
    p95: p(0.95),
    p99: p(0.99),
    max: values.at(-1),
    atLeast500: values.filter((x) => x >= limitMs).length,
    pass: values.length === rounds && p(0.99) < limitMs,
  }
}
function fail(error) {
  report.failure ??= {
    stage,
    iteration: active?.iteration,
    received: active?.count,
    status: Number.isInteger(error?.status) ? error.status : undefined,
    line: error?.stack?.match(/swarm-live\.js:(\d+)/)?.[1],
  }
}

try {
  await run()
} catch (e) {
  fail(e)
} finally {
  try {
    for (const feed of feeds) feed.close()
    await Promise.all(devices.map((d) => d.close()))
    if (child) {
      if (child.exitCode === null) child.kill('SIGTERM')
      const [exit] = await stopped
      if (process.platform !== 'win32') assert.equal(exit, 0)
    }
  } catch (e) {
    fail(e)
  }
  try {
    rmSync(root, { recursive: true, force: true, maxRetries: 3 })
  } catch (e) {
    fail(e)
  }
  for (const kind of ['mention', 'document', 'revoke', 'grant']) {
    const events = report.events.filter((e) => e.kind === kind)
    if (kind === 'mention') report.metrics.mentionTarget = summary(events.map((e) => e.targetMs))
    report.metrics[kind + 'All'] = summary(events.map((e) => e.allMs))
  }
  report.passed = !report.failure && !!report.confirmed && Object.values(report.metrics).every((m) => m.pass)
  report.finished = new Date().toISOString()
  console.log(JSON.stringify(report))
  if (!report.passed) process.exitCode = 1
}

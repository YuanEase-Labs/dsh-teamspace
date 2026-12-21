// Pure, offline verification of raw traces. A missing team, wave, role, operation,
// p99 failure or partial run fails this gate even when the global mean is low.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import assert from 'node:assert/strict'

const { values: args } = parseArgs({
  options: { runs: { type: 'string' }, installs: { type: 'string' }, single: { type: 'boolean' } },
})
const read = (f) => JSON.parse(readFileSync(f, 'utf8'))
const manifest = read(join(args.installs, 'install.json'))
const teams = readdirSync(args.runs)
  .filter((f) => /^team-\d{3}\.json$/.test(f))
  .sort()
  .map((f) => read(join(args.runs, f)))
const issues = []
const expect = (ok, label) => {
  if (!ok) issues.push(label)
}
const ops = [
  'overview',
  'list',
  'search',
  'knowledge.search',
  'knowledge.context',
  'knowledge.graph',
  'get',
  'doc.save',
  'comment',
  'unread',
  'inbox',
  'issue.save',
]
function stats(values) {
  const seq = values.toSorted((a, b) => a - b)
  const at = (p) => seq[Math.ceil(seq.length * p) - 1]
  return {
    n: seq.length,
    p50: at(0.5),
    p95: at(0.95),
    p99: at(0.99),
    max: seq.at(-1),
    slow: seq.filter((v) => v > 500).length,
  }
}
const aggregate = {},
  large = {}
const add = (group, key, ms) => (group[key] ??= []).push(ms)
const ids = new Set(),
  builds = new Set(),
  scenarios = {},
  sizes = {},
  installs = {}
let attempts = 0,
  retries = 0,
  failures = 0,
  members = 0,
  firstPass = 0
expect(
  manifest.failed === 0 && manifest.success === manifest.count && manifest.results.length === manifest.count,
  'installation',
)
expect(teams.length === (args.single ? 1 : 100), 'team count')
const rows = []
for (const t of teams) {
  const prefix = t.id + ' '
  const profile = manifest.results.find((r) => r.id === t.id)
  expect(profile?.success && profile.initialized && profile.scenario === t.installer, prefix + 'not installed')
  expect(t.pass && t.cleaned && t.n === t.paired, prefix + 'journey or cleanup')
  expect(
    t.phases.map((x) => x.phase).join('/') ===
      'deploy/pair/share/original/convert/mention/edit-conflict/history/load/variant/' +
        (t.external ? 'client-restart' : 'restart/integrity'),
    prefix + 'missing phase',
  )
  if (!t.external) expect(t.integrity === 'ok' && t.pid !== t.restarted, prefix + 'restart')
  else {
    const server = read(join(args.runs, 'nuc.json'))
    expect(
      args.single &&
        server.build === manifest.current.sha256 &&
        server.integrity === 'ok' &&
        !server.foreignKeys &&
        server.members === t.n,
      prefix + 'host',
    )
  }
  const completed = t.joins.filter((r) => r.status === 200)
  const repeated = t.joins.filter((r) => r.status !== 200).length
  retries += repeated
  if (!repeated && t.paired === t.n) firstPass++
  expect(
    !repeated &&
      completed.length === t.n - 1 &&
      new Set(completed.map((r) => r.idx)).size === t.n - 1 &&
      completed.every((r) => r.attempt === 1),
    prefix + 'first pair',
  )
  ids.add(t.team)
  builds.add(t.build)
  sizes[t.n] = (sizes[t.n] ?? 0) + 1
  scenarios[t.variant] = (scenarios[t.variant] ?? 0) + 1
  installs[t.installer] = (installs[t.installer] ?? 0) + 1
  members += t.n
  const counts = {},
    uniq = new Set(),
    timings = []
  const raw = readFileSync(join(args.runs, t.id + '.ndjson'), 'utf8')
    .trim()
    .split('\n')
    .filter(Boolean)
  for (const line of raw) {
    const { op, mode, i, ms, wave, failure } = JSON.parse(line)
    const key = mode + '/' + op
    assert.ok(
      Number.isFinite(ms) &&
        ms >= 0 &&
        Number.isInteger(i) &&
        i >= 0 &&
        i < t.n &&
        Number.isInteger(wave) &&
        wave >= 0 &&
        wave < (mode === 'burst' ? t.bursts : t.mixed),
    )
    uniq.add(key + '/' + wave + '/' + i)
    if (failure) failures++
    counts[key] = (counts[key] ?? 0) + 1
    timings.push(ms)
    add(aggregate, key, ms)
    if (t.n === 50) add(large, key, ms)
  }
  attempts += raw.length
  expect(
    raw.length === t.attempts && raw.length === t.n * (t.mixed + 13 * t.bursts) && uniq.size === raw.length,
    prefix + 'trace cardinality',
  )
  expect(t.mixed > 0 && t.mixed % 12 === 0 && t.bursts >= (t.n === 50 ? 1 : 0), prefix + 'workload')
  for (const op of ops) expect(counts['mixed/' + op] === (t.n * t.mixed) / 12, prefix + op)
  if (t.bursts) for (const op of [...ops, 'refresh']) expect(counts['burst/' + op] === t.n * t.bursts, prefix + op)
  rows.push({
    id: t.id,
    members: t.n,
    scenario: t.sector,
    variant: t.variant,
    installer: t.installer,
    history: t.history,
    success: t.pass,
    first: !repeated,
    elapsedMs: t.elapsedMs,
    ...stats(timings),
  })
}
expect(
  ids.size === teams.length && !ids.has(undefined) && builds.size === 1 && !builds.has(undefined),
  'distinct identities and consistent code',
)
if (!args.single) {
  expect(
    Object.keys(scenarios).length === 10 &&
      !scenarios.undefined &&
      Object.values(scenarios).every((n) => n === 10),
    '10 journeys x 10 sizes',
  )
  expect(
    Object.keys(installs).length === 5 && Object.values(installs).every((n) => n === 20),
    'installation paths',
  )
  expect(
    members === 2200 && sizes[50] === 20 && new Set(manifest.results.map((r) => r.profile)).size === 100,
    'team sizes/profiles',
  )
}
expect(!failures, 'unexpected operation errors')
const summarize = (g) => Object.fromEntries(Object.entries(g).map(([key, v]) => [key, stats(v)]))
const all = summarize(aggregate),
  fifty = summarize(large)
for (const [name, g] of Object.entries({ all, fifty })) {
  expect(Object.keys(g).length === 25, name + ' missing metric')
  for (const [k, r] of Object.entries(g))
    expect(r.p99 <= 500 && r.n >= (args.single ? 100 : 1000), name + '/' + k + ' p99 or samples')
}
console.log(
  JSON.stringify(
    {
      passed: !issues.length,
      issues,
      package: manifest.current.sha256,
      groups: teams.length,
      distinct: ids.size,
      sizes,
      scenarios,
      installs,
      members,
      firstPass,
      retries,
      attempts,
      failures,
      all,
      fifty,
      rows,
    },
    null,
    2,
  ),
)
if (issues.length) process.exitCode = 1

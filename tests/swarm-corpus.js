// Local single-threaded dispatch benchmark. Queue times describe one 50-request wave, not network or UI time.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, mkdirSync, writeFileSync } from 'node:fs'
import { cpus, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    out: { type: 'string', default: '.tmp/swarm-corpus' },
    package: { type: 'string' },
    rounds: { type: 'string', default: '3' },
    documents: { type: 'string', default: '2100' },
  },
})
const rounds = Number(values.rounds),
  count = Number(values.documents)
assert.ok(Number.isInteger(count) && count >= 300 && count <= 50000)
assert.ok(Number.isInteger(rounds) && rounds > 0 && rounds <= 100)
const out = resolve(values.out),
  dir = mkdtempSync(join(tmpdir(), 'teamspace-corpus-'))
mkdirSync(out, { recursive: true })
const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex')
const percentile = (samples, p) => samples.toSorted((a, b) => a - b)[Math.ceil(samples.length * p) - 1]

try {
  if (values.package) execFileSync('tar', ['xzf', resolve(values.package), '-C', dir])
  const root = values.package ? join(dir, 'package') : resolve('.')
  const { Store } = await import(pathToFileURL(join(root, 'src/store.js')))
  const store = new Store(join(dir, 'history.sqlite'), '研发与制造')
  const members = []
  const api = (index, op, data = {}) => store.dispatch(members[index].token, { op, ...data })
  const start = performance.now()
  try {
    for (let i = 0; i < 50; i++) {
      const { ticket } = i === 0 ? store.bootstrap() : api(0, 'invite')
      members.push(store.dispatch(null, { op: 'join', ticket, name: '同事' + i, label: '终端' + i }))
    }
    const libraries = ['制造', '研发', '商务'].map(
      (title) => api(0, 'library.create', { title, teamRole: 'edit' }).id,
    )
    const acl = api(0, 'library.create', { title: '供应商内审', grants: { [members[1].memberId]: 'view' } })
    const bodies = ['生产流程记录，复查工艺变更。', '样品检验记录，耐久试验结果。', '客户项目记录，跟进服务响应。']
    const themes = ['夹具定位', '样品工艺', '客户管理']
    const data = []
    for (let i = 0; i < count; i++) {
      const k = i % 3
      data.push(
        api(i % 50, 'doc.save', {
          libraryId: libraries[k],
          title: '工艺变更复核与变更记录 ' + (i + 1),
          body:
            '# 归档记录\n' +
            bodies[k] +
            '设备号 QX-' +
            (100000 + i) +
            '，要求工艺变更后保留变更记录。\n## 复核细节\n' +
            '校准期间检查批次和报告。资料保存至下一个季度。'.repeat(4) +
            '所属主题 [[' +
            themes[k] +
            ']]，需确认收件和执行日期。',
        }),
      )
    }
    const query = '工艺变更记录'
    const target = api(0, 'doc.save', {
      libraryId: libraries[0],
      title: '评审签字',
      body:
        '# 验收标准\n' +
        '复测质量稳定性。'.repeat(83) +
        '本轮工艺变更记录已签字归档。\n## 试验数据\n[[双定位销]] 转速标定 17.52rpm，几何偏移不超过设计公差。',
    })
    const secret = api(0, 'doc.save', { libraryId: acl.id, title: '内部条件', body: '[[双定位销]] 财务补偿上界' })
    const { id: privateId } = secret
    const code = 'QX-' + (100000 + count - 1)
    const canReview = (i) => i === 0 || i === 1
    const testCases = [
      [
        'phrase',
        'knowledge.search',
        { query },
        (r) => r.items[0]?.id === target.id && r.items[0]?.text.includes(query),
      ],
      [
        'context',
        'knowledge.context',
        { query },
        (r) =>
          r.sources[0]?.id === target.id && r.sources[0].citation === '[1]' && r.sources[0].locator === '验收标准',
      ],
      [
        'common',
        'knowledge.search',
        { query: '记录' },
        (r) => r.items.length === 15 && r.items.every((x) => x.text.includes('记录') || x.title.includes('记录')),
      ],
      [
        'question',
        'knowledge.context',
        { query: '双定位销的转速标定是多少？' },
        (r) => r.sources[0]?.id === target.id && r.sources[0]?.text.includes('17.52rpm'),
      ],
      [
        'code',
        'knowledge.search',
        { query: code },
        (r) => r.items[0]?.id === data.at(-1).id && r.items[0].text.includes(code),
      ],
      [
        'decimal',
        'knowledge.context',
        { query: '17.52rpm' },
        (r) => r.sources[0]?.id === target.id && r.sources[0].text.includes('17.52rpm'),
      ],
      [
        'scoped',
        'knowledge.search',
        { query: '校准期间', libraryId: libraries[1] },
        (r) =>
          r.items.length === 15 &&
          r.items.every((x) => x.libraryId === libraries[1] && x.text.includes('校准期间')),
      ],
      [
        'private',
        'knowledge.context',
        { query: '财务补偿上界' },
        (r, i) => (canReview(i) ? r.sources[0]?.id === privateId : r.sources.length === 0),
      ],
      [
        'graph',
        'knowledge.graph',
        { id: target.id },
        (r, i) =>
          r.nodes.some((n) => n.label === '双定位销') && r.nodes.some((n) => n.id === privateId) === canReview(i),
      ],
      [
        'independent',
        'knowledge.context',
        (index) => ({ query: 'QX-' + (100000 + index) + ' 工艺变更' }),
        (r, i, index) =>
          r.sources[0]?.id === data[index].id &&
          r.sources[0].text.includes('QX-' + (100000 + index)) &&
          r.sources[0].citation === '[1]',
      ],
      [
        'popularGraph',
        'knowledge.graph',
        { id: data[0].id },
        (r) => r.truncated && r.nodes.some((n) => n.label === themes[0]) && r.nodes.length <= 80,
      ],
    ]
    const setupMs = performance.now() - start
    const samples = [],
      summaries = {}
    for (let round = 0; round < rounds; round++) {
      for (const [label, op, params, expected] of testCases) {
        const origin = performance.now()
        for (let j = 0; j < members.length; j++) {
          const i = (j + round * 13) % members.length
          const index = (round * members.length + j) % count
          const request = typeof params === 'function' ? params(index) : params
          const t = performance.now()
          let result,
            status = 200
          try {
            result = api(i, op, request)
          } catch (e) {
            status = e.status || 500
          }
          const end = performance.now()
          const ok = status === 200 && expected(result, i, index) === true
          samples.push({
            label,
            op,
            round,
            member: i,
            query: request.query,
            status,
            ok,
            startMs: t - origin,
            ms: end - t,
            queuedMs: end - origin,
          })
        }
      }
    }
    for (const [label] of testCases) {
      const records = samples.filter((x) => x.label === label),
        timings = records.map((x) => x.ms)
      summaries[label] = {
        n: records.length,
        queries: new Set(records.map((x) => x.query).filter(Boolean)).size,
        failed: records.filter((x) => !x.ok).length,
        median: percentile(timings, 0.5),
        p95: percentile(timings, 0.95),
        p99: percentile(timings, 0.99),
        max: Math.max(...timings),
        p99Wave: percentile(
          records.map((x) => x.queuedMs),
          0.99,
        ),
      }
    }
    api(0, 'library.share', { id: acl.id, version: acl.version, grants: {} })
    assert.deepEqual(api(1, 'knowledge.context', { query: '财务补偿上界' }).sources, [])
    assert.equal(
      api(1, 'knowledge.graph', { id: target.id }).nodes.some((n) => n.id === privateId),
      false,
    )
    assert.throws(
      () => api(1, 'knowledge.graph', { id: privateId }),
      (e) => e.status === 404,
    )
    const { n: chunks } = store.one('SELECT count(*) n FROM kb_chunks')
    const summary = {
      mode: 'Store.dispatch 50-member serial waves, local SQLite only',
      node: process.version,
      cpu: cpus()[0].model,
      rounds,
      members: members.length,
      documents: count + 2,
      chunks,
      libraries: api(0, 'overview').libraries.length,
      setupMs,
      revocation: true,
      knowledgeSha256: sha(join(root, 'src/knowledge.js')),
      packageSha256: values.package ? sha(values.package) : undefined,
      summaries,
    }
    writeFileSync(join(out, 'events.jsonl'), samples.map((r) => JSON.stringify(r)).join('\n') + '\n')
    writeFileSync(join(out, 'summary.json'), JSON.stringify(summary, null, 2) + '\n')
    console.table(
      Object.fromEntries(
        Object.entries(summaries).map(([k, s]) => [
          k,
          Object.fromEntries(Object.entries(s).map(([name, value]) => [name, +value.toFixed(2)])),
        ]),
      ),
    )
    if (samples.some((s) => !s.ok)) process.exitCode = 1
  } finally {
    store.close()
  }
} finally {
  rmSync(dir, { force: true, recursive: true })
}

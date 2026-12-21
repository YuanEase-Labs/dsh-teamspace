import test from 'node:test'
import assert from 'node:assert/strict'
import { team, denied } from './helpers.js'
import { failure } from '../src/common.js'

test('A Mac blocked from the LAN gets an actionable hint without conflating refusal or TLS errors', () => {
  const hint = failure({ code: 'EHOSTUNREACH', syscall: 'connect' }, 'darwin')
  assert.equal(hint.code, 'unreachable')
  assert.match(hint.message, /本地网络/)
  assert.match(hint.message, /DeepSeek Harness/)
  assert.doesNotMatch(failure({ code: 'ECONNREFUSED' }, 'darwin').message, /本地网络/)
  assert.doesNotMatch(failure({ code: 'EHOSTUNREACH' }, 'win32').message, /本地网络/)
})

test('Multilingual passage search and RAG report exact, current sources, including changes, archive and restore', async (t) => {
  const { host } = await team(t)
  const libraryId = (await host('overview')).libraries[0].id
  const body =
    '# 复核条件\n' +
    '定位夹具与工序。'.repeat(210) +
    '\n## 第二道工序\n工位 QM-17 改用双定位销，换型时间为 7 分 20 秒。'
  const { id } = await host('doc.save', { libraryId, title: '试验笔记', body })
  const query = 'qm-17 换型时间'
  const hit = (await host('knowledge.search', { query })).items[0]
  assert.equal(hit.id, id)
  assert.equal(hit.version, 1)
  assert.match(hit.locator, /第二道工序/)
  assert.match(hit.text, /7 分 20 秒/)
  assert.ok(hit.text.length <= 900)
  assert.equal(body.slice(hit.start, hit.end), hit.text)
  const answer = await host.run('context', { query: '双定位销的换型时间是多少？', libraryId })
  assert.equal(answer.sources[0].id, id)
  assert.equal(answer.sources[0].citation, '[1]')
  assert.match(answer.sources[0].text, /QM-17/)
  assert.equal((await host.run('context', { query: '未找到的滞销品' })).sources.length, 0)
  await host('doc.save', { id, version: 1, body: '工位 AG-03 重新校准' })
  assert.deepEqual((await host('knowledge.search', { query })).items, [])
  await host('doc.restore', { id, version: 2, restoreVersion: 1 })
  assert.equal((await host.run('context', { query })).sources[0].version, 3)
  await host('archive', { id, version: 3 })
  assert.deepEqual((await host('knowledge.search', { query })).items, [])
  await host('archive', { id, version: 3, archived: false })
  assert.equal((await host('knowledge.search', { query })).items[0].id, id)
  for (const params of [
    { query: '' },
    { query: '* ()"' },
    { query, limit: 51 },
    { query, limit: 1.5 },
    { query: 'a'.repeat(401) },
  ])
    await denied(host('knowledge.search', params), 400)
})

test('Shared terms cannot leak a private document, edge or citation after revocation', async (t) => {
  const { host, join } = await team(t)
  const viewer = await join('小王')
  const me = (await viewer('overview')).me
  const common = (await host('overview')).libraries[0].id
  const lib = await host('library.create', { title: '机密指标', grants: { [me.id]: 'view' } })
  const pub = await host('doc.save', { libraryId: common, title: '公开笔记', body: 'QM-17 采用 [[双定位销]]。' })
  const secret = await host('doc.save', {
    libraryId: lib.id,
    title: '预算底线',
    body: 'QM-17 [[双定位销]] 结算价三千。',
  })
  const query = '结算价'
  assert.equal((await viewer.run('context', { query })).sources[0].id, secret.id)
  const graph = await viewer.run('graph', { id: pub.id })
  assert.ok(graph.nodes.some((n) => n.label === '双定位销'))
  assert.ok(graph.nodes.some((n) => n.id === secret.id))
  assert.ok(graph.edges.some((e) => e.from === secret.id && e.relation === '提及'))
  await host('library.share', { id: lib.id, version: lib.version, grants: {} })
  await denied(viewer('knowledge.graph', { id: secret.id }), 404)
  await denied(viewer('knowledge.search', { libraryId: lib.id, query }), 404)
  assert.deepEqual((await viewer.run('context', { query })).sources, [])
  assert.deepEqual((await viewer('knowledge.search', { query })).items, [])
  const visible = await viewer.run('graph', { id: pub.id })
  assert.ok(!JSON.stringify(visible).includes(secret.id))
  assert.ok(!JSON.stringify(visible).includes('预算底线'))
  assert.ok(!JSON.stringify(visible).includes('机密指标'))
  await host('doc.save', { id: pub.id, version: 1, body: '系统试车' })
  assert.ok(!(await host.run('graph', { id: pub.id })).nodes.some((n) => n.id === secret.id))
})

test('Graph follows actual experiment evidence, its pinned version, and the converted project issue', async (t) => {
  const { host } = await team(t)
  const libraryId = (await host('overview')).libraries[0].id
  const doc = await host('doc.save', { libraryId, title: '原始记录', body: 'B10 校准' })
  const idea = await host('idea.save', {
    libraryId,
    title: '新夹具',
    sourceIds: [doc.id],
    status: 'validated',
    outcome: '复测合格',
  })
  await host('doc.save', { id: doc.id, version: 1, body: '已修正' })
  const project = await host('project.save', { libraryId, key: 'QC', title: '质量提升' })
  const issue = await host('idea.convert', { id: idea.id, version: 1, projectId: project.id })
  const graph = await host('knowledge.graph', { id: idea.id })
  assert.ok(graph.edges.some((e) => e.from === idea.id && e.to === doc.id && e.version === 1))
  assert.ok(graph.edges.some((e) => e.from === idea.id && e.to === issue.id))
  assert.ok(graph.edges.some((e) => e.from === issue.id && e.to === project.id))
  assert.equal(
    (await host('knowledge.search', { query: '复测合格' })).items.some((i) => i.id === idea.id),
    true,
  )
})

test('Evidence distinguishes similar models and decimals and points to the actual experiment field', async (t) => {
  const { host } = await team(t)
  const libraryId = (await host('overview')).libraries[0].id
  const idea = await host('idea.save', {
    libraryId,
    title: '压力',
    body: '确认读数',
    outcome: '机台 QM-17 月保停产 3 天，压力 7.5MPa。',
  })
  for (const query of ['QM-18', 'ZX-17', 'QM-18 月保停产几天', '7.6MPa', 'QM-1', '7.55MPa'])
    assert.deepEqual((await host.run('context', { query })).sources, [], query)
  const hit = (await host.run('context', { query: 'qm-17 月保停产几天' })).sources[0]
  assert.equal(hit.field, 'details.outcome')
  assert.equal(idea.details.outcome.slice(hit.start, hit.end), hit.text)
  assert.equal((await host.run('context', { query: '7.5MPa' })).sources[0].id, idea.id)
})

test('Legacy data is indexed on upgrade, updates remain atomic and failed stale writes never change search', async (t) => {
  const { Store } = await import('../src/store.js')
  const { join } = await import('node:path')
  const { fixture } = await import('./helpers.js')
  const { dir } = fixture(t)
  const file = join(dir, 'team.sqlite')
  let store = new Store(file, '生产')
  const { token } = store.dispatch(null, { op: 'join', name: '李工', ticket: store.bootstrap().ticket })
  const api = (op, args = {}) => store.dispatch(token, { op, ...args })
  const libraryId = api('overview').libraries[0].id
  const { id } = api('doc.save', { libraryId, title: '合格证', body: '旧记录 AB-15' })
  store.db.exec('DROP TABLE kb_docs; DROP TABLE kb_links; DROP TABLE kb_fts; DROP TABLE kb_chunks;')
  store.close()
  store = new Store(file, '生产')
  try {
    assert.equal(api('knowledge.search', { query: 'AB-15' }).items[0].id, id)
    api('doc.save', { id, version: 1, body: '新记录 AB-16' })
    assert.throws(
      () => api('doc.save', { id, version: 1, body: '无效记录 AB-17' }),
      (e) => e.status === 409,
    )
    assert.equal(api('knowledge.search', { query: 'AB-17' }).items.length, 0)
    assert.equal(api('knowledge.search', { query: 'AB-15' }).items.length, 0)
    assert.equal(api('knowledge.search', { query: 'AB-16' }).items[0].version, 2)
  } finally {
    store.close()
  }
})

test('A long heading list and long sentences preserve both ends and boundary-spanning citations', async (t) => {
  const { host } = await team(t)
  const libraryId = (await host('overview')).libraries[0].id
  const body =
    '# 检验\n'.repeat(2500) +
    '零'.repeat(828) +
    '定位销复核扭矩需要第三次测量并记录' +
    '甲'.repeat(900) +
    '终点记录'
  const { id } = await host('doc.save', { libraryId, title: '检验', body })
  for (const query of ['定位销复核扭矩需要第三次测量并记录', '终点记录']) {
    const hits = (await host('knowledge.search', { query })).items
    assert.ok(hits.some((h) => h.id === id && h.text.includes(query) && body.slice(h.start, h.end) === h.text))
  }
})

test('Exact Chinese text survives a large set of similar titles in search and RAG, and still respects visibility', async () => {
  const { Store } = await import('../src/store.js')
  const store = new Store(':memory:', '联合评审')
  try {
    const admin = store.dispatch(null, { op: 'join', ticket: store.bootstrap().ticket, name: '管理员' })
    const make = (op, args = {}) => store.dispatch(admin.token, { op, ...args })
    const reader = store.dispatch(null, { op: 'join', ticket: make('invite').ticket, name: '审阅' })
    const find = (op, args = {}) => store.dispatch(reader.token, { op, query: '工艺变更记录', limit: 1, ...args })
    const libraryId = make('overview').libraries[0].id
    for (let i = 0; i < 127; i++) {
      make('doc.save', { libraryId, title: '工艺变更复核与变更记录 ' + i, body: '工艺变更后保留变更记录。' })
    }
    const body = '需检查本批次所有数据。'.repeat(65) + '工艺变更记录已归档。'
    const hit = make('doc.save', { libraryId, title: '项目签字', body })
    const secret = make('library.create', { title: '内审' })
    const vat = make('doc.save', { libraryId: secret.id, title: '工艺变更记录', body: '应付合同列表。' })
    for (const [op, key] of [
      ['knowledge.search', 'items'],
      ['knowledge.context', 'sources'],
    ]) {
      const first = find(op)[key][0]
      assert.equal(first?.id, hit.id)
      assert.equal(first.text, body.slice(first.start, first.end))
      const extended = find(op, { limit: 6 })[key]
      assert.equal(extended.length, 6)
      assert.equal(extended.filter((x) => x.id === hit.id).length, 1)
      assert.ok(extended.some((x) => x.title.startsWith('工艺变更复核')))
      assert(!JSON.stringify(extended).includes(vat.id))
    }
    make('archive', { id: hit.id, version: 1 })
    assert.notEqual(find('knowledge.context').sources[0]?.id, hit.id)
    make('archive', { id: hit.id, version: 1, archived: false })
    assert.equal(find('knowledge.context').sources[0].id, hit.id)
    make('doc.save', { id: hit.id, version: 1, body: '已替换为新的工艺凭证。' })
    assert.notEqual(find('knowledge.context').sources[0]?.id, hit.id)
  } finally {
    store.close()
  }
})

test('A full disk rolls back a 0.2.0 upgrade, preserving the original index and citations on retry', async (t) => {
  const { Knowledge } = await import('../src/knowledge.js')
  const { Store } = await import('../src/store.js')
  const { fixture } = await import('./helpers.js')
  const { join } = await import('node:path')
  const { dir, defer } = fixture(t)
  const file = join(dir, 'team.sqlite')
  let store = new Store(file, '工艺标准')
  defer(() => store.close())
  const { token } = store.dispatch(null, { op: 'join', ticket: store.bootstrap().ticket, name: '资料员' })
  const call = (op, args = {}) => store.dispatch(token, { op, ...args })
  const libraryId = call('overview').libraries[0].id
  const doc = call('doc.save', { libraryId, title: '检验清单', body: '版本标记 WV-31' })
  store.workspace.knowledge.original(doc, [{ locator: '第 7 页', text: '试验工装接触压力为 48.1MPa' }])
  call('doc.save', { libraryId, title: '批次历史', body: '批次检验校准结果合格。'.repeat(1800) })
  const lookup = () => call('knowledge.context', { query: '工装接触压力' }).sources
  const expected = lookup()
  assert.equal(expected[0].locator, '第 7 页')
  assert.equal(expected[0].source, 'original')
  store.db.exec(`
    ALTER TABLE kb_fts RENAME TO temp_index;
    CREATE VIRTUAL TABLE kb_fts USING fts5(title,body,detail=column);
    INSERT INTO kb_fts(rowid,title,body) SELECT rowid,title,body FROM temp_index;
    DROP TABLE temp_index;
    VACUUM;
  `)
  // Allow the new FTS tables to be created but not populated. SQLITE_FULL
  // rolls back SQLite's transaction automatically and must remain observable.
  const pages = store.one('PRAGMA page_count').page_count
  store.db.exec('PRAGMA max_page_count=' + (pages + 10))
  assert.throws(
    () => new Knowledge(store.workspace),
    (e) => e.errcode === 13,
  )
  assert.equal(store.one('PRAGMA integrity_check').integrity_check, 'ok')
  assert.match(store.one("SELECT sql FROM sqlite_schema WHERE name='kb_fts'").sql, /detail=column/)
  assert.ok(store.one('SELECT rowid FROM kb_fts WHERE kb_fts MATCH ?', '工装'))
  store.close()
  store = new Store(file, '工艺标准')
  assert.deepEqual(lookup(), expected)
  assert.ok(store.one('SELECT rowid FROM kb_fts WHERE kb_fts MATCH ?', '"工装 接 装接 触 接触"'))
  call('doc.save', { id: doc.id, version: 1, body: '版本标记 WV-32' })
  assert.deepEqual(call('knowledge.search', { query: 'WV-31' }).items, [])
  assert.equal(call('knowledge.search', { query: 'WV-32' }).items[0].version, 2)
  store.close()
  store = new Store(file, '工艺标准')
  assert.equal(lookup()[0].version, 2)
})

test('Repeated searches and graphs stay current after edits, archive and permission changes from a second connection', async (t) => {
  const { Store } = await import('../src/store.js')
  const { mkdtempSync, rmSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const dir = mkdtempSync(join(tmpdir(), 'teamspace-version-'))
  const a = new Store(join(dir, 'shared.sqlite'), '技术资料')
  const b = new Store(join(dir, 'shared.sqlite'))
  t.after(() => {
    b.close()
    a.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const admin = a.dispatch(null, { op: 'join', ticket: a.bootstrap().ticket, name: '林工' })
  const save = (op, args = {}) => a.dispatch(admin.token, { op, ...args })
  const reader = b.dispatch(null, { op: 'join', ticket: save('invite').ticket, name: '王工' })
  const library = save('library.create', { title: '试验', grants: { [reader.memberId]: 'view' } })
  const d = save('doc.save', { libraryId: library.id, title: '工序签字', body: '[[测量]] 初验合格' })
  const graph = () => b.dispatch(reader.token, { op: 'knowledge.graph', id: d.id })
  const search = (query) => b.dispatch(reader.token, { op: 'knowledge.search', query }).items
  for (let i = 0; i < 3; i++) {
    assert.equal(search('初验合格')[0].id, d.id)
    assert.ok(graph().nodes.some((n) => n.label === '测量'))
  }
  save('doc.save', { id: d.id, version: 1, title: '批准', body: '[[放行]] 温度达标' })
  assert.deepEqual(search('初验合格'), [])
  assert.equal(search('温度达标')[0].version, 2)
  assert.ok(graph().nodes.some((n) => n.label === '放行'))
  assert.ok(!graph().nodes.some((n) => n.label === '测量'))
  save('archive', { id: d.id, version: 2 })
  assert.deepEqual(search('温度达标'), [])
  assert.throws(graph, { status: 404 })
  save('archive', { id: d.id, version: 2, archived: false })
  assert.equal(search('温度达标').length, 1)
  assert.ok(graph().nodes.some((n) => n.label === '放行'))
  save('library.share', { id: library.id, version: 1, grants: {} })
  assert.deepEqual(search('温度达标'), [])
  assert.throws(graph, { status: 404 })
})

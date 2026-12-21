import { check, digest, word } from './common.js'

// The shared host owns the index. Never store ACL copies or answers in it.
const folded = (s) => s.normalize('NFKC').toLowerCase()
const han = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u
// Preserve exact model codes and measured decimals as single FTS tokens.
function identifiers(value) {
  return [
    ...new Set(
      [
        ...folded(value).matchAll(
          /(?<![a-z0-9])(?:[a-z]{1,16}[-_]?\d+[a-z0-9]*(?:[-_][a-z0-9]+)*|\d+\.\d+[a-z%]*)(?![a-z0-9])/g,
        ),
      ].map((m) => 'ref' + Buffer.from(m[0]).toString('hex')),
    ),
  ]
}
function terms(value, query = false) {
  const result = []
  for (const [token] of folded(value).matchAll(
    /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+|(?:(?![\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])[\p{L}\p{N}])+/gu,
  )) {
    if (!han.test(token)) {
      result.push(token.slice(0, 64))
      continue
    }
    const chars = Array.from(token)
    for (let i = 0; i < chars.length; i++) {
      if (!query || chars.length === 1) result.push(chars[i])
      if (i) result.push(chars[i - 1] + chars[i])
    }
  }
  return result
}

// Offsets use JS string indices, so a client can verify a quote with body.slice(start,end).
function* passages(body, location) {
  const headings = []
  if (location === '正文') {
    for (const match of body.matchAll(/^#{1,6}[ \t]+([^\n]{1,140})$/gm)) {
      if (headings.length >= 2048) {
        headings.length = 0
        break
      }
      headings.push(match)
    }
  }
  let section = location,
    head = 0
  for (let start = 0; start < body.length;) {
    while (head < headings.length && headings[head].index <= start) section = headings[head++][1].trim()
    const boundary = headings[head]?.index ?? body.length
    let end = Math.min(boundary, start + 840)
    if (end < boundary) {
      const window = body.slice(start, end)
      const separator = start + Math.max(...['\n', '。', '. ', '！', '？', '；'].map((c) => window.lastIndexOf(c)))
      if (separator >= start + 480) end = separator + 1
      if (/[\uD800-\uDBFF]/.test(body[end - 1])) end--
    }
    const text = body.slice(start, end)
    if (text.trim()) yield { text, start, locator: section }
    if (end === boundary) start = end
    else {
      start = end - 96
      if (/[\uDC00-\uDFFF]/.test(body[start])) start++
    }
  }
}

const createFts = 'CREATE VIRTUAL TABLE IF NOT EXISTS kb_fts USING fts5(title,body);'
const fields = { hypothesis: '改进假设', experiment: '验证方法', criteria: '验收标准', outcome: '验证结果' }
export class Knowledge {
  constructor(ws) {
    this.ranks = new Map()
    this.graphs = new Map()
    this.ws = ws
    this.db = ws.db
    this.db.db.exec(
      'CREATE TABLE IF NOT EXISTS kb_docs (id TEXT PRIMARY KEY REFERENCES items(id), version INTEGER NOT NULL, extraction TEXT);' +
        'CREATE INDEX IF NOT EXISTS kb_queue ON kb_docs(extraction);' +
        'CREATE TABLE IF NOT EXISTS kb_chunks (id INTEGER PRIMARY KEY, itemId TEXT NOT NULL REFERENCES items(id), source TEXT NOT NULL, field TEXT NOT NULL, locator TEXT NOT NULL, start INTEGER NOT NULL, text TEXT NOT NULL);' +
        'CREATE INDEX IF NOT EXISTS kb_owner ON kb_chunks(itemId,source);' +
        createFts +
        'CREATE TABLE IF NOT EXISTS kb_links (origin TEXT NOT NULL REFERENCES items(id),target TEXT NOT NULL,relation TEXT NOT NULL,version INTEGER,source TEXT NOT NULL,PRIMARY KEY(origin,target,relation,source));' +
        'CREATE INDEX IF NOT EXISTS kb_target ON kb_links(target);',
    )
    // 0.2.0 omitted token positions, forcing BM25 to retokenize every hit. Keep
    // rowids and original-file tokens intact, even if their extractor is offline.
    const { sql } = this.db.one("SELECT sql FROM sqlite_schema WHERE name='kb_fts'")
    if (/detail\s*=\s*column/i.test(sql))
      this.db.tx(() =>
        this.db.db.exec(
          'ALTER TABLE kb_fts RENAME TO kb_fts_old;' +
            createFts +
            'INSERT INTO kb_fts(rowid,title,body) SELECT rowid,title,body FROM kb_fts_old;' +
            'DROP TABLE kb_fts_old;',
        ),
      )
    // Old installations and writes made during a rollback are rebuilt one record at a time.
    for (const { id } of this.db.all(
      'SELECT i.id FROM items i LEFT JOIN kb_docs k ON k.id=i.id WHERE k.version IS NOT i.version',
    )) {
      this.db.tx(() => this.index(this.db.one('SELECT * FROM items WHERE id=?', id)))
    }
  }
  link(id, target, relation, version = null, source = 'body') {
    this.db.run('INSERT OR IGNORE INTO kb_links VALUES(?,?,?,?,?)', id, target, relation, version, source)
  }
  write(row, source, sections) {
    const db = this.db
    db.run(
      'DELETE FROM kb_fts WHERE rowid IN (SELECT id FROM kb_chunks WHERE itemId=? AND source=?)',
      row.id,
      source,
    )
    db.run('DELETE FROM kb_chunks WHERE itemId=? AND source=?', row.id, source)
    db.run('DELETE FROM kb_links WHERE origin=? AND source=?', row.id, source)
    const entities = new Set()
    const indexTitle = terms([row.identifier, row.title].join(' ')).join(' ')
    const codes = source === 'body' ? identifiers([row.title, row.identifier].join(' ')) : []
    let count = 0
    for (const { text, locator, start, field } of sections) {
      const result = db.run(
        'INSERT INTO kb_chunks(itemId,source,field,locator,start,text) VALUES(?,?,?,?,?,?)',
        row.id,
        source,
        field ?? source,
        locator,
        start,
        text,
      )
      db.run(
        'INSERT INTO kb_fts(rowid,title,body) VALUES(?,?,?)',
        result.lastInsertRowid,
        count++ === 0 && source === 'body' ? indexTitle : '',
        [...terms(text), ...identifiers(text), ...codes].join(' '),
      )
      if (entities.size < 96) {
        for (const match of (text + (count === 1 && source === 'body' ? '\n' + row.title : '')).matchAll(
          /\[\[([^\[\]\n]{1,64})\]\]|\b([A-Z]{1,12}[-_]?\d{1,12}(?:[-_][A-Z0-9]{1,12})*)\b|(?:^|\s)#([\p{L}\p{N}_-]{2,40})/gmu,
        )) {
          const label = (match[1] ?? match[2] ?? match[3]).trim().normalize('NFKC')
          if (label) entities.add('term:' + label)
          if (entities.size >= 96) break
        }
      }
    }
    for (const target of entities) this.link(row.id, target, '提及', null, source)
  }
  original(row, sections) {
    this.write(
      row,
      'original',
      sections.flatMap(({ text, locator }) => [...passages(text, locator)]),
    )
  }
  index(row) {
    const d = typeof row.details === 'string' ? JSON.parse(row.details) : row.details
    const parts = [...passages(row.body, '正文')]
    for (const [key, name] of Object.entries(fields))
      if (d[key]) parts.push(...[...passages(d[key], name)].map((part) => ({ ...part, field: 'details.' + key })))
    if (!parts.length) parts.push({ text: row.title, start: 0, locator: '标题', field: 'title' })
    this.write(row, 'body', parts)
    for (const ref of d.sources ?? []) this.link(row.id, ref.id, '引用', ref.version)
    if (d.issueId) this.link(row.id, d.issueId, '转为任务')
    if (row.projectId) this.link(row.id, row.projectId, '所属项目')
    for (const id of d.dependsOn ?? []) this.link(row.id, id, '依赖')
    this.db.run(
      'INSERT INTO kb_docs VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET version=excluded.version',
      row.id,
      row.version,
      d.file ? 'pending' : null,
    )
  }
  visible(me, libraryId) {
    return libraryId === undefined ? this.ws.accessList(me) : JSON.stringify([this.ws.library(me, libraryId).id])
  }
  syncVersion() {
    const stamp = this.db.readVersion()
    if (this.rankVersion !== stamp) {
      this.ranks.clear()
      this.graphs.clear()
      this.rankVersion = stamp
    }
  }
  search(me, input) {
    const query = word(input.query, '检索词', 400)
    const context = input.op === 'knowledge.context'
    const limit = input.limit ?? (context ? 6 : 15)
    check(Number.isSafeInteger(limit) && limit >= 1 && limit <= (context ? 12 : 50), '返回条数超出范围')
    const keys = [...new Set(terms(query, true))]
    check(keys.length > 0 && keys.length <= 80, '请使用更简短的关键词')
    const group = keys.map((k) => '"' + k + '"').join(' OR ')
    const match = [...identifiers(query), '(' + group + ')'].join(' AND ')
    const visible = this.visible(me, input.libraryId)
    const exact = folded(query)
    // Share the ranking work for concurrent readers, never the text or the
    // answer. Even on a hit re-read the current items with this caller's ACL.
    this.syncVersion()
    const ranked = (expression) => {
      const cap = Math.max(100, limit * 5)
      const key = digest(JSON.stringify([expression, visible, cap]))
      const ids = this.ranks.get(key)
      if (ids)
        return this.db.all(
          'SELECT c.id chunkId,i.id,i.kind,i.libraryId,i.title,i.identifier,i.version,c.source,c.field,c.locator,c.start,c.text ' +
            'FROM json_each(?) r JOIN kb_chunks c ON c.id=r.value JOIN items i ON i.id=c.itemId ' +
            'WHERE i.archived=0 AND i.libraryId IN (SELECT value FROM json_each(?)) ORDER BY r.key',
          ids,
          visible,
        )
      const matches = this.db.all(
        'SELECT kb_fts.rowid chunkId,i.id,i.kind,i.libraryId,i.title,i.identifier,i.version,c.source,c.field,c.locator,c.start,c.text FROM kb_fts ' +
          'JOIN kb_chunks c ON c.id=kb_fts.rowid JOIN items i ON i.id=c.itemId ' +
          'WHERE kb_fts MATCH ? AND i.archived=0 AND i.libraryId IN (SELECT value FROM json_each(?)) ' +
          "AND rank MATCH 'bm25(4,1)' ORDER BY rank LIMIT ?",
        expression,
        visible,
        cap,
      )
      if (this.ranks.size >= 64) this.ranks.delete(this.ranks.keys().next().value)
      this.ranks.set(key, JSON.stringify(matches.map((row) => row.chunkId)))
      return matches
    }
    // A common title can crowd an exact passage out of the top 100. Reserve
    // its place first, then keep the regular loose matches for recall. In the
    // interleaved CJK index the first stable token inside a word is its bigram.
    let rows = []
    if (/^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]{3,}$/u.test(exact))
      rows = ranked('"' + terms(exact).slice(2).join(' ') + '"')
    if (rows.length < limit || (context && new Set(rows.map((row) => row.id)).size < limit)) {
      const seen = new Set(rows.map((row) => row.chunkId))
      rows.push(...ranked(match).filter((row) => !seen.has(row.chunkId)))
    }
    const candidates = rows
      .map(({ chunkId, ...hit }, index) => {
        const haystack = folded((hit.identifier ?? '') + ' ' + hit.title + ' ' + hit.text)
        const coverage = keys.filter((k) => haystack.includes(k)).length / keys.length
        const score = coverage + (haystack.includes(exact) ? 2 : 0) + 1 / (index + 2)
        return { hit, score, coverage }
      })
      .filter((r) => r.coverage >= (keys.length > 2 ? 0.22 : 0.5))
      .sort((a, b) => b.score - a.score)
    const items = []
    for (const { hit } of candidates) {
      if (context && items.filter((h) => h.id === hit.id).length >= 2) continue
      items.push({ ...hit, end: hit.start + hit.text.length, citation: '[' + (items.length + 1) + ']' })
      if (items.length === limit) break
    }
    return context ? { sources: items } : { items }
  }
  graph(me, input) {
    const center = this.ws.item(me, input.id)
    check(!center.archived, '内容不存在，或你已无权访问', 404, 'not_found')
    const access = this.visible(me, input.libraryId)
    check(JSON.parse(access).includes(center.libraryId), '内容不在该资料库', 404, 'not_found')
    // Graphs contain only the visible node summaries and edges. Check the
    // center and the complete, current set of libraries before sharing a view.
    this.syncVersion()
    const key = JSON.stringify([center.id, access])
    const previous = this.graphs.get(key)
    if (previous) return previous
    const itemNode = ({ id, kind, title, libraryId, version }) => ({ id, kind, label: title, libraryId, version })
    const nodes = new Map([[center.id, itemNode(center)]]),
      edges = new Map()
    let frontier = [center.id],
      truncated = false
    for (let hop = 0; hop < 2 && frontier.length; hop++) {
      const rows = this.db.all(
        'WITH allowed AS (SELECT value FROM json_each(?)), ' +
          'frontier AS (SELECT value id FROM json_each(?)) ' +
          'SELECT DISTINCT l.origin,l.target,l.relation,l.version,a.title aTitle,a.kind aKind,a.libraryId aLib,a.version aVersion,b.title bTitle,b.kind bKind,b.libraryId bLib,b.version bVersion ' +
          'FROM kb_links l JOIN items a ON l.origin=a.id AND a.archived=0 AND a.libraryId IN allowed ' +
          'LEFT JOIN items b ON l.target=b.id AND b.archived=0 AND b.libraryId IN allowed ' +
          "WHERE (l.origin IN frontier OR l.target IN frontier) AND (l.target LIKE 'term:%' OR b.id IS NOT NULL) " +
          "ORDER BY l.relation='提及',l.origin,l.target LIMIT 161",
        access,
        JSON.stringify(frontier),
      )
      frontier = []
      for (const r of rows) {
        if (nodes.size >= 80 || edges.size >= 160) {
          truncated = true
          break
        }
        for (const [key, id] of [
          ['a', r.origin],
          ['b', r.target],
        ]) {
          if (nodes.has(id)) continue
          nodes.set(
            id,
            id.startsWith('term:')
              ? { id, kind: 'entity', label: id.slice(5) }
              : {
                  id,
                  kind: r[key + 'Kind'],
                  label: r[key + 'Title'],
                  libraryId: r[key + 'Lib'],
                  version: r[key + 'Version'],
                },
          )
          frontier.push(id)
        }
        edges.set(JSON.stringify([r.origin, r.target, r.relation]), {
          from: r.origin,
          to: r.target,
          relation: r.relation,
          version: r.version,
        })
      }
    }
    const result = Object.freeze({
      nodes: Object.freeze([...nodes.values()].map(Object.freeze)),
      edges: Object.freeze([...edges.values()].map(Object.freeze)),
      truncated,
    })
    if (this.graphs.size >= 32) this.graphs.delete(this.graphs.keys().next().value)
    this.graphs.set(key, result)
    return result
  }
}

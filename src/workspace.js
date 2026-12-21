import { check, choice, now, present, requireAccess, textBody, uid, word } from './common.js'

import { Knowledge } from './knowledge.js'
import { sourceFile, readSource } from './files.js'
import { projectAction } from './projects.js'

const levels = ['none', 'view', 'comment', 'edit', 'owner']
const grants = levels.slice(0, -1)

export function current(row, version) {
  check(row.version === version, '有人刚刚更新了内容。你的修改已保留，请查看最新版后再保存。', 409, 'conflict')
}

export function role(library, userId) {
  if (library.ownerId === userId) return 'owner'
  return JSON.parse(library.grants)[userId] ?? library.teamRole
}

function showLibrary(lib, userId, members) {
  const access = role(lib, userId)
  const custom = JSON.parse(lib.grants)
  const targets = members.map(({ id }) => ({
    id,
    level: levels.indexOf(id === lib.ownerId ? 'owner' : (custom[id] ?? lib.teamRole)),
  }))
  const allowed = (minimum) => targets.filter((m) => m.level >= levels.indexOf(minimum)).map((m) => m.id)
  return {
    ...lib,
    access,
    grants: access === 'owner' ? custom : undefined,
    readers: levels.indexOf(access) >= 2 ? allowed('view') : [],
    editors: levels.indexOf(access) >= 3 ? allowed('edit') : [],
  }
}

function visible(lib, userId, minimum) {
  const level = levels.indexOf(role(lib, userId))
  present(level > 0)
  requireAccess(level >= levels.indexOf(minimum))
}

const metadata =
  'id,kind,libraryId,projectId,identifier,title,createdBy,createdAt,updatedBy,updatedAt,version,archived'
const summary =
  metadata +
  ",json_extract(details,'$.status') AS status,json_extract(details,'$.priority') AS priority," +
  "json_extract(details,'$.assignee') AS assignee,json_extract(details,'$.due') AS due," +
  "json_extract(details,'$.score') AS score,json_extract(details,'$.issueId') AS issueId," +
  '(SELECT count(*) FROM comments WHERE itemId=items.id) AS commentCount'

export class Workspace {
  constructor(store) {
    this.db = store
    this.pages = new Map()
    store.db.exec(`
      CREATE TABLE IF NOT EXISTS libraries (
        id TEXT PRIMARY KEY, title TEXT NOT NULL, teamRole TEXT NOT NULL,
        ownerId TEXT NOT NULL REFERENCES members(id), grants TEXT NOT NULL,
        version INTEGER NOT NULL, createdAt INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS items (
        id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('doc','idea','project','issue')),
        libraryId TEXT NOT NULL REFERENCES libraries(id), projectId TEXT REFERENCES items(id),
        identifier TEXT UNIQUE, title TEXT NOT NULL, body TEXT NOT NULL, details TEXT NOT NULL,
        createdBy TEXT NOT NULL REFERENCES members(id), createdAt INTEGER NOT NULL,
        updatedBy TEXT NOT NULL REFERENCES members(id), updatedAt INTEGER NOT NULL,
        version INTEGER NOT NULL, archived INTEGER NOT NULL DEFAULT 0);
      CREATE INDEX IF NOT EXISTS by_library ON items(libraryId,updatedAt);
      CREATE INDEX IF NOT EXISTS by_project ON items(projectId,kind);
      CREATE TABLE IF NOT EXISTS originals (
        itemId TEXT PRIMARY KEY REFERENCES items(id), bytes BLOB NOT NULL);
      CREATE TABLE IF NOT EXISTS bindings (
        issueId TEXT NOT NULL REFERENCES items(id), deviceId TEXT NOT NULL REFERENCES devices(id),
        linkId TEXT UNIQUE NOT NULL, PRIMARY KEY(issueId,deviceId));
      CREATE TABLE IF NOT EXISTS revisions (
        itemId TEXT NOT NULL REFERENCES items(id), version INTEGER NOT NULL,
        title TEXT NOT NULL, body TEXT NOT NULL, details TEXT NOT NULL,
        updatedBy TEXT NOT NULL REFERENCES members(id), updatedAt INTEGER NOT NULL,
        PRIMARY KEY(itemId,version));
      CREATE TABLE IF NOT EXISTS comments (
        id TEXT PRIMARY KEY, itemId TEXT NOT NULL REFERENCES items(id),
        byId TEXT NOT NULL REFERENCES members(id), body TEXT NOT NULL, createdAt INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS by_thread ON comments(itemId,createdAt);
      CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY, memberId TEXT NOT NULL REFERENCES members(id),
        itemId TEXT NOT NULL REFERENCES items(id), commentId TEXT REFERENCES comments(id),
        byId TEXT NOT NULL REFERENCES members(id), kind TEXT NOT NULL,
        createdAt INTEGER NOT NULL, readAt INTEGER);
      CREATE INDEX IF NOT EXISTS by_user ON notifications(memberId,createdAt);
    `)
    this.knowledge = new Knowledge(this)
  }
  library(me, id, minimum = 'view') {
    const lib = present(this.db.one('SELECT * FROM libraries WHERE id=?', word(id, '资料库编号')))
    visible(lib, me.id, minimum)
    return lib
  }
  canEdit(memberId, libraryId) {
    const library = present(this.db.one('SELECT * FROM libraries WHERE id=?', libraryId))
    return levels.indexOf(role(library, memberId)) >= levels.indexOf('edit')
  }
  visibleLibraries(me) {
    return this.db
      .all('SELECT * FROM libraries ORDER BY createdAt,rowid')
      .filter((lib) => levels.indexOf(role(lib, me.id)) > 0)
  }
  libraries(me) {
    const members = this.db.members()
    return this.visibleLibraries(me).map((lib) => showLibrary(lib, me.id, members))
  }
  accessList(me) {
    return JSON.stringify(this.visibleLibraries(me).map((lib) => lib.id))
  }
  transfer(me, input) {
    const lib = this.library(me, input.id, 'owner')
    current(lib, input.version)
    const next = this.db.member(input.memberId)
    requireAccess(next && role(lib, next.id) === 'edit')
    const custom = { ...JSON.parse(lib.grants), [me.id]: 'edit' }
    delete custom[next.id]
    this.db.run(
      'UPDATE libraries SET ownerId=?,grants=?,version=version+1 WHERE id=?',
      next.id,
      JSON.stringify(custom),
      lib.id,
    )
    return showLibrary(this.library(me, lib.id), me.id, this.db.members())
  }
  removeMember(me, memberId) {
    // Emergency removal never promotes a bystander or makes a private collection public.
    for (const lib of this.db.all('SELECT id,grants FROM libraries')) {
      const custom = JSON.parse(lib.grants)
      if (Object.hasOwn(custom, memberId)) {
        delete custom[memberId]
        this.db.run('UPDATE libraries SET grants=?,version=version+1 WHERE id=?', JSON.stringify(custom), lib.id)
      }
      this.unassign(me, lib.id, memberId)
    }
    this.db.run('DELETE FROM bindings WHERE deviceId IN (SELECT id FROM devices WHERE memberId=?)', memberId)
  }
  unassign(me, libraryId, memberId) {
    const tasks = this.db.all(
      "SELECT id FROM items WHERE kind='issue' AND libraryId=? AND json_extract(details,'$.assignee')=?",
      libraryId,
      memberId,
    )
    for (const { id } of tasks) {
      this.db.run(
        "UPDATE items SET details=json_set(details,'$.assignee',NULL),version=version+1,updatedBy=?,updatedAt=? WHERE id=?",
        me.id,
        now(),
        id,
      )
      this.db.run(
        'INSERT INTO revisions SELECT id,version,title,body,details,updatedBy,updatedAt FROM items WHERE id=?',
        id,
      )
      this.db.run('UPDATE kb_docs SET version=(SELECT version FROM items WHERE id=?) WHERE id=?', id, id)
      this.db.run("DELETE FROM notifications WHERE itemId=? AND kind='assignment'", id)
    }
  }
  updateLibrary(me, input) {
    const old = input.op === 'library.share' ? this.library(me, input.id, 'owner') : null
    if (old) current(old, input.version)
    const title = word(input.title ?? old?.title, '资料库名称', 80)
    const teamRole = choice(input.teamRole ?? old?.teamRole ?? 'none', grants)
    const custom = input.grants ?? (old ? JSON.parse(old.grants) : {})
    check(custom && typeof custom === 'object' && !Array.isArray(custom), '成员权限格式不正确')
    const entries = {}
    for (const [id, value] of Object.entries(custom)) {
      check(this.db.member(id) && id !== me.id, '请选择有效的团队成员')
      entries[id] = choice(value, grants)
    }
    const id = old?.id ?? uid()
    if (!old)
      this.db.run(
        'INSERT INTO libraries VALUES(?,?,?,?,?,1,?)',
        id,
        title,
        teamRole,
        me.id,
        JSON.stringify(entries),
        now(),
      )
    else
      this.db.run(
        'UPDATE libraries SET title=?,teamRole=?,grants=?,version=version+1 WHERE id=?',
        title,
        teamRole,
        JSON.stringify(entries),
        id,
      )
    const saved = this.library(me, id)
    if (old) {
      for (const member of this.db.members()) {
        const access = levels.indexOf(role(saved, member.id))
        if (access < levels.indexOf('edit')) this.unassign(me, id, member.id)
        if (access < levels.indexOf('comment'))
          this.db.run(
            'DELETE FROM bindings WHERE issueId IN (SELECT id FROM items WHERE libraryId=?) AND deviceId IN (SELECT id FROM devices WHERE memberId=?)',
            id,
            member.id,
          )
      }
    }
    return showLibrary(saved, me.id, this.db.members())
  }
  item(me, id, minimum = 'view', kind) {
    const row = present(this.db.one('SELECT * FROM items WHERE id=? OR identifier=?', word(id, '内容编号'), id))
    this.library(me, row.libraryId, minimum)
    if (kind) check(row.kind === kind, '内容类型不匹配')
    return { ...row, details: JSON.parse(row.details) }
  }
  save(me, kind, { old, libraryId, projectId = null, identifier = null, title, body, details = {} }) {
    const id = old?.id ?? uid()
    const libId = old?.libraryId ?? libraryId
    this.library(me, libId, 'edit')
    const time = now()
    const label = word(title, '标题', 180)
    const content = textBody(body)
    const json = JSON.stringify(details)
    const version = (old?.version ?? 0) + 1
    if (old) {
      check(old.kind === kind && !old.archived, '请先恢复已归档的内容', 409)
      this.db.run(
        'UPDATE items SET title=?,body=?,details=?,version=?,updatedBy=?,updatedAt=? WHERE id=?',
        label,
        content,
        json,
        version,
        me.id,
        time,
        id,
      )
    } else {
      this.db.run(
        'INSERT INTO items VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,0)',
        id,
        kind,
        libId,
        projectId,
        identifier,
        label,
        content,
        json,
        me.id,
        time,
        me.id,
        time,
        version,
      )
    }
    this.db.run('INSERT INTO revisions VALUES(?,?,?,?,?,?,?)', id, version, label, content, json, me.id, time)
    const saved = this.item(me, id)
    this.knowledge.index(saved)
    return saved
  }
  saveDoc(me, input) {
    const old = input.id ? this.item(me, input.id, 'edit', 'doc') : null
    if (old) current(old, input.version)
    else this.library(me, input.libraryId, 'edit')
    check(!old || input.source === undefined, '文档原件不可覆盖，请另行导入', 409)
    const original = input.source === undefined ? null : sourceFile(input.source)
    const row = this.save(me, 'doc', {
      old,
      libraryId: input.libraryId,
      title: input.title ?? old?.title,
      body: input.body ?? old?.body ?? '',
      details: original ? { file: original.meta } : old?.details,
    })
    if (original) this.db.run('INSERT INTO originals VALUES(?,?)', row.id, original.bytes)
    return row
  }
  restore(me, input) {
    const old = this.item(me, input.id, 'edit', 'doc')
    current(old, input.version)
    check(Number.isSafeInteger(input.restoreVersion), '请选择要恢复的版本')
    const revision = present(
      this.db.one('SELECT * FROM revisions WHERE itemId=? AND version=?', old.id, input.restoreVersion),
    )
    return this.save(me, 'doc', {
      old,
      title: revision.title,
      body: revision.body,
      details: JSON.parse(revision.details),
    })
  }
  get(me, input) {
    const item = this.item(me, input.id)
    const lib = this.library(me, item.libraryId)
    const history = this.db.all(
      'SELECT version,updatedBy,updatedAt FROM revisions WHERE itemId=? ORDER BY version DESC',
      item.id,
    )
    const comments = this.db.all('SELECT * FROM comments WHERE itemId=? ORDER BY createdAt,rowid', item.id)
    if (input.version !== undefined) {
      check(Number.isSafeInteger(input.version), '请选择有效版本')
      const prior = present(
        this.db.one('SELECT * FROM revisions WHERE itemId=? AND version=?', item.id, input.version),
      )
      Object.assign(item, prior, { details: JSON.parse(prior.details) })
    }
    const bindings =
      item.kind === 'issue'
        ? this.db.all(
            'SELECT d.memberId,CASE WHEN b.deviceId=? THEN b.linkId END AS localLink FROM bindings b ' +
              'JOIN devices d ON b.deviceId=d.id JOIN members m ON m.id=d.memberId ' +
              'WHERE b.issueId=? AND d.revoked IS NULL AND m.revoked IS NULL ORDER BY b.rowid',
            me.deviceId,
            item.id,
          )
        : undefined
    const extraction = item.details.file
      ? this.db.one('SELECT extraction FROM kb_docs WHERE id=?', item.id)?.extraction
      : undefined
    return { ...item, access: role(lib, me.id), history, comments, bindings, extraction }
  }
  link(me, input) {
    const issue = this.item(me, input.id, 'comment', 'issue')
    if (input.op === 'session.unbind') {
      present(this.db.run('DELETE FROM bindings WHERE issueId=? AND deviceId=?', issue.id, me.deviceId).changes)
      return { id: issue.id }
    }
    const linkId = uid()
    this.db.run(
      'INSERT INTO bindings VALUES(?,?,?) ON CONFLICT(issueId,deviceId) DO UPDATE SET linkId=excluded.linkId',
      issue.id,
      me.deviceId,
      linkId,
    )
    return { id: issue.id, linkId }
  }
  list(me, input = {}) {
    const query = word(input.query ?? '', '搜索词', 200, true).toLowerCase()
    const filters = ['libraryId IN (SELECT value FROM json_each(?))', 'archived=?']
    const args = [this.accessList(me), +(input.archived === true)]
    for (const field of ['kind', 'libraryId', 'projectId']) {
      if (input[field]) {
        filters.push(field + '=?')
        args.push(word(input[field], '筛选条件'))
      }
    }
    for (const field of ['assignee', 'priority', 'status']) {
      if (input[field]) {
        filters.push("json_extract(details,'$." + field + "')=?")
        args.push(word(input[field], '筛选条件'))
      }
    }
    if (query) {
      filters.push(
        "instr(lower(title || char(10) || ifnull(identifier,'') || char(10) || body || char(10) || details), ?)>0",
      )
      args.push(query)
    }
    const limit = input.limit ?? 100
    const offset = input.offset ?? 0
    check(
      Number.isSafeInteger(limit) && limit > 0 && limit <= 1000 && Number.isSafeInteger(offset) && offset >= 0,
      '分页参数无效',
    )
    // The previous row's original timestamp survives concurrent edits. A tie
    // uses its stable rowid, resolving the bookmark only within the caller's scope.
    if (input.before !== undefined) {
      const { id, updatedAt } = input.before ?? {}
      check(!offset && Number.isSafeInteger(updatedAt), '分页参数无效')
      filters.push(
        '(updatedAt,rowid) < (?, (SELECT rowid FROM items WHERE id=? AND libraryId IN (SELECT value FROM json_each(?))))',
      )
      args.push(updatedAt, word(id, '分页位置'), args[0])
    }
    const excerpt = query ? ',substr(body,max(1,instr(lower(body),?)-48),160) AS excerpt' : ''
    const matched = this.db.all(
      'SELECT ' +
        summary +
        excerpt +
        ' FROM items WHERE ' +
        filters.join(' AND ') +
        ' ORDER BY updatedAt DESC,rowid DESC LIMIT ? OFFSET ?',
      ...(query ? [query] : []),
      ...args,
      limit + 1,
      offset,
    )
    return { items: matched.slice(0, limit), more: matched.length > limit }
  }
  notify(me, memberId, item, kind, commentId = null) {
    if (memberId === me.id) return
    const lib = this.library(me, item.libraryId)
    requireAccess(this.db.member(memberId) && levels.indexOf(role(lib, memberId)) > 0)
    this.db.run(
      'INSERT INTO notifications VALUES(?,?,?,?,?,?,?,NULL)',
      uid(),
      memberId,
      item.id,
      commentId,
      me.id,
      kind,
      now(),
    )
  }
  comment(me, input) {
    const item = this.item(me, input.id, 'comment')
    check(!item.archived, '无法评论已归档内容', 409)
    const body = word(input.body, '评论', 5000)
    const mentions = new Set()
    for (const m of body.normalize('NFKC').matchAll(/(?:^|[^\p{L}\p{N}_.-])@([\p{L}\p{N}_-]+)/gu)) {
      const member = this.db.members().find((row) => row.name.toLowerCase() === m[1].toLowerCase())
      check(member, '未找到成员 @' + m[1])
      mentions.add(member.id)
    }
    const id = uid()
    this.db.run('INSERT INTO comments VALUES(?,?,?,?,?)', id, item.id, me.id, body, now())
    for (const recipient of mentions) this.notify(me, recipient, item, 'mention', id)
    return this.db.one('SELECT * FROM comments WHERE id=?', id)
  }
  unread(me) {
    return this.db.one(
      'SELECT count(*) AS unread FROM notifications n JOIN items i ON n.itemId=i.id WHERE n.memberId=? AND n.readAt IS NULL AND i.libraryId IN (SELECT value FROM json_each(?))',
      me.id,
      this.accessList(me),
    ).unread
  }
  inbox(me) {
    const query = ` FROM notifications n JOIN items i ON n.itemId=i.id LEFT JOIN comments c ON n.commentId=c.id
      WHERE n.memberId=? AND i.libraryId IN (SELECT value FROM json_each(?))`
    const args = [me.id, this.accessList(me)]
    const notifications = this.db.all(
      'SELECT n.*,i.title,i.kind AS itemKind,i.identifier,substr(c.body,1,300) AS body' +
        query +
        ' ORDER BY n.readAt IS NULL DESC,n.createdAt DESC,n.rowid DESC LIMIT 150',
      ...args,
    )
    return { notifications, unread: this.unread(me) }
  }
  // Only summaries are shared. Compute the visible set inside the current
  // transaction on every request. Never reuse an inbox, an ACL or a cursor.
  firstPage(me, libraries) {
    const version = this.db.readVersion()
    if (this.pageVersion !== version) {
      this.pages.clear()
      this.pageVersion = version
    }
    const key = JSON.stringify(libraries.map((l) => l.id))
    const previous = this.pages.get(key)
    if (previous) return previous
    const page = this.list(me, { limit: 1000 })
    if (page.items.length >= 100) {
      page.items.forEach(Object.freeze)
      Object.freeze(page.items)
      if (this.pages.size >= 4) this.pages.delete(this.pages.keys().next().value)
      this.pages.set(key, page)
    }
    return page
  }
  overview(me, ids) {
    const libraries = this.libraries(me)
    const inbox = this.inbox(me)
    if (!ids) return { libraries, ...this.firstPage(me, libraries), ...inbox }
    const items = ids.length
      ? this.db.all(
          'SELECT ' +
            summary +
            ' FROM items WHERE archived=0 AND id IN (SELECT value FROM json_each(?)) AND libraryId IN (SELECT value FROM json_each(?)) ORDER BY updatedAt DESC,rowid DESC',
          JSON.stringify(ids),
          JSON.stringify(libraries.map((l) => l.id)),
        )
      : []
    const visible = new Set(items.map((i) => i.id))
    return { libraries, ...inbox, delta: true, items, removed: ids.filter((id) => !visible.has(id)), more: false }
  }
  action(me, input) {
    switch (input.op) {
      case 'library.create':
      case 'library.share':
        return this.updateLibrary(me, input)
      case 'library.transfer':
        return this.transfer(me, input)
      case 'idea.save':
      case 'idea.convert':
      case 'project.save':
      case 'issue.save':
        return projectAction(this, me, input, current)
      case 'file.read':
      case 'file.info':
        return readSource(this, me, input)
      case 'doc.save':
        return this.saveDoc(me, input)
      case 'doc.restore':
        return this.restore(me, input)
      case 'get':
        return this.get(me, input)
      case 'knowledge.search':
      case 'knowledge.context':
        return this.knowledge.search(me, input)
      case 'knowledge.graph':
        return this.knowledge.graph(me, input)
      case 'search':
        return this.list(me, input)
      case 'comment':
        return this.comment(me, input)
      case 'session.bind':
      case 'session.unbind':
        return this.link(me, input)
      case 'inbox':
        return this.inbox(me)
      case 'read': {
        const id = word(input.id, '消息编号')
        this.db.run('UPDATE notifications SET readAt=? WHERE id=? AND memberId=?', now(), id, me.id)
        return this.inbox(me)
      }
      case 'archive': {
        const item = this.item(me, input.id, 'edit', 'doc')
        current(item, input.version)
        this.db.run('UPDATE items SET archived=? WHERE id=?', +(input.archived !== false), item.id)
        return this.item(me, item.id)
      }
      default:
        check(false, '不支持此操作')
    }
  }
}

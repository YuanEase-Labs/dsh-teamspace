import { Changes } from './changes.js'
import { Workspace } from './workspace.js'
import { DatabaseSync } from 'node:sqlite'
import { chmodSync } from 'node:fs'
import { check, digest, handle, now, present, requireAccess, secret, uid, word } from './common.js'

export function database(file) {
  const db = new DatabaseSync(file, { allowExtension: false })
  if (process.platform !== 'win32' && file !== ':memory:') chmodSync(file, 0o600)
  db.exec(`
    PRAGMA journal_mode=WAL;
    PRAGMA foreign_keys=ON;
    PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS team (id TEXT PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS members (
      id TEXT PRIMARY KEY, name TEXT UNIQUE NOT NULL COLLATE NOCASE,
      role TEXT NOT NULL CHECK(role IN ('owner','member')), joined INTEGER NOT NULL, revoked INTEGER);
    CREATE TABLE IF NOT EXISTS devices (
      id TEXT PRIMARY KEY, memberId TEXT REFERENCES members(id) NOT NULL,
      hash TEXT UNIQUE NOT NULL, label TEXT NOT NULL, joined INTEGER NOT NULL, revoked INTEGER);
    CREATE TABLE IF NOT EXISTS invites (
      id TEXT PRIMARY KEY, hash TEXT UNIQUE NOT NULL, issuer TEXT REFERENCES members(id),
      asMember TEXT REFERENCES members(id), expires INTEGER NOT NULL);
  `)
  return db
}

export class Store {
  constructor(file, teamName) {
    this.db = database(file)
    this.changes = new Changes()
    this.statements = new Map()
    const existing = this.one('SELECT * FROM team')
    if (!existing) this.run('INSERT INTO team VALUES (?,?)', uid(), word(teamName, '空间名', 60))
    this.team = this.one('SELECT * FROM team')
    this.workspace = new Workspace(this)
  }
  // total_changes covers this connection, data_version covers commits by
  // other connections. Read the pair inside the same transaction as the query.
  readVersion() {
    const { writes, external } = this.one(
      'SELECT total_changes() writes, data_version external FROM pragma_data_version',
    )
    return writes + '/' + external
  }
  statement(sql) {
    let stmt = this.statements.get(sql)
    if (!stmt) {
      if (this.statements.size >= 128) this.statements.delete(this.statements.keys().next().value)
      stmt = this.db.prepare(sql)
      this.statements.set(sql, stmt)
    }
    return stmt
  }
  one(sql, ...args) {
    return this.statement(sql).get(...args)
  }
  all(sql, ...args) {
    return this.statement(sql).all(...args)
  }
  run(sql, ...args) {
    return this.statement(sql).run(...args)
  }
  close() {
    this.changes.clear()
    this.statements.clear()
    this.db.close()
  }
  tx(fn) {
    this.db.exec('BEGIN IMMEDIATE')
    try {
      const out = fn()
      this.db.exec('COMMIT')
      return out
    } catch (e) {
      // SQLITE_FULL can already have rolled back the transaction.
      if (this.db.isTransaction) this.db.exec('ROLLBACK')
      throw e
    }
  }
  // The first administrator can only be enrolled from the server console.
  bootstrap() {
    return this.tx(() => {
      check(!this.one('SELECT id FROM members'), '空间已初始化', 409)
      this.run('DELETE FROM invites WHERE issuer IS NULL')
      return this.newInvite(null, null)
    })
  }
  newInvite(issuer, asMember) {
    const id = uid(),
      ticket = secret(),
      expires = now() + 10 * 60_000
    this.run('DELETE FROM invites WHERE expires <= ?', now())
    this.run('INSERT INTO invites VALUES (?,?,?,?,?)', id, digest(ticket), issuer, asMember, expires)
    return { id, ticket, expires }
  }
  pair({ ticket, name, label }) {
    const valid =
      typeof ticket === 'string' &&
      ticket.length === 43 &&
      this.one('SELECT * FROM invites WHERE hash=? AND expires>?', digest(ticket), now())
    check(valid, '邀请已使用、已撤销或已过期，请重新获取', 401, 'bad_invite')
    if (valid.issuer !== null) requireAccess(this.member(valid.issuer))
    let memberId = valid.asMember
    if (memberId) requireAccess(this.member(memberId))
    else {
      const h = handle(name)
      check(
        !this.one('SELECT id FROM members WHERE name=?', h),
        '该成员名已被使用，换一个名字或配对自己的设备',
        409,
        'duplicate',
      )
      memberId = uid()
      const role = valid.issuer ? 'member' : 'owner'
      this.run('INSERT INTO members VALUES (?,?,?,?,NULL)', memberId, h, role, now())
      if (role === 'owner') this.workspace.updateLibrary({ id: memberId }, { title: '团队共享', teamRole: 'edit' })
    }
    this.run('DELETE FROM invites WHERE id=?', valid.id)
    const token = secret(),
      deviceId = uid()
    this.run(
      'INSERT INTO devices VALUES (?,?,?,?,?,NULL)',
      deviceId,
      memberId,
      digest(token),
      word(label || 'DSH', '设备名', 50),
      now(),
    )
    return { token, deviceId, memberId, teamId: this.team.id, team: this.team.name }
  }
  member(id) {
    return (
      typeof id === 'string' && this.one('SELECT id,name,role FROM members WHERE id=? AND revoked IS NULL', id)
    )
  }
  authenticate(token) {
    const me =
      typeof token === 'string' &&
      token.length === 43 &&
      this.one(
        `
      SELECT m.id,m.name,m.role,d.id AS deviceId FROM devices d JOIN members m ON m.id=d.memberId
      WHERE d.hash=? AND d.revoked IS NULL AND m.revoked IS NULL`,
        digest(token),
      )
    check(me, '设备未配对或访问权已撤销', 401, 'unauthorized')
    return me
  }
  members() {
    return this.all('SELECT id,name,role FROM members WHERE revoked IS NULL ORDER BY joined,rowid')
  }
  overview(me, since) {
    const data = this.workspace.overview(me, this.changes.since(me, since))
    return {
      team: this.team.name,
      teamId: this.team.id,
      me,
      members: this.members(),
      ...data,
      cursor: this.changes.view(me, data.libraries),
      devices: this.all(
        'SELECT id,memberId,label,joined FROM devices WHERE revoked IS NULL AND (memberId=? OR ?=1)',
        me.id,
        +(me.role === 'owner'),
      ).map((d) => ({ ...d, hosting: d.id === this.hostDeviceId })),
      invites: this.all(
        'SELECT id,expires,asMember FROM invites WHERE expires>? AND (issuer=? OR ?=1)',
        now(),
        me.id,
        +(me.role === 'owner'),
      ),
    }
  }
  otherDevice(memberId, deviceId) {
    return this.one('SELECT id FROM devices WHERE memberId=? AND id<>? AND revoked IS NULL', memberId, deviceId)
  }
  removeMember(me, memberId) {
    // A name can be reused, but permissions, bindings and notifications belong to the immutable member ID.
    this.run("UPDATE members SET revoked=?,name='(removed-'||id||')' WHERE id=?", now(), memberId)
    this.run('UPDATE devices SET revoked=? WHERE memberId=? AND revoked IS NULL', now(), memberId)
    this.run('DELETE FROM invites WHERE issuer=? OR asMember=?', memberId, memberId)
    this.workspace.removeMember(me, memberId)
    return { ok: true }
  }
  dispatch(token, input) {
    check(input && typeof input === 'object' && !Array.isArray(input), '请求格式不正确')
    let me, inviteIssuer
    const result = this.tx(() => {
      if (input.op === 'join') return this.pair(input)
      me = this.authenticate(token)
      switch (input.op) {
        case 'overview':
          return this.overview(me, input.since)
        case 'ping':
          return { teamId: this.team.id, memberId: me.id }
        case 'unread':
          return {
            unread: this.workspace.unread(me),
            cursor: this.changes.view(me, this.workspace.visibleLibraries(me)),
          }
        case 'leave': {
          check(me.deviceId !== this.hostDeviceId, '托管设备必须保持连接', 409)
          if (!this.otherDevice(me.id, me.deviceId)) {
            check(me.role !== 'owner', '这是最后一台管理员设备，请先配对另一台', 409)
            check(
              !this.one('SELECT id FROM libraries WHERE ownerId=?', me.id),
              '请先移交资料库或配对自己的另一台设备',
              409,
            )
            return this.removeMember(me, me.id)
          }
          this.run('UPDATE devices SET revoked=? WHERE id=?', now(), me.deviceId)
          this.run('DELETE FROM invites WHERE issuer=?', me.id)
          return { ok: true }
        }
        case 'invite': {
          requireAccess(me.role === 'owner' || input.personal === true)
          return this.newInvite(me.id, input.personal === true ? me.id : null)
        }
        case 'cancelInvite': {
          const inv = present(this.one('SELECT issuer FROM invites WHERE id=?', word(input.id, '邀请编号')))
          requireAccess(inv.issuer === me.id || me.role === 'owner')
          inviteIssuer = inv.issuer
          this.run('DELETE FROM invites WHERE id=?', input.id)
          return { ok: true }
        }
        case 'revoke': {
          requireAccess(me.role === 'owner')
          const member = present(this.member(input.memberId))
          requireAccess(member.id !== me.id && member.role !== 'owner')
          return this.removeMember(me, member.id)
        }
        case 'revokeDevice': {
          const device = present(
            this.one('SELECT * FROM devices WHERE id=? AND revoked IS NULL', word(input.id, '设备编号')),
          )
          requireAccess(device.id !== me.deviceId && (device.memberId === me.id || me.role === 'owner'))
          check(device.id !== this.hostDeviceId, '不能撤销正在托管团队空间的设备', 409)
          check(this.otherDevice(device.memberId, device.id), '这是成员的最后一台设备，请到成员页移出团队', 409)
          this.run('UPDATE devices SET revoked=? WHERE id=?', now(), device.id)
          this.run('DELETE FROM invites WHERE issuer=?', device.memberId)
          return { ok: true }
        }
        default:
          return this.workspace.action(me, input)
      }
    })
    // Wake paired devices only after a successful commit. Revoked callers are
    // authenticated again by the transport before completing a suspended request.
    switch (input.op) {
      case 'join':
      case 'leave':
      case 'revoke':
      case 'revokeDevice':
        this.changes.clear()
        break
      case 'invite':
      case 'cancelInvite':
        this.changes.member(inviteIssuer ?? me.id, true)
        break
      case 'read':
        this.changes.member(me.id)
        break
      case 'library.create':
      case 'library.share':
      case 'library.transfer':
        this.changes.library(result)
        break
      case 'session.bind':
      case 'session.unbind':
      case 'comment': {
        const id = result.itemId ?? result.id
        this.changes.item(this.one('SELECT libraryId FROM items WHERE id=?', id).libraryId, id)
        break
      }
      case 'idea.convert':
        this.changes.item(result.libraryId, result.id, input.id)
        break
      case 'doc.save':
      case 'doc.restore':
      case 'archive':
      case 'idea.save':
      case 'project.save':
      case 'issue.save':
        this.changes.item(result.libraryId, result.id)
        break
    }
    return result
  }
}

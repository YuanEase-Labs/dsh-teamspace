import { Agent } from 'node:https'
import { join } from 'node:path'
import {
  addresses,
  check,
  directory,
  endpoint,
  failure,
  handle,
  readSettings,
  saveSettings,
  word,
} from './common.js'
import { encodeInvite, readInvite, send, startHub } from './network.js'

export class Device {
  constructor(dir) {
    this.dir = directory(dir)
    this.file = join(dir, 'device.json')
    this.hubDir = join(dir, 'host')
    this.config = readSettings(this.file)
    // No pool or TLS session is shared across devices or a change of pinned host.
    this.agent = new Agent({
      keepAlive: true,
      maxSockets: 6,
      maxFreeSockets: 2,
      maxCachedSessions: 0,
      timeout: 13000,
    })
    this.polls = new Map()
    this.busy = false
    this.hub = null
  }
  async open() {
    if (this.config?.hosting) {
      try {
        this.hub = await startHub({ dir: this.hubDir, ...this.config.server, hostDeviceId: this.config.deviceId })
      } catch (e) {
        this.startError = failure(e)
      }
    }
    return this
  }
  save(config) {
    saveSettings(this.file, config)
    if (config?.server !== this.config?.server) this.disconnect()
    this.config = config
  }
  status() {
    return {
      connected: Boolean(this.config),
      hosting: Boolean(this.config?.hosting),
      team: this.config?.team,
      host: this.config?.server.host,
      port: this.config?.server.port,
      addresses: addresses(),
      problem: this.startError?.message,
    }
  }
  async setup(input, signal) {
    check(!this.config && !this.busy, '这台电脑已配对或正在配对', 409)
    this.busy = true
    try {
      const hosting = input.op === 'create'
      let invite = input.invite
      if (hosting) {
        handle(input.name)
        const team = word(input.team, '空间名', 60)
        const location = endpoint(input.host ?? '127.0.0.1', input.port ?? 47821, true)
        check(addresses().includes(location.host), '请从这台电脑的内网地址中选择')
        this.hub = await startHub({ dir: this.hubDir, team, ...location })
        invite = this.hub.bootstrap().invite
      }
      const { host, port, ca, pin, ticket } = readInvite(invite)
      const server = { host, port, ca, pin }
      const device = await send(server, { op: 'join', ticket, name: input.name, label: input.label }, signal)
      if (hosting) this.hub.store.hostDeviceId = device.deviceId
      this.save({ ...device, server, hosting })
      return this.status()
    } catch (e) {
      await this.close()
      throw e
    } finally {
      this.busy = false
    }
  }
  async changeConnection(input, signal) {
    check(!this.busy, '连接正在更新', 409)
    this.busy = true
    const local = this.config
    let next
    try {
      if (input.op === 'leave') {
        check(!local.hosting, '主机需保留管理员连接', 409)
        try {
          await send({ ...local.server, token: local.token }, { op: 'leave' }, signal)
        } catch (e) {
          if (e.status !== 401 && !(input.forget === true && e.code === 'unreachable')) throw e
        }
        this.save(null)
        return this.status()
      }
      const dest = endpoint(input.host, input.port, local.hosting)
      let server = { ...local.server, ...dest }
      if (local.hosting) {
        check(addresses().includes(dest.host), '请选择这台电脑上的内网地址')
        if (this.hub && local.server.host === dest.host && local.server.port === dest.port) return this.status()
        // Bind and prove the new endpoint before touching the working listener.
        next = await startHub({ dir: this.hubDir, ...dest, hostDeviceId: local.deviceId })
        server = next.info
      }
      const who = await send({ ...server, token: local.token }, { op: 'ping' }, signal)
      check(who.teamId === local.teamId && who.memberId === local.memberId, '主机身份不匹配', 409)
      this.save({ ...local, server })
      if (next) {
        const previous = this.hub
        this.hub = next
        this.startError = undefined
        next = null
        await previous?.close()
      }
      return this.status()
    } finally {
      this.busy = false
      await next?.close()
    }
  }
  disconnect() {
    for (const pending of this.polls.values()) pending.controller.abort()
    this.polls.clear()
    this.agent.destroy()
  }
  // Multiple DSH views (sidebar, workspace and pop-outs) share one outstanding
  // request per local device and cursor. Closing one view cannot cancel another.
  async watch(target, cursor, signal) {
    signal?.throwIfAborted()
    if (typeof cursor !== 'string' || cursor.length !== 36)
      return send(target, { op: 'changes' }, signal, this.agent)
    let pending = this.polls.get(cursor)
    if (!pending) {
      const controller = new AbortController()
      const response = send(target, { op: 'changes', cursor }, controller.signal, this.agent)
      pending = { controller, response, count: 0 }
      this.polls.set(cursor, pending)
    }
    pending.count++
    let cancel
    try {
      if (!signal) return await pending.response
      return await Promise.race([
        pending.response,
        new Promise((_, reject) => {
          cancel = () => reject(signal.reason)
          signal.addEventListener('abort', cancel, { once: true })
        }),
      ])
    } finally {
      if (cancel) signal.removeEventListener('abort', cancel)
      if (--pending.count === 0) {
        if (this.polls.get(cursor) === pending) this.polls.delete(cursor)
        pending.controller.abort()
      }
    }
  }
  async request(input, signal) {
    check(
      input && typeof input === 'object' && !Array.isArray(input) && typeof input.op === 'string',
      '请选择要执行的操作',
    )
    if (input.op === 'status') return this.status()
    if (input.op === 'create' || input.op === 'join') return this.setup(input, signal)
    const local = this.config
    check(local, '请先在团队空间创建或配对主机', 409, 'setup')
    if (input.op === 'relocate' || input.op === 'leave') return this.changeConnection(input, signal)
    if (this.startError) throw this.startError
    const target = { ...local.server, token: local.token }
    if (input.op === 'changes') return this.watch(target, input.cursor, signal)
    // The DSH session ID only crosses the local owner route. A host sees opaque per-device links.
    if (input.op === 'session.bind' || input.op === 'session.unbind') {
      const bind = input.op === 'session.bind'
      const sessionId = bind ? word(input.sessionId, '会话编号', 200) : null
      check(!this.busy, '请稍后再试', 409)
      this.busy = true
      try {
        const { id, linkId } = await send(
          target,
          { op: input.op, id: word(input.id, '任务编号') },
          signal,
          this.agent,
        )
        check(typeof id === 'string' && /^[a-f0-9-]{36}$/.test(id), '无效的任务编号')
        const sessions = { ...local.sessions }
        if (bind) sessions[id] = { linkId, sessionId }
        else delete sessions[id]
        this.save({ ...local, sessions })
        return { id, linked: bind }
      } finally {
        this.busy = false
      }
    }
    const { sessionId: unused, ...payload } = input
    const result = await send(target, payload, signal, this.agent)
    if (input.op === 'get' && result.kind === 'issue') {
      const entry = local.sessions?.[result.id]
      result.bindings = result.bindings.map(({ memberId, localLink }) => {
        const localDevice = Boolean(localLink) && memberId === local.memberId
        return {
          memberId,
          local: localDevice,
          sessionId: localDevice && entry?.linkId === localLink ? entry.sessionId : undefined,
        }
      })
    }
    if (input.op === 'invite') return encodeInvite(local.server, result, !!input.personal)
    return result
  }
  async close() {
    this.disconnect()
    if (this.hub) {
      await this.hub.close()
      this.hub = null
    }
  }
}

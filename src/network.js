import { gzip, gunzip } from 'node:zlib'
import { promisify } from 'node:util'
import { Agent, createServer, request } from 'node:https'
import { X509Certificate } from 'node:crypto'
import { checkServerIdentity } from 'node:tls'
import { join } from 'node:path'
import { once } from 'node:events'
import { extractionQueue } from './extraction.js'
import { Store } from './store.js'
import {
  Failure,
  check,
  digest,
  directory,
  endpoint,
  errorBody,
  failure,
  isLAN,
  readSettings,
  saveSettings,
  word,
} from './common.js'

const compress = promisify(gzip)
const decompress = promisify(gunzip)
const servername = 'teamspace.lan'
const maxRequest = 12 * 1024 * 1024
const maxResponse = 24 * 1024 * 1024
const invalid = () => new Failure(400, 'invalid_invite', '邀请格式不完整，请复制整段配对码')
async function identity(dir) {
  const file = join(dir, 'tls.json')
  const existing = readSettings(file)
  if (existing) return existing
  const { default: selfsigned } = await import('selfsigned')
  // Electron's TLS implementation requires a CA trust anchor. Only this host key persists.
  const base = {
    keyType: 'ec',
    curve: 'P-256',
    algorithm: 'sha256',
    notBeforeDate: new Date(Date.now() - 300000),
    notAfterDate: new Date(Date.now() + 5 * 365 * 86400000),
  }
  const root = await selfsigned.generate([{ name: 'commonName', value: 'Teamspace local issuer' }], {
    ...base,
    extensions: [
      { name: 'basicConstraints', cA: true, critical: true, pathLenConstraint: 0 },
      { name: 'keyUsage', keyCertSign: true, cRLSign: true, critical: true },
    ],
  })
  const pems = await selfsigned.generate([{ name: 'commonName', value: servername }], {
    ...base,
    ca: { cert: root.cert, key: root.private },
    extensions: [
      { name: 'basicConstraints', cA: false, critical: true },
      { name: 'keyUsage', digitalSignature: true, critical: true },
      { name: 'extKeyUsage', serverAuth: true },
      { name: 'subjectAltName', altNames: [{ type: 2, value: servername }] },
    ],
  })
  const pair = { cert: pems.cert, key: pems.private, issuer: root.cert }
  saveSettings(file, pair)
  return pair
}

// Invites carry a dedicated trust anchor plus a pin for one exact host certificate. No trust store changes.
export function encodeInvite(hostInfo, { ticket, expires, id }, personal = false) {
  const { host, port, ca, pin } = hostInfo
  const der = new X509Certificate(ca).raw.toString('base64url')
  return { id, expires, invite: ['YTS1', host, port, der, pin, ticket, personal ? 'D' : 'M'].join('~') }
}
export function readInvite(code) {
  try {
    if (typeof code !== 'string' || code.length > 4096) throw invalid()
    const [v, host, p, encoded, pin, ticket, kind, ...extra] = code.trim().split('~')
    if (
      v !== 'YTS1' ||
      extra.length ||
      !/^[DM]$/.test(kind) ||
      !/^\d+$/.test(p) ||
      !/^[\w-]{43}$/.test(ticket) ||
      !/^[\w-]+$/.test(encoded)
    )
      throw invalid()
    const cert = new X509Certificate(Buffer.from(encoded, 'base64url'))
    if (!cert.ca || !cert.verify(cert.publicKey) || !/^[0-9a-f]{64}$/.test(pin)) throw invalid()
    return { ...endpoint(host, Number(p)), ca: cert.toString(), pin, ticket, personal: kind === 'D' }
  } catch {
    throw invalid()
  }
}
async function bodyOf(stream, max, compressed = false) {
  let size = 0
  const parts = []
  for await (const part of stream) {
    size += part.length
    check(size <= max, '数据过大，请分批处理', 413, 'too_large')
    parts.push(part)
  }
  try {
    const bytes = Buffer.concat(parts)
    const decoded = compressed ? await decompress(bytes, { maxOutputLength: max }) : bytes
    return JSON.parse(decoded.toString('utf8'))
  } catch {
    throw new Failure(400, 'json', '数据格式不正确')
  }
}

function answer(res, status, body, encoded = false) {
  res.writeHead(status, {
    ...(encoded ? { 'content-encoding': 'gzip' } : {}),
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  res.end(encoded ? body : JSON.stringify(body))
}

export async function startHub({ dir, host = '127.0.0.1', port = 47821, team, container = false, hostDeviceId }) {
  endpoint(host, port, true)
  directory(dir)
  const pair = await identity(dir)
  const store = new Store(join(dir, 'team.sqlite'), team)
  store.hostDeviceId = hostDeviceId
  const queue = extractionQueue(store)
  const attempts = new Map()
  const server = createServer(
    { ...pair, minVersion: 'TLSv1.3', requestTimeout: 15000, headersTimeout: 8000, handshakeTimeout: 8000 },
    async (req, res) => {
      try {
        const ip = req.socket.remoteAddress?.replace(/^::ffff:/, '')
        check(isLAN(ip), '仅允许内网连接', 403, 'lan')
        check(req.method === 'POST' && req.url === '/v1/teamspace', '找不到该服务', 404)
        check(
          !req.headers.origin && req.headers['content-type'] === 'application/json',
          '请通过 DSH 配对连接',
          403,
        )
        const token = req.headers.authorization?.match(/^Bearer ([\w-]{43})$/)?.[1]
        if (token) store.authenticate(token)
        if (!token) {
          // Charge failed attempts only. A whole team may enroll behind one router.
          // Recheck after the asynchronous body read to serialize simultaneous failures.
          const budget = () => {
            const now = Date.now()
            const prior = attempts.get(ip)
            if (!prior || now - prior.start >= 60000) return { start: now, count: 0 }
            check(prior.count < 25, '尝试次数过多，请稍后再试', 429, 'rate')
            return prior
          }
          budget()
          try {
            const input = await bodyOf(req, 4096)
            budget()
            if (input?.op !== 'join') throw new Failure(401, 'unauthorized', '请先配对设备')
            answer(res, 200, store.dispatch(null, input))
          } catch (error) {
            const current = budget()
            current.count++
            if (attempts.size >= 1024)
              for (const [key, value] of attempts) if (Date.now() - value.start >= 60000) attempts.delete(key)
            attempts.set(ip, current)
            throw error
          }
          return
        }
        const data = await bodyOf(req, maxRequest)
        if (data?.op === 'changes') {
          const result = await store.changes.wait(store.authenticate(token), data.cursor, res)
          if (res.destroyed || !server.listening) return
          store.authenticate(token)
          answer(res, 200, result)
          return
        }
        const result = store.dispatch(token, data)
        // Only negotiated list responses are compressed. Older clients still
        // receive plain JSON. Never put pairing credentials in compressed data.
        if (
          (data.op === 'overview' || data.op === 'search') &&
          result.items.length >= 100 &&
          req.headers['accept-encoding'] === 'gzip'
        ) {
          const revision = store.changes.accessRevision
          const packed = await compress(JSON.stringify(result), { level: 1 })
          if (res.destroyed || !server.listening) return
          // While zlib was running, a library may have changed hands or
          // become private. Discard the stale bytes and authorize a fresh
          // synchronous snapshot. The caller requested only an idempotent read.
          if (revision !== store.changes.accessRevision) answer(res, 200, store.dispatch(token, data))
          else {
            store.authenticate(token)
            answer(res, 200, packed, true)
          }
        } else answer(res, 200, result)
        if (data.op === 'doc.save' && data.source) queue.run()
      } catch (e) {
        const { status, body } = errorBody(e)
        if (!res.destroyed) answer(res, status, body)
      }
    },
  )
  server.setTimeout(20000, (socket) => socket.destroy())
  server.keepAliveTimeout = 15000
  server.maxConnections = 320
  try {
    server.listen(port, container ? '0.0.0.0' : host)
    await once(server, 'listening')
    queue.run()
    const info = {
      host,
      port: server.address().port,
      ca: pair.issuer,
      pin: digest(new X509Certificate(pair.cert).raw),
    }
    return {
      info,
      store,
      bootstrap: () => encodeInvite(info, store.bootstrap()),
      async close() {
        const stopped = new Promise((resolve) => server.close(resolve))
        server.closeAllConnections()
        await stopped
        await queue.stop()
        store.close()
      },
    }
  } catch (e) {
    await queue.stop()
    store.close()
    server.close()
    throw failure(e)
  }
}

const safeReads = new Set([
  'overview',
  'ping',
  'unread',
  'changes',
  'search',
  'get',
  'inbox',
  'knowledge.search',
  'knowledge.context',
  'knowledge.graph',
  'file.read',
  'file.info',
])

function verifyPeer(pin) {
  return (name, peer) => {
    if (!peer.raw || digest(peer.raw) !== pin) return new Failure(502, 'identity', '主机证书与邀请不匹配')
    return checkServerIdentity(name, peer)
  }
}

// Node isolates requests with per-request identity callbacks. Bind verification
// to one immutable endpoint for the lifetime of this device's connection pool.
export class PairedAgent extends Agent {
  #server
  constructor({ host, port, ca, pin }) {
    super({
      keepAlive: true,
      maxSockets: 6,
      maxFreeSockets: 2,
      maxCachedSessions: 0,
      timeout: 13000,
      checkServerIdentity: verifyPeer(pin),
    })
    this.#server = { host, port, ca, pin }
  }
  matches({ host, port, ca, pin }) {
    const s = this.#server
    return !!s && s.host === host && s.port === port && s.ca === ca && s.pin === pin
  }
  destroy() {
    this.#server = null
    super.destroy()
  }
}

export async function send(target, data, signal, agent = false) {
  signal?.throwIfAborted()
  const { host, port, ca, pin, token } = target
  endpoint(host, port)
  const bytes = Buffer.from(JSON.stringify(data))
  check(bytes.length <= maxRequest, '数据过大，请分批处理', 413)
  check(ca && pin && /^[0-9a-f]{64}$/.test(pin), '缺少主机验证信息', 502, 'identity')
  check(
    agent === false || (agent instanceof PairedAgent && agent.matches(target)),
    '主机连接已更改，请重新连接',
    502,
    'identity',
  )
  const headers = { 'Content-Type': 'application/json', 'Content-Length': bytes.length }
  // A pooled socket could have been closed by the host during a restart.
  // Wait for the server before handing a mutation body to the socket. Only
  // an *unsent* mutation can move to a new connection, never a submitted one.
  const readOnly = safeReads.has(data?.op)
  const expect = agent && !readOnly
  if (expect) headers.Expect = '100-continue'
  if (data?.op === 'overview' || data?.op === 'search') headers['Accept-Encoding'] = 'gzip'
  if (token) headers.Authorization = 'Bearer ' + token
  try {
    return await new Promise((resolve, reject) => {
      const req = request(
        {
          host,
          port,
          servername,
          path: '/v1/teamspace',
          method: 'POST',
          agent,
          ca,
          rejectUnauthorized: true,
          minVersion: 'TLSv1.3',
          ...(agent ? {} : { checkServerIdentity: verifyPeer(pin) }),
          signal: AbortSignal.any([AbortSignal.timeout(12000), ...(signal ? [signal] : [])]),
          headers,
        },
        (res) => {
          bodyOf(res, maxResponse, res.headers['content-encoding'] === 'gzip')
            .then((result) => {
              if (res.statusCode !== 200)
                reject(new Failure(res.statusCode, result?.code || 'server', word(result?.error, '错误', 256)))
              else resolve(result)
            })
            .catch(reject)
        },
      )
      let submitted = false
      const submit = () => {
        submitted = true
        req.end(bytes)
      }
      req.on('error', (error) => {
        if (
          agent &&
          agent.matches(target) &&
          req.reusedSocket &&
          ['ECONNRESET', 'EPIPE'].includes(error.code) &&
          (readOnly || !submitted) &&
          !signal?.aborted
        )
          resolve(send(target, data, signal))
        else reject(error)
      })
      if (expect) {
        req.once('continue', submit)
        req.flushHeaders()
      } else submit()
    })
  } catch (e) {
    signal?.throwIfAborted()
    throw failure(e)
  }
}

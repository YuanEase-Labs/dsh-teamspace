import { createServer, request } from 'node:https'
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
async function bodyOf(stream, max) {
  let size = 0
  const parts = []
  for await (const part of stream) {
    size += part.length
    check(size <= max, '数据过大，请分批处理', 413, 'too_large')
    parts.push(part)
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString('utf8'))
  } catch {
    throw new Failure(400, 'json', '数据格式不正确')
  }
}

function answer(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  res.end(JSON.stringify(body))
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
          const slot = Math.floor(Date.now() / 60_000)
          const last = attempts.get(ip)
          const count = last?.slot === slot ? last.count + 1 : 1
          if (attempts.size > 1024)
            for (const [key, value] of attempts) if (value.slot !== slot) attempts.delete(key)
          attempts.set(ip, { slot, count })
          check(count <= 25, '尝试次数过多，请稍后再试', 429, 'rate')
        }
        const data = await bodyOf(req, token ? maxRequest : 4096)
        if (!token && data?.op !== 'join') throw new Failure(401, 'unauthorized', '请先配对设备')
        answer(res, 200, store.dispatch(token, data))
        if (data.op === 'doc.save' && data.source) queue.run()
      } catch (e) {
        const { status, body } = errorBody(e)
        if (!res.destroyed) answer(res, status, body)
      }
    },
  )
  server.setTimeout(20000, (socket) => socket.destroy())
  server.maxConnections = 100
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

export async function send(target, data, signal) {
  signal?.throwIfAborted()
  const { host, port, ca, pin, token } = target
  endpoint(host, port)
  const bytes = Buffer.from(JSON.stringify(data))
  check(bytes.length <= maxRequest, '数据过大，请分批处理', 413)
  check(ca && pin && /^[0-9a-f]{64}$/.test(pin), '缺少主机验证信息', 502, 'identity')
  const headers = { 'Content-Type': 'application/json', 'Content-Length': bytes.length }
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
          agent: false,
          ca,
          rejectUnauthorized: true,
          minVersion: 'TLSv1.3',
          checkServerIdentity(name, peer) {
            if (!peer.raw || digest(peer.raw) !== pin) return new Failure(502, 'identity', '主机证书与邀请不匹配')
            return checkServerIdentity(name, peer)
          },
          signal: AbortSignal.any([AbortSignal.timeout(12000), ...(signal ? [signal] : [])]),
          headers,
        },
        (res) => {
          bodyOf(res, maxResponse)
            .then((result) => {
              if (res.statusCode !== 200)
                reject(new Failure(res.statusCode, result?.code || 'server', word(result?.error, '错误', 256)))
              else resolve(result)
            })
            .catch(reject)
        },
      )
      req.on('error', reject)
      req.end(bytes)
    })
  } catch (e) {
    signal?.throwIfAborted()
    throw failure(e)
  }
}

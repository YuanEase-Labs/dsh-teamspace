import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { isIPv4 } from 'node:net'
import { networkInterfaces } from 'node:os'
import { mkdirSync, readFileSync, writeFileSync, renameSync, chmodSync, unlinkSync } from 'node:fs'
import { dirname } from 'node:path'

export class Failure extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}
export function check(ok, message, status = 400, code = 'invalid') {
  if (!ok) throw new Failure(status, code, message)
}
export function requireAccess(allowed) {
  check(allowed, '你没有执行此操作的权限', 403, 'forbidden')
}
export function present(row) {
  check(row, '内容不存在，或你已无权访问', 404, 'not_found')
  return row
}
export function word(value, label, limit = 140, allowEmpty = false) {
  check(
    typeof value === 'string' && value.length <= limit && !value.includes('\0') && (allowEmpty || value.trim()),
    label + '需填写' + (allowEmpty ? '不超过 ' : ' 1–') + limit + ' 个字符',
  )
  return value.trim()
}
export function textBody(value = '', limit = 500000) {
  check(
    typeof value === 'string' && value.length <= limit && !value.includes('\0'),
    '文本格式不正确或超出 ' + limit + ' 字符',
  )
  return value
}
export function choice(value, choices) {
  check(choices.includes(value), '请选择有效的选项')
  return value
}
export function handle(value) {
  const name = word(value, '成员名', 32).normalize('NFKC')
  check(/^[\p{L}\p{N}_-]{1,32}$/u.test(name), '成员名仅支持汉字、字母、数字、下划线和短横线')
  return name
}
export const uid = () => randomUUID()
export const secret = () => randomBytes(32).toString('base64url')
export const digest = (s) => createHash('sha256').update(s).digest('hex')
export const now = () => Date.now()
export function isLAN(host) {
  return (
    typeof host === 'string' &&
    isIPv4(host) &&
    /^(?:10\.|172\.(?:1[6-9]|2\d|3[01])\.|192\.168\.|127\.0\.0\.1$)/.test(host)
  )
}
export const addresses = () => [
  ...new Set([
    '127.0.0.1',
    ...Object.values(networkInterfaces())
      .flat()
      .filter((n) => n && n.family === 'IPv4' && !n.internal && isLAN(n.address))
      .map((n) => n.address),
  ]),
]
export function endpoint(host, port, ephemeral = false) {
  check(isLAN(host), '请使用内网 IPv4 地址')
  check(
    Number.isInteger(port) && ((ephemeral && port === 0) || (port >= 1024 && port <= 65535)),
    '端口应在 1024–65535 之间',
  )
  return { host, port }
}
export function directory(dir) {
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  return dir
}
export function readSettings(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (e) {
    if (e.code === 'ENOENT') return null
    throw new Failure(500, 'settings', '无法读取本机配置，请检查数据目录和文件权限')
  }
}
export function saveSettings(path, value) {
  directory(dirname(path))
  const temp = path + '.' + uid()
  writeFileSync(temp, JSON.stringify(value), { mode: 0o600, flag: 'wx' })
  try {
    if (process.platform !== 'win32') chmodSync(temp, 0o600)
    renameSync(temp, path)
  } catch (e) {
    try {
      unlinkSync(temp)
    } catch {}
    throw e
  }
}
export function failure(e, platform = process.platform) {
  if (e instanceof Failure) return e
  if (
    platform === 'darwin' &&
    ['EHOSTUNREACH', 'ENETUNREACH', 'EACCES', 'EPERM'].includes(e.code) &&
    e.syscall === 'connect'
  ) {
    return new Failure(
      503,
      'unreachable',
      '请检查主机地址，并在「系统设置 → 隐私与安全性 → 本地网络」允许 DeepSeek Harness 后重试',
    )
  }
  if (e.code === 'EADDRINUSE') return new Failure(409, 'port_in_use', '端口已占用，请选择其他端口')
  if (
    [
      'ERR_TLS_CERT_ALTNAME_INVALID',
      'CERT_HAS_EXPIRED',
      'CERT_NOT_YET_VALID',
      'CERT_SIGNATURE_FAILURE',
      'UNABLE_TO_GET_ISSUER_CERT_LOCALLY',
      'DEPTH_ZERO_SELF_SIGNED_CERT',
      'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
      'SELF_SIGNED_CERT_IN_CHAIN',
    ].includes(e.code)
  ) {
    return new Failure(502, 'identity', '无法验证主机证书，请核对邀请和系统时间')
  }
  if (
    /^(ECONN|EHOST|ENET|ETIMEDOUT|EADDRNOTAVAIL|ERR_SSL|ERR_TLS)/.test(e.code) ||
    e.name === 'TimeoutError' ||
    e.name === 'AbortError'
  ) {
    return new Failure(503, 'unreachable', '连接中断，请检查主机是否在线、地址和端口是否正确')
  }
  return new Failure(500, 'internal', '操作失败，请检查主机的数据目录、可用空间和网络')
}
export function errorBody(e) {
  const { status, code, message } = failure(e)
  return { status, body: { error: message, code } }
}

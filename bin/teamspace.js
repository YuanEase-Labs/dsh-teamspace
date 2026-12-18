#!/usr/bin/env node
import { parseArgs } from 'node:util'
import { join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { existsSync, mkdirSync, copyFileSync, writeFileSync, unlinkSync, chmodSync, renameSync } from 'node:fs'
import { DatabaseSync, backup } from 'node:sqlite'
import { startHub } from '../src/network.js'
import { check, directory, failure, uid } from '../src/common.js'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    data: { type: 'string' },
    host: { type: 'string' },
    port: { type: 'string' },
    team: { type: 'string' },
    container: { type: 'boolean' },
    out: { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  },
})
const command = positionals[0]
const dir = resolve(values.data || join(homedir(), '.dsh-teamspace-server'))

async function serve() {
  const host = values.host ?? '127.0.0.1'
  const port = Number(values.port ?? 47821)
  const container = !!values.container
  check(!container || host !== '127.0.0.1', '容器部署需要指定宿主机内网地址')
  directory(dir)
  const hub = await startHub({ dir, host, port, container, team: values.team ?? '团队空间' })
  // Never put the administrator's invitation into systemd, Docker or CI logs.
  const ticket = join(dir, 'first-pairing.txt')
  let timer
  if (!hub.store.one('SELECT id FROM members')) {
    const initial = hub.bootstrap()
    const temp = ticket + '.' + uid()
    try {
      writeFileSync(temp, initial.invite + '\n', { flag: 'wx', mode: 0o600 })
      renameSync(temp, ticket)
    } catch (e) {
      await hub.close()
      throw e
    }
    console.log(
      'First administrator: open first-pairing.txt in the private data directory. Valid for ten minutes. Restart if it expires.',
    )
    timer = setInterval(() => {
      if (Date.now() < initial.expires && !hub.store.one('SELECT id FROM members')) return
      clearInterval(timer)
      if (existsSync(ticket)) unlinkSync(ticket)
    }, 1000)
  }
  let stopping = false
  const stop = async () => {
    if (stopping) return
    stopping = true
    clearInterval(timer)
    if (timer && existsSync(ticket)) unlinkSync(ticket)
    await hub.close()
  }
  process.once('SIGTERM', stop)
  process.once('SIGINT', stop)
  console.log('Teamspace · ' + host + ':' + hub.info.port + ' · TLS 1.3')
}

async function snapshot() {
  check(values.out, '请指定备份目录 --out')
  const out = resolve(values.out)
  const source = join(dir, 'team.sqlite')
  check(existsSync(source) && existsSync(join(dir, 'tls.json')), '未找到主机数据，请检查 --data')
  check(!existsSync(out), '备份目录已存在，请选择一个新目录')
  mkdirSync(out, { mode: 0o700 })
  const db = new DatabaseSync(source, { readOnly: true, allowExtension: false })
  const dest = join(out, 'team.sqlite')
  try {
    await backup(db, dest)
  } finally {
    db.close()
  }
  const snap = new DatabaseSync(dest, { allowExtension: false })
  try {
    snap.exec('DELETE FROM invites; PRAGMA wal_checkpoint(TRUNCATE)')
    check(snap.prepare('PRAGMA integrity_check').get().integrity_check === 'ok', '备份校验失败')
  } finally {
    snap.close()
  }
  const key = join(out, 'tls.json')
  copyFileSync(join(dir, 'tls.json'), key)
  if (process.platform !== 'win32') {
    chmodSync(dest, 0o600)
    chmodSync(key, 0o600)
  }
  console.log('Backup verified. Keep the database and TLS identity together in private storage.')
}

try {
  if (!command || values.help)
    console.log(
      [
        'dsh-teamspace serve [--host LAN_IP] [--port 47821] [--team NAME] [--data DIRECTORY]',
        'dsh-teamspace backup --data DIRECTORY --out NEW_DIRECTORY',
        'The default listener is loopback only. Use --container only with a private Docker port binding.',
      ].join('\n'),
    )
  else if (command === 'serve') await serve()
  else if (command === 'backup') await snapshot()
  else check(false, '未知命令，请运行 --help')
} catch (e) {
  console.error(failure(e).message)
  process.exitCode = 1
}

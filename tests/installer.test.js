import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { digest } from '../src/common.js'
import { fixture } from './helpers.js'

test('Double-click installer checks the digest, preserves the original profile and passes a durable path to the desktop CLI', (t) => {
  const { dir } = fixture(t)
  const win = process.platform === 'win32'
  const home = join(dir, '测试 资料')
  const root = join(home, '.dsh')
  const profile = join(root, 'profiles', 'desktop')
  const kits = join(dir, 'Install Files')
  mkdirSync(kits)
  mkdirSync(home)
  const cli = join(home, win ? 'dsh.cmd' : 'dsh')
  const log = join(home, 'invoked')
  const installer = win ? 'Install-Windows.cmd' : 'install.sh'
  const binary = 'dsh-teamspace-1.0.0.tgz'
  const file = join(kits, binary)
  const bytes = Buffer.from('test package')
  const original = '{"private":true,"dependencies":{"other-plugin":"1.0.0"}}'
  const manifest = join(profile, 'package.json')
  const checked = digest(bytes)
  const script = readFileSync(join('scripts', 'install', installer), 'utf8')
    .replaceAll('__SHA256__', checked)
    .replaceAll('__TARBALL__', binary)
  writeFileSync(join(kits, installer), win ? script.replace(/\r?\n/g, '\r\n') : script)
  writeFileSync(
    cli,
    win
      ? '@echo off\r\n> "%YE_TEST_LOG%" echo %1 %2 %3 %4 %5\r\nif not exist "%~6" exit /b 1\r\nexit /b 0\r\n'
      : '#!/bin/sh\nprintf "%s %s %s %s %s\\n" "$1" "$2" "$3" "$4" "$5" > "$YE_TEST_LOG"\n[ -f "$6" ]\n',
    { mode: 0o755 },
  )
  const run = () =>
    spawnSync(win ? process.env.ComSpec : '/bin/sh', win ? ['/d', '/c', installer] : [installer], {
      cwd: kits,
      timeout: 20000,
      encoding: 'utf8',
      env: {
        ...process.env,
        HOME: home,
        USERPROFILE: home,
        DSH_HOME: root,
        DSH_DESKTOP_CLI: cli,
        YE_TEST_LOG: log,
        CI: '1',
      },
    })
  writeFileSync(file, bytes)
  assert.notEqual(run().status, 0)
  assert.ok(!existsSync(log), 'must not initialize the Desktop profile')
  mkdirSync(profile, { recursive: true })
  writeFileSync(manifest, original)
  writeFileSync(file, 'modified')
  assert.notEqual(run().status, 0)
  assert.ok(!existsSync(log), 'must not pass altered bytes to DSH')
  writeFileSync(file, bytes)
  const outcome = run()
  assert.equal(outcome.status, 0, String(outcome.error ?? outcome.stderr) + outcome.stdout)
  assert.equal(readFileSync(log, 'utf8').trim(), 'plugin --profile desktop add --offline')
  assert.equal(readFileSync(manifest, 'utf8'), original)
  const cache = join(root, 'yuanease-teamspace', 'packages')
  assert.deepEqual(readdirSync(cache), [checked + '-' + binary])
  assert.deepEqual(readFileSync(join(cache, checked + '-' + binary)), bytes)
})

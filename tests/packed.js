import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { pdf, office } from './documents.js'
import { until } from './dsh-host.js'
import { digest } from '../src/common.js'

const path = resolve(process.argv[2] || 'dist')
const tmp = mkdtempSync(join(tmpdir(), 'teamspace-release-'))
const expected = JSON.parse(readFileSync('package.json', 'utf8'))
try {
  const files = readFileSync(join(path, 'SHA256SUMS'), 'utf8').trim().split('\n')
  for (const line of files) {
    const [hash, file] = line.split('  ')
    assert.match(file, /^[\w.-]+\.(zip|tgz)$/)
    assert.equal(digest(readFileSync(join(path, file))), hash)
  }
  execFileSync('unzip', ['-q', join(path, 'YuanEase-Teamspace.zip'), '-d', tmp])
  const kit = join(tmp, 'YuanEase-Teamspace')
  const pkg = expected.name + '-' + expected.version + '.tgz'
  assert.deepEqual(readFileSync(join(path, pkg)), readFileSync(join(kit, pkg)))
  execFileSync('tar', ['xzf', join(path, pkg), '-C', tmp])
  const root = join(tmp, 'package')
  const metadata = JSON.parse(readFileSync(join(root, 'package.json')))
  assert.equal(metadata.version, expected.version)
  assert.match(readFileSync(join(root, metadata.icon), 'utf8'), /<svg\b/)
  for (const [language, title] of [
    ['zh', '团队空间'],
    ['en', 'YuanEase Teamspace'],
  ]) {
    const { meta } = JSON.parse(readFileSync(join(root, 'locale', language + '.json')))
    assert.equal(meta.title, title)
    assert.ok(meta.description)
    assert.ok(readFileSync(join(root, meta.detail), 'utf8').includes('YuanEase-Labs/dsh-teamspace'))
  }
  for (const field of ['dependencies', 'devDependencies', 'scripts']) assert.ok(!(field in metadata))
  assert.ok(readFileSync(join(root, 'THIRD_PARTY_NOTICES.txt'), 'utf8').includes('selfsigned '))
  const { Device } = await import(pathToFileURL(join(root, 'src/device.js')))
  const host = await new Device(join(tmp, 'host')).open()
  const guest = await new Device(join(tmp, 'guest')).open()
  try {
    await host.request({ op: 'create', team: '测试空间', name: '甲', port: 0 })
    await guest.request({ op: 'join', name: '乙', invite: (await host.request({ op: 'invite' })).invite })
    assert.equal((await guest.request({ op: 'overview' })).members.length, 2)
    const libraryId = (await host.request({ op: 'overview' })).libraries[0].id
    for (const [name, data, query] of [
      ['复核.pdf', pdf(), 'pressure'],
      ['记录.docx', office({ 'word/document.xml': '<document><p><t>检验合格</t></p></document>' }), '检验合格'],
    ]) {
      const { id } = await host.request({ op: 'doc.save', libraryId, title: name, source: { name, data } })
      const item = await until(
        () => guest.request({ op: 'get', id }),
        (i) => i.extraction !== 'pending',
        'packed extraction',
      )
      assert.equal(item.extraction, 'ready', name)
      assert.equal((await guest.request({ op: 'knowledge.context', query })).sources[0].id, id)
    }
  } finally {
    await guest.close()
    await host.close()
  }
  console.log('PASS · checksums, offline package, TLS generation and two members without node_modules')
  if (process.env.DSH_DESKTOP_CLI) {
    const home = join(tmp, '安装 测试')
    const profile = join(home, '.dsh', 'profiles', 'desktop')
    mkdirSync(profile, { recursive: true })
    const manifest = join(profile, 'package.json')
    const base = ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app']
    writeFileSync(
      manifest,
      JSON.stringify({
        name: 'dsh-profile-desktop',
        private: true,
        dependencies: {},
        dsh: { profile: { bundles: base } },
      }),
    )
    const env = {
      PATH: process.env.PATH,
      DSH_DESKTOP_CLI: process.env.DSH_DESKTOP_CLI,
      HOME: home,
      DSH_HOME: join(home, '.dsh'),
      CI: '1',
      DSH_TELEMETRY_DISABLED: '1',
    }
    const file = join(kit, process.platform === 'darwin' ? 'Install-macOS.command' : 'Install-Linux.sh')
    for (let round = 0; round < 2; round++) {
      execFileSync(file, [], { env, cwd: kit, stdio: 'pipe' })
      const installed = JSON.parse(readFileSync(manifest, 'utf8'))
      assert.deepEqual(installed.dsh.profile.bundles, [...base, expected.name])
      assert.ok(installed.dependencies[expected.name].startsWith('file:'))
    }
    console.log('PASS · repeatable offline Desktop installation and preservation of default bundles')
  }
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 3 })
}

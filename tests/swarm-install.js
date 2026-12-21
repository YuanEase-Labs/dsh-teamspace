// macOS Desktop CLI, isolated initialized profiles. Keeps the profiles for the paired-team run.
// node tests/swarm-install.js --out <fresh directory> [--previous <extracted kit>] [--count 100] [--jobs 4]
import assert from 'node:assert/strict'
import { execFile, execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs, promisify } from 'node:util'
import { digest } from '../src/common.js'

const exec = promisify(execFile)
const base = ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app']
const plugin = 'dsh-teamspace'
const installer = 'Install-macOS.command'
const hash = (file) => digest(readFileSync(file))
const read = (file) => JSON.parse(readFileSync(file, 'utf8'))
const elapsed = (start) => Math.round((performance.now() - start) * 10) / 10

// Run this in Desktop's own Electron-as-Node runtime. The plugin must load without source dependencies.
async function probe() {
  const dir = process.env.DSH_HOME
  const root = join(dir, 'profiles', 'desktop', 'node_modules', plugin)
  const { Device } = await import(pathToFileURL(join(root, 'src/device.js')))
  const entry = await import(pathToFileURL(join(root, 'src/plugin.js')))
  assert.equal(typeof entry.apply, 'function')
  const device = await new Device(join(dir, 'yuanease-teamspace')).open()
  try {
    const status = await device.request({ op: 'status' })
    assert.equal(status.connected, false)
    assert.equal(status.hosting, false)
    assert(!status.problem)
    await assert.rejects(device.request({ op: 'overview' }), (e) => e.code === 'setup' && e.status === 409)
    console.log(JSON.stringify({ runtime: process.version, initialized: true, paired: false }))
  } finally {
    await device.close()
  }
}

function packageInfo(dir) {
  const names = readdirSync(dir).filter((s) => /^dsh-teamspace-[\w.+-]+\.tgz$/.test(s))
  assert.equal(names.length, 1, 'Expected one Teamspace tgz alongside the installer')
  const tarball = join(dir, names[0])
  const metadata = JSON.parse(execFileSync('tar', ['xOzf', tarball, 'package/package.json'], { encoding: 'utf8' }))
  assert.equal(metadata.name, plugin)
  assert.equal(names[0], plugin + '-' + metadata.version + '.tgz')
  return { file: names[0], version: metadata.version, sha256: hash(tarball) }
}

async function run() {
  const { values } = parseArgs({
    options: {
      out: { type: 'string' },
      dist: { type: 'string', default: 'dist' },
      previous: { type: 'string' },
      count: { type: 'string', default: '100' },
      jobs: { type: 'string', default: '4' },
      app: { type: 'string', default: '/Applications/DeepSeek Harness.app' },
    },
  })
  assert.equal(process.platform, 'darwin', 'This test targets the macOS Desktop installation')
  assert(values.out, 'Provide --out with a fresh destination for isolated profiles')
  const out = resolve(values.out),
    dist = resolve(values.dist),
    count = Number(values.count),
    jobs = Number(values.jobs)
  assert(Number.isInteger(count) && count > 0 && count <= 100)
  assert(Number.isInteger(jobs) && jobs > 0 && jobs <= 4)
  const app = resolve(values.app, 'Contents')
  const runtime = join(app, 'Resources/runtime')
  const cli = join(runtime, 'cli/bin/dsh')
  assert(existsSync(cli), 'Missing DeepSeek Harness Desktop CLI')
  const desktop = execFileSync(
    '/usr/libexec/PlistBuddy',
    ['-c', 'Print CFBundleShortVersionString', join(app, 'Info.plist')],
    { encoding: 'utf8' },
  ).trim()
  const startedAt = new Date().toISOString()
  const start = performance.now()
  mkdirSync(out, { mode: 0o700 })
  const archive = 'YuanEase-Teamspace.zip'
  const zip = join(dist, archive)
  const zipSha256 = hash(zip)
  const sums = readFileSync(join(dist, 'SHA256SUMS'), 'utf8').trim().split(/\r?\n/)
  assert(sums.includes(zipSha256 + '  ' + archive), 'Release ZIP does not match SHA256SUMS')
  execFileSync('unzip', ['-q', zip, '-d', out])
  const kit = join(out, 'YuanEase-Teamspace')
  const current = packageInfo(kit)
  assert(sums.includes(current.sha256 + '  ' + current.file), 'Inner package does not match SHA256SUMS')
  const old = values.previous && resolve(values.previous)
  const previous = old && packageInfo(old)
  if (previous) assert.notEqual(previous.sha256, current.sha256, 'Choose a different build for upgrades')
  const reference = join(out, 'package')
  execFileSync('tar', ['xzf', join(kit, current.file), '-C', out])
  const assets = readdirSync(reference, { recursive: true, withFileTypes: true })
    .filter((file) => file.isFile())
    .map((file) => relative(reference, join(file.parentPath, file.name)))
    .map((file) => [file, hash(join(reference, file))])
  const spaced = join(out, '安装文件 Teamspace')
  cpSync(kit, spaced, { recursive: true })
  const corrupted = join(out, 'damaged')
  mkdirSync(corrupted)
  cpSync(join(kit, installer), join(corrupted, installer))
  const bytes = readFileSync(join(kit, current.file))
  bytes[bytes.length - 1] ^= 1
  writeFileSync(join(corrupted, current.file), bytes)
  mkdirSync(join(out, 'homes'))
  const results = []
  async function install(index) {
    const id = 'team-' + String(index).padStart(3, '0')
    const home = join(out, 'homes', id)
    const dsh = join(home, '.dsh')
    const profile = join(dsh, 'profiles', 'desktop')
    const manifest = join(profile, 'package.json')
    const root = join(profile, 'node_modules', plugin)
    const source = index % 2 === 1 ? spaced : kit
    const scenario = ['clean', old ? 'upgrade' : 'clean', 'repeat', 'bad-checksum', 'missing-profile'][index % 5]
    const row = { id, scenario, unicodePath: source === spaced, profile: relative(out, profile), steps: [] }
    const t = performance.now()
    const env = {
      PATH: process.env.PATH,
      HOME: home,
      DSH_HOME: dsh,
      DSH_DESKTOP_CLI: cli,
      DSH_DESKTOP_NODE_EXECUTABLE: join(app, 'MacOS', 'DeepSeek Harness'),
      TMPDIR: join(home, 'tmp'),
      DSH_TELEMETRY_DISABLED: '1',
      CI: '1',
      npm_config_offline: 'true',
    }
    const options = { env, timeout: 90000, maxBuffer: 256 * 1024 }
    const invoke = async (kind, dir, reject) => {
      const begun = performance.now()
      try {
        await exec(join(dir, installer), [], { ...options, cwd: dir })
      } catch (e) {
        if (!reject || e.code !== 1 || !e.stderr.includes(reject)) throw e
        row.steps.push({ kind, expectedRejection: reject, exit: e.code, ms: elapsed(begun) })
        return
      }
      assert(!reject, 'Expected rejection: ' + reject)
      row.steps.push({ kind, exit: 0, ms: elapsed(begun) })
    }
    const verify = (info) => {
      const installed = read(manifest)
      assert.deepEqual(installed.dsh.profile.bundles, [...base, plugin])
      const cache = join(dsh, 'yuanease-teamspace', 'packages', info.sha256 + '-' + info.file)
      assert.equal(installed.dependencies[plugin], 'file:' + cache)
      assert.equal(hash(cache), info.sha256)
      assert(!relative(realpathSync(home), realpathSync(root)).startsWith('..'), 'Plugin outside isolated profile')
      assert.equal(read(join(root, 'package.json')).version, info.version)
    }
    try {
      mkdirSync(env.TMPDIR, { recursive: true, mode: 0o700 })
      if (scenario === 'missing-profile') {
        await invoke('before-first-start', source, '请先启动一次')
        assert(!existsSync(manifest))
      }
      mkdirSync(profile, { recursive: true })
      writeFileSync(
        manifest,
        JSON.stringify({
          name: 'dsh-profile-desktop',
          private: true,
          dependencies: {},
          dsh: { profile: { bundles: base } },
        }),
      )
      if (scenario === 'upgrade') {
        await invoke('prior', old)
        verify(previous)
        row.fromVersion = previous.version
      }
      if (scenario === 'bad-checksum') {
        const original = hash(manifest)
        await invoke('damaged-archive', corrupted, '校验失败')
        assert.equal(hash(manifest), original)
        assert(!existsSync(root))
      }
      await invoke('install', source)
      verify(current)
      if (scenario === 'repeat') {
        await invoke('reinstall', source)
        verify(current)
      }
      for (const [file, sha] of assets) assert.equal(hash(join(root, file)), sha, file)
      const response = await exec(join(runtime, 'bin/node'), [import.meta.filename, 'probe'], {
        ...options,
        cwd: home,
      })
      const status = JSON.parse(response.stdout)
      assert.equal(status.initialized, true)
      assert(!existsSync(join(dsh, 'yuanease-teamspace', 'device.json')))
      Object.assign(row, {
        success: true,
        version: current.version,
        filesChecked: assets.length,
        bundles: read(manifest).dsh.profile.bundles,
        ...status,
      })
    } catch (error) {
      row.success = false
      row.reason = (error.stderr || error.message)
        .split('\n')
        .filter(Boolean)
        .slice(-3)
        .join(' ')
        .replaceAll(out, '<out>')
        .slice(0, 300)
    }
    row.ms = elapsed(t)
    results.push(row)
    if (!row.success || results.length % 10 === 0)
      console.log(id, row.success ? 'PASS' : row.reason, results.length + '/' + count)
  }
  let index = 0
  await Promise.all(
    Array.from({ length: jobs }, async () => {
      while (index < count) await install(++index)
    }),
  )
  results.sort((a, b) => a.id.localeCompare(b.id))
  const success = results.filter((r) => r.success).length
  const times = results
    .flatMap((r) => r.steps.filter((s) => s.kind === 'install').map((s) => s.ms))
    .sort((a, b) => a - b)
  const summary = {
    count,
    success,
    failed: count - success,
    jobs,
    startedAt,
    endedAt: new Date().toISOString(),
    elapsedMs: elapsed(start),
    installMs: {
      samples: times.length,
      p50: times[Math.ceil(times.length * 0.5) - 1],
      p99: times[Math.ceil(times.length * 0.99) - 1],
      max: times.at(-1),
    },
    desktop,
    platform: process.platform,
    arch: process.arch,
    zipSha256,
    current,
    previous,
  }
  writeFileSync(join(out, 'install.json'), JSON.stringify({ ...summary, results }, null, 2) + '\n')
  console.log(JSON.stringify(summary))
  if (success !== count) process.exitCode = 1
}

if (process.argv[2] === 'probe') await probe()
else await run()

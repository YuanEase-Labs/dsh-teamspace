import { build } from 'esbuild'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'

const read = (path) => readFileSync(path, 'utf8')
const sha = (path) => createHash('sha256').update(readFileSync(path)).digest('hex')
const pkg = JSON.parse(read('package.json'))
const dist = resolve('dist')
mkdirSync(dist, { recursive: true })
mkdirSync('.tmp', { recursive: true })
const work = mkdtempSync(resolve('.tmp/release-'))
const stage = join(work, 'plugin')
const kit = 'YuanEase-Teamspace'
const installers = join(work, kit)
const tarball = pkg.name + '-' + pkg.version + '.tgz'
const archive = kit + '.zip'

async function plugin() {
  // Only an explicit set of source files enters the package. No install-time scripts or registry dependencies.
  for (const folder of ['src', 'lib', 'bin', 'locale', 'docs']) mkdirSync(join(stage, folder), { recursive: true })
  for (const file of [
    'bin/teamspace.js',
    'icon.svg',
    'locale/en.json',
    'locale/zh.json',
    'docs/DETAIL.md',
    'docs/DETAIL.zh.md',
    'lib/client.js',
    'cordis.patch.yml',
    'LICENSE',
    'NOTICE',
    ...readdirSync('src')
      .filter((name) => name.endsWith('.js'))
      .map((name) => 'src/' + name),
  ]) {
    copyFileSync(file, join(stage, file))
  }
  for (const file of ['README.md', 'README.en.md', 'SECURITY.md'])
    if (existsSync(file)) copyFileSync(file, join(stage, file))
  const { scripts, dependencies, devDependencies, ...manifest } = pkg
  writeFileSync(join(stage, 'package.json'), JSON.stringify(manifest, null, 2) + '\n')
  const { metafile } = await build({
    entryPoints: [createRequire(import.meta.url).resolve('selfsigned')],
    outfile: join(stage, 'src/certificates.cjs'),
    platform: 'node',
    format: 'cjs',
    bundle: true,
    minify: true,
    target: 'node22',
    metafile: true,
    legalComments: 'inline',
  })
  const parser = await build({
    entryPoints: ['src/extract.js'],
    outfile: join(stage, 'src/extract.js'),
    platform: 'node',
    format: 'esm',
    banner: {
      js: "import {createRequire as requireFromURL} from 'node:module'; const require=requireFromURL(import.meta.url);",
    },
    bundle: true,
    minify: true,
    target: 'node22',
    metafile: true,
    legalComments: 'inline',
    external: ['@napi-rs/canvas', 'pdfjs-dist'],
  })
  const rootNames = new Set(
    [...Object.keys(metafile.inputs), ...Object.keys(parser.metafile.inputs)]
      .filter((p) => p !== 'src/extract.js')
      .map((path) => {
        const match = path.match(/^node_modules\/(?:.*\/node_modules\/)?(?:@[^/]+\/)?[^/]+/)
        assert.ok(
          match && !path.slice(match[0].length).includes('/node_modules/'),
          'Review new dependency ' + path,
        )
        return match[0]
      }),
  )
  const notices = []
  for (const root of [...rootNames].sort()) {
    const { name, version, license } = JSON.parse(read(join(root, 'package.json')))
    const files = readdirSync(root)
      .filter((f) => /^(licen[cs]e|notice|copyright)/i.test(f))
      .sort()
    if (name === 'saxes' && version === '6.0.0' && !files.length) {
      // The v6.0.0 npm archive omits the repository's LICENSE.
      notices.push(
        'saxes 6.0.0 · https://github.com/lddubeau/saxes/blob/v6.0.0/LICENSE\n' +
          read('scripts/saxes-LICENSE.txt'),
      )
      continue
    }
    if (name === 'unpdf')
      notices.push(
        'PDF.js · Mozilla and contributors · https://github.com/mozilla/pdf.js · Apache-2.0 (see LICENSE)',
      )
    assert.ok(files.length, 'Review the license for ' + name)
    notices.push(
      name + ' ' + version + ' (' + license + ')\n' + files.map((f) => read(join(root, f)).trim()).join('\n'),
    )
  }
  writeFileSync(join(stage, 'THIRD_PARTY_NOTICES.txt'), notices.join('\n\n--------\n\n') + '\n')
  const net = join(stage, 'src/network.js')
  const source = read(net)
  assert.ok(source.includes("import('selfsigned')"))
  writeFileSync(net, source.replace("import('selfsigned')", "import('./certificates.cjs')"))
  const [result] = JSON.parse(
    execFileSync('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', dist], {
      cwd: stage,
      encoding: 'utf8',
    }),
  )
  assert.equal(result.filename, tarball)
  for (const file of result.files)
    assert.match(
      file.path,
      /^(?:package\.json|icon\.svg|locale\/(?:en|zh)\.json|docs\/DETAIL(?:\.zh)?\.md|cordis\.patch\.yml|README(?:\.en)?\.md|LICENSE|SECURITY\.md|NOTICE|THIRD_PARTY_NOTICES\.txt|lib\/client\.js|src\/[\w-]+\.c?js|bin\/teamspace\.js)$/,
    )
  assert.ok(result.files.some((f) => f.path === 'src/certificates.cjs'))
}
function makeInstallers() {
  mkdirSync(installers)
  const hash = sha(join(dist, tarball))
  for (const [name, template] of [
    ['Install-macOS.command', 'install.sh'],
    ['Install-Linux.sh', 'install.sh'],
    ['Install-Windows.cmd', 'Install-Windows.cmd'],
    ['START-HERE.txt', 'START-HERE.txt'],
  ]) {
    const text = read('scripts/install/' + template)
      .replaceAll('__TARBALL__', tarball)
      .replaceAll('__SHA256__', hash)
      .replaceAll('__VERSION__', pkg.version)
    const windows = /\.(cmd|txt)$/.test(name)
    writeFileSync(join(installers, name), windows ? text.replace(/\r?\n/g, '\r\n') : text.replaceAll('\r', ''))
  }
  copyFileSync(join(dist, tarball), join(installers, tarball))
  for (const f of ['LICENSE', 'NOTICE']) copyFileSync(f, join(installers, f))
  const paths = readdirSync(installers)
    .sort()
    .map((name) => join(kit, name))
  for (const path of paths) {
    const file = join(work, path)
    chmodSync(file, /\.(command|sh)$/.test(path) ? 0o755 : 0o644)
    utimesSync(file, 1577836800, 1577836800)
  }
  execFileSync('zip', ['-qX', archive, ...paths], { cwd: work, env: { ...process.env, TZ: 'UTC' } })
  copyFileSync(join(work, archive), join(dist, archive))
  const checksums = [archive, tarball].map((f) => sha(join(dist, f)) + '  ' + f + '\n').join('')
  writeFileSync(join(dist, 'SHA256SUMS'), checksums)
  console.log(checksums.trim())
}
try {
  await plugin()
  makeInstallers()
} finally {
  rmSync(work, { recursive: true, force: true })
}

// The signed Desktop application, its own CLI and the actual release installer.
// Start from a fresh home. Never use a developer's model configuration or data.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { _electron as electron } from 'playwright'
import { Device } from '../src/device.js'
import { freePort, until } from './dsh-host.js'

const win = process.platform === 'win32'
const kit = resolve(process.env.DSH_DESKTOP_KIT || '.tmp/desktop-test/YuanEase-Teamspace')
const executablePath =
  process.env.DSH_DESKTOP_EXE || '/Applications/DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness'
const home = mkdtempSync(join(tmpdir(), 'teamspace-native-'))
const dsh = join(home, '.dsh')
const profile = join(dsh, 'profiles', 'desktop')
const env = {
  ...Object.fromEntries(
    Object.entries(process.env).filter(([name]) =>
      /^(path|temp|tmp|tmpdir|systemroot|windir|comspec|pathext|localappdata|appdata|programfiles|programdata|lang|dsh_desktop_cli)$/i.test(
        name,
      ),
    ),
  ),
  DSH_HOME: dsh,
  HOME: home,
  USERPROFILE: home,
  DSH_TELEMETRY_DISABLED: '1',
  DSH_TEAMSPACE_HOME: join(dsh, 'teamspace'),
  CI: '1',
}
let desktop, peer
let stage = 'install'
try {
  mkdirSync(profile, { recursive: true })
  mkdirSync(join(home, 'Documents'))
  const manifest = join(profile, 'package.json')
  const bundles = ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app']
  writeFileSync(
    manifest,
    JSON.stringify({
      name: 'dsh-profile-desktop',
      private: true,
      dependencies: {},
      dsh: { profile: { bundles } },
    }),
  )
  execFileSync(
    win ? process.env.ComSpec : join(kit, 'Install-macOS.command'),
    win ? ['/d', '/c', 'Install-Windows.cmd'] : [],
    { cwd: kit, env, timeout: 120000, stdio: 'pipe' },
  )
  assert.deepEqual(JSON.parse(readFileSync(manifest)).dsh.profile.bundles, [...bundles, 'dsh-teamspace'])
  stage = 'launch'
  desktop = await electron.launch({
    executablePath,
    args: ['--user-data-dir=' + join(home, 'appdata')],
    cwd: home,
    env,
    timeout: 45000,
  })
  const findPage = async (predicate, what) =>
    until(
      async () => {
        for (const page of desktop.windows())
          if (
            !page.isClosed() &&
            (await predicate(page)
              .isVisible()
              .catch(() => false))
          )
            return page
      },
      Boolean,
      what,
      45000,
    )
  console.log('Desktop launched')
  stage = 'welcome'
  const key = (page) => page.getByRole('button', { name: /API Key/i }).first()
  const welcome = await findPage(key, 'Desktop welcome')
  await key(welcome).click({ timeout: 10000 })
  await welcome
    .getByRole('button', { name: /稍后配置|Set up later/i })
    .first()
    .click({ timeout: 10000 })
  console.log('Desktop welcome completed')
  stage = 'sidebar'
  const space = (p) => p.getByText('团队空间', { exact: true }).first()
  const page = await findPage(space, 'Teamspace sidebar')
  page.setDefaultTimeout(14000)
  await page
    .getByRole('button', { name: /^(继续|Continue)$/i })
    .first()
    .click({ timeout: 3500 })
    .catch(() => {})
  await space(page).click()
  const button = (name) => page.getByRole('button', { name, exact: true })
  const field = (name) => page.getByLabel(name, { exact: true })
  const text = (name) => page.getByText(name, { exact: true }).first()
  await page.getByRole('heading', { name: '创建团队空间' }).waitFor()
  console.log('PASS - the packaged desktop application shows Teamspace in its sidebar')
  stage = 'host'
  await field('空间名称').fill('生产工程组')
  await field('成员名').fill('苏工')
  await field('主机地址').selectOption('127.0.0.1')
  await field('端口').fill(String(await freePort()))
  await button('创建空间').click()
  await field('当前资料库').waitFor()
  stage = 'document'
  await button('新建文档').click()
  await field('标题').fill('首件检验')
  await field('正文').fill('三次复测均合格。')
  await button('保存文档').click()
  await text('三次复测均合格。').waitFor()
  console.log('PASS - a native Desktop user creates a TLS host and edits a shared document')
  stage = 'pairing'
  await button('成员与连接').click()
  await button('邀请新成员').click()
  const invite = await field('一次性配对码').inputValue()
  await page.getByRole('dialog').getByRole('button', { name: '关闭' }).click()
  peer = await new Device(join(home, 'peer')).open()
  await peer.request({ op: 'join', invite, name: '王工' })
  const { items } = await peer.request({ op: 'search', query: '首件检验' })
  assert.equal(items.length, 1)
  const doc = await peer.request({ op: 'get', id: items[0].id })
  assert.equal(doc.body, '三次复测均合格。')
  stage = 'mention'
  await peer.request({ op: 'comment', id: doc.id, body: '@苏工 请归档复测结果。' })
  await text('@苏工 请归档复测结果。').waitFor({ timeout: 22000 })
  await button('创新工坊').click()
  await button('项目管理').click()
  assert.equal(await button('项目管理').getAttribute('aria-current'), 'page')
  console.log('PASS - a second device pairs, reads the same document and mentions the native user')
} catch (error) {
  console.error(
    'Desktop check failed at',
    stage,
    String(error.message)
      .split('\n')[0]
      .replace(/YTS1~\S+/g, '[redacted]')
      .slice(0, 180),
  )
  process.exitCode = 1
} finally {
  await peer?.close()
  await desktop?.close()
  rmSync(home, { force: true, recursive: true, maxRetries: 4 })
}

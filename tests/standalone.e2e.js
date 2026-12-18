import { chromium } from 'playwright'
import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, rmSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { testHost, until, freePort } from './dsh-host.js'
import assert from 'node:assert/strict'

// Use the packaged server and three real DSH installations, each with its own profile.
const archive = process.env.DSH_SPEC
assert.ok(archive?.endsWith('.tgz'), 'Point DSH_SPEC at the packaged tarball')
const address = process.env.TEAMSPACE_TEST_HOST || '127.0.0.1'
const root = mkdtempSync(join(tmpdir(), 'teamspace-validation-'))
const port = await freePort(address)
const path = join(root, 'hub')
const startup = join(path, 'first-pairing.txt')
const executable = join(root, 'package/bin/teamspace.js')
const cleanup = []
const browser = await chromium.launch()
let host
const serve = async () => {
  host = spawn(
    process.execPath,
    [executable, 'serve', '--host', address, '--port', String(port), '--team', '内网研发组', '--data', path],
    { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] },
  )
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(Error('hub not ready')), 12000)
    host.stdout.on('data', (s) => {
      if (s.toString().includes('TLS 1.3')) {
        clearTimeout(t)
        resolve(true)
      }
    })
    host.once('error', (e) => {
      clearTimeout(t)
      reject(e)
    })
    host.once('exit', () => {
      clearTimeout(t)
      reject(Error('early hub exit'))
    })
  })
}
const stop = async () => {
  if (host && host.exitCode === null && !host.signalCode) {
    const done = once(host, 'exit')
    host.kill('SIGTERM')
    await done
  }
}
const show = async (c, code, name, device) => {
  await c.page.getByRole('tab', { name: '配对已有空间' }).click()
  await c.field('配对码').fill(code)
  if (name) await c.field('成员名').fill(name)
  else await c.field('成员名').waitFor({ state: 'hidden' })
  await c.field('设备名').fill(device)
  await c.button(name ? '加入空间' : '配对我的设备').click()
  await c.field('当前资料库').waitFor()
  return (await c.api('overview')).me
}
try {
  execFileSync('tar', ['xzf', archive, '-C', root])
  await serve()
  const a = await testHost(browser, cleanup, 'primary')
  const admin = await show(a, readFileSync(startup, 'utf8').trim(), '林工', '开发电脑')
  assert.equal(admin.role, 'owner')
  await until(
    async () => existsSync(startup),
    (v) => !v,
    'first invite cleanup',
  )
  console.log('PASS · standalone package starts, DSH claims owner, bootstrap disappears')
  await a.button('新建资料库').click()
  await a.field('资料库名称').fill('未发布图纸')
  await a.button('创建资料库').click()
  await a.button('新建文档').click()
  await a.field('标题').fill('公差复测')
  await a.field('正文').fill('内圈间隙复测合格。')
  await a.button('保存文档').click()
  await a.text('内圈间隙复测合格。').waitFor()
  const b = await testHost(browser, cleanup, 'second-device')
  await a.button('成员与连接').click()
  await a.button('配对我的其他设备').click()
  const me = await show(b, await a.field('一次性配对码').inputValue(), null, '工位电脑')
  assert.equal(me.id, admin.id)
  assert.notEqual(me.deviceId, admin.deviceId)
  await b.field('当前资料库').selectOption({ label: '未发布图纸' })
  await b.text('公差复测').click()
  await b.text('内圈间隙复测合格。').waitFor()
  console.log('PASS · separate DSH instance pairs with the existing owner, sees the same personal library')
  const c = await testHost(browser, cleanup, 'coworker')
  await a.button('邀请新成员').click()
  await a.text('新成员配对码').waitFor()
  const guest = await show(c, await a.field('一次性配对码').inputValue(), '周工', '质检电脑')
  assert.notEqual(guest.id, me.id)
  assert.equal((await c.api('search', { query: '公差复测' })).items.length, 0)
  assert.equal(await c.field('当前资料库').locator('option').count(), 1)
  await a.page.getByRole('dialog').getByRole('button', { name: '关闭' }).click()
  await a.button('管理资料库权限').click()
  await a.field('周工 的权限').selectOption('comment')
  await a.button('保存权限').click()
  await c.field('当前资料库').selectOption({ label: '未发布图纸' }, { timeout: 17000 })
  await c.text('公差复测').click()
  await c.field('添加评论').fill('@林工 请确认图纸。')
  await c.button('发送评论').click()
  await b.text('@林工 请确认图纸。').waitFor({ timeout: 16000 })
  console.log(
    'PASS · separate member sees no private file until granted comment access, mention visible on the second device',
  )
  await stop()
  await b.button('连接设置').waitFor({ timeout: 18000 })
  await serve()
  assert.ok(!existsSync(startup))
  await b.button('连接设置').waitFor({ state: 'hidden', timeout: 17000 })
  await b.text('内圈间隙复测合格。').waitFor()
  assert.equal((await b.api('overview')).me.id, admin.id)
  console.log('PASS · standalone service restart, no new pairing or loss of identity and documents')
  await a.button('成员与连接').click()
  await a.page.getByRole('tab', { name: '设备', exact: true }).click()
  await a.page
    .locator('.ye-line')
    .filter({ hasText: '工位电脑' })
    .getByRole('button', { name: '撤销设备' })
    .click()
  await a.button('撤销').click()
  await b.page.getByRole('heading', { name: '连接团队空间' }).waitFor({ timeout: 18000 })
  assert.equal(await b.text('内圈间隙复测合格。').count(), 0)
  assert.equal((await a.api('overview')).me.id, admin.id)
  assert.equal((await c.api('overview')).me.id, guest.id)
  console.log('PASS · device revocation removes the open private file. Owner and coworker remain connected')
} catch (e) {
  console.error(
    'FAIL',
    e.message.split('\n')[0].replace(/YTS1~\S+/g, '[redacted]'),
    e.stack
      .split('\n')
      .filter((s) => s.includes('standalone.e2e.js'))
      .at(-1),
  )
  process.exitCode = 1
} finally {
  for (const close of cleanup.reverse()) await close()
  await stop()
  await browser.close()
  rmSync(root, { recursive: true, force: true, maxRetries: 3 })
}

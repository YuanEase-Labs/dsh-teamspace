import { testHost } from './dsh-host.js'
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'

const browser = await chromium.launch()
const cleanup = []
let page
const captured = async (name) => page.screenshot({ path: '.tmp/screens/' + name + '.png', animations: 'disabled' })
try {
  mkdirSync('.tmp/screens', { recursive: true })
  const client = await testHost(browser, cleanup, 'plugins', { install: false })
  page = client.page
  await client.text('插件').click()
  if (process.env.TEAMSPACE_INSTALL_URL) {
    await client.button('添加插件').click()
    await client.field('包名或地址').fill(process.env.TEAMSPACE_INSTALL_URL)
    await client.button('安装').click()
  } else {
    await page.getByLabel('启用 自定义插件索引', { exact: true }).click({ timeout: 20000 })
    await client.text('发现').click({ timeout: 25000 })
    await client.button('添加索引源').click()
    await client
      .field('源地址')
      .fill(process.env.TEAMSPACE_INDEX || 'https://github.com/YuanEase-Labs/dsh-teamspace')
    if (process.env.TEAMSPACE_REF) await client.field('Git 引用').fill(process.env.TEAMSPACE_REF)
    await client.button('添加').click()
    await client.text('团队空间').waitFor({ timeout: 65000 })
    await page.keyboard.press('Escape')
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
    await captured('market')
    await page.getByRole('button', { name: '安装 团队空间' }).first().click()
    await page.getByRole('dialog').getByRole('button', { name: '安装', exact: true }).click()
  }
  await client.button('立即启用').or(client.button('重试')).first().waitFor({ timeout: 120000 })
  assert.ok(await client.button('立即启用').isVisible(), 'Expected the native enable action')
  await captured('plugin-ready')
  await client.button('立即启用').click()
  await page
    .locator('.ye-space')
    .waitFor({ timeout: 3000 })
    .catch(() => {})
  if (!(await page.locator('.ye-space').isVisible())) await client.open()
  await page.getByRole('heading', { name: '创建团队空间' }).waitFor({ timeout: 20000 })
  assert.equal((await client.api('status')).connected, false)
  console.log(
    'PASS · DSH plugin manager installs and enables Teamspace from ' +
      (process.env.TEAMSPACE_INSTALL_URL ? 'an Add plugin URL' : 'the YuanEase Labs index'),
  )
} catch (error) {
  if (page) {
    await captured('install-failed').catch(() => {})
    const text = await page
      .locator('body')
      .innerText()
      .catch(() => '')
    console.log(text.replace(/https?:\/\/\S+/g, '[url]').slice(-680))
  }
  throw error
} finally {
  for (const stop of cleanup.reverse()) await stop()
  await browser.close()
}

import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { wordFixture } from './office-fixture.js'
import { chromium } from 'playwright'
import { testHost, until, freePort } from './dsh-host.js'
const browser = await chromium.launch()
const cleanup = [],
  clients = []
try {
  const a = await testHost(browser, cleanup, 'admin')
  clients.push(a)
  mkdirSync('.tmp/screens', { recursive: true })
  const shot = (client, name) =>
    client.page.screenshot({ path: '.tmp/screens/' + name + '.png', animations: 'disabled' })
  await a.page.getByRole('heading', { name: '创建团队空间' }).waitFor()
  await a.field('主机地址').selectOption('127.0.0.1')
  await shot(a, 'welcome')
  a.page.on('pageerror', (e) => console.error('DSH page error', e.message.slice(0, 120)))
  a.page.on('response', async (r) => {
    if (r.url().endsWith('/api/teamspace') && r.status() >= 400)
      console.log('Teamspace failure', r.status(), (await r.json()).error)
  })
  await a.field('空间名称').fill('研发协作组')
  await a.field('成员名').fill('李工')
  const ip = process.env.TEAMSPACE_TEST_HOST || '127.0.0.1'
  await a.field('主机地址').selectOption(ip)
  await a.field('端口').fill(String(await freePort(ip)))
  await a.button('创建空间').click()
  await a
    .field('当前资料库')
    .waitFor()
    .catch(async (e) => {
      await shot(a, 'failed')
      console.log(a.errors)
      throw e
    })
  assert.equal(await a.field('当前资料库').locator('option:checked').textContent(), '团队共享')
  await shot(a, 'library')
  const b = await testHost(browser, cleanup, 'member')
  clients.push(b)
  await a.button('成员与连接').click()
  await a.button('配对我的其他设备').click()
  await a.text('仅限本人使用').waitFor()
  const personal = await a.field('一次性配对码').inputValue()
  assert.ok(personal.endsWith('~D'))
  const release = Promise.withResolvers()
  const inviteRequest = (request) =>
    request.url().endsWith('/api/teamspace') && request.postDataJSON()?.op === 'invite'
  const slowInvite = async (route) => {
    if (inviteRequest(route.request())) await release.promise
    await route.continue().catch(() => {})
  }
  await a.page.route('**/api/teamspace', slowInvite)
  try {
    await Promise.all([a.page.waitForRequest(inviteRequest, { timeout: 10000 }), a.button('邀请新成员').click()])
    assert.equal(
      await a.field('一次性配对码').count(),
      0,
      'A personal code must disappear while a teammate invitation is being prepared',
    )
    assert.equal(await a.button('复制配对码').count(), 0)
  } finally {
    release.resolve()
    await a.page.unroute('**/api/teamspace', slowInvite)
  }
  await a.text('新成员配对码').waitFor()
  const invite = await a.field('一次性配对码').inputValue()
  assert.ok(invite.endsWith('~M') && invite !== personal)
  console.log('PASS · changing invitation type immediately hides the previous personal code')
  await b.page.getByRole('tab', { name: '配对已有空间' }).click()
  await b.field('配对码').fill(invite)
  await b.field('成员名').fill('周工')
  await b.button('加入空间').click()
  await b.field('当前资料库').waitFor()
  assert.equal((await b.api('overview')).team, '研发协作组')
  assert.equal((await a.api('overview')).members.length, 2)
  await a.page.getByRole('dialog').getByRole('button', { name: '关闭' }).click()
  console.log('PASS · DSH authentication, host, second DSH instance, encrypted invitation')
  await a.button('新建文档').click()
  await a.field('标题').fill('夹具校准记录')
  await a.field('正文').fill('## 首轮试验\n\n当前换型时间为 14 分钟，目标为 8 分钟。')
  await a.button('保存文档').click()
  await a.page.getByRole('heading', { name: '夹具校准记录' }).waitFor()
  await a.button('资料库').click()
  await a.button('知识检索').click()
  await a.field('检索问题或关键词').fill('换型时间')
  await a.page.getByRole('button', { name: /夹具校准记录.*首轮试验/ }).click()
  await a.page.getByRole('heading', { name: '夹具校准记录' }).waitFor()
  await a.field('添加评论').fill('@周工 请复测第二组。')
  await a.button('发送评论').click()
  await a.text('@周工 请复测第二组。').waitFor()
  await b.button('收件箱').click()
  await b.text('@周工 请复测第二组。').click({ timeout: 16000 })
  await b.button('编辑文档').click()
  await b.field('正文').fill('## 复测结果\n\n二组换型时间为 9 分钟。')
  await b.button('保存文档').click()
  await a.text('二组换型时间为 9 分钟。').waitFor({ timeout: 16000 })
  await shot(a, 'document')
  console.log('PASS · create, mention, inbox, second member edit and first member live refresh')
  const dialog = (c) => c.page.getByRole('dialog').last()
  const heading = (c, name) => c.page.getByRole('heading', { name, exact: true })
  await a.button('编辑文档').click()
  await b.button('编辑文档').click()
  const localDraft = '三组换型时间为 8 分 40 秒。'
  const partnerDraft = '二组换型时间为 9 分钟，已复核。'
  await a.field('正文').fill(localDraft)
  await b.field('正文').fill(partnerDraft)
  await b.button('保存文档').click()
  await dialog(b).waitFor({ state: 'hidden' })
  await a.button('保存文档').click()
  await a.button('对比最新版').click()
  await dialog(a).getByText(partnerDraft, { exact: false }).waitFor()
  assert.equal(await a.field('正文').inputValue(), localDraft)
  assert.equal(await dialog(a).getByText('保存中…').count(), 0)
  await shot(a, 'compare-document')
  await a.button('保留我的草稿继续编辑').click()
  await a.field('正文').fill(partnerDraft + '\n\n' + localDraft)
  await a.field('正文').press('Control+Enter')
  await dialog(a).waitFor({ state: 'hidden' })
  await b.text(localDraft).waitFor({ timeout: 16000 })
  await b.text(partnerDraft).waitFor()
  console.log('PASS · concurrent document edits show both drafts and a deliberate merge reaches both readers')
  await a.button('基于文档提方案').click()
  await a.field('标题').fill('快换定位销')
  await a.field('待解决的问题').fill('人工找正耗时长，换型时间仍超出目标。')
  await a.field('改进假设').fill('使用双定位销后，无需重复校正。')
  await a.field('验证方法').fill('同一工位各做十次换型，比较中位数。')
  await a.field('验收标准').fill('换型中位数低于 8 分钟，首件合格。')
  await a.field('验证结果').fill('中位数为 7 分 20 秒，首件全部合格。')
  await dialog(a).getByLabel('状态', { exact: true }).selectOption('validated')
  await a.field('影响力').selectOption('5')
  await a.field('可行性').selectOption('4')
  await a.button('保存方案').click()
  await heading(a, '快换定位销').waitFor()
  await a.text('引用文档').waitFor()
  assert.equal(await a.button('创新工坊').getAttribute('aria-current'), 'page')
  await shot(a, 'experiment')
  await a.button('转为项目任务').click()
  await dialog(a).getByRole('button', { name: '新建项目' }).click()
  await a.field('标题').fill('装配线换型改善')
  await a.field('项目代号').fill('QC')
  await a.button('保存项目').click()
  await a.field('负责人').selectOption({ label: '周工' })
  await a.field('优先级').selectOption('high')
  await a.button('创建关联任务').click()
  await a.text('来源方案').waitFor()
  await a.button('知识图谱').click()
  await dialog(a).getByText('夹具校准记录', { exact: true }).waitFor()
  await shot(a, 'graph')
  await dialog(a).getByRole('button', { name: '关闭' }).click()
  const issue = await a.api('get', { id: 'QC-1' })
  assert.ok(issue.details.ideaId)
  await a.button('返回').click()
  await a.text('QC-1').waitFor()
  const admin = (await a.api('overview')).me.id
  const teammate = issue.details.assignee
  for (const [title, status, assignee, priority] of [
    ['评估其他工位改造成本', 'backlog', null, 'low'],
    ['更新换型作业指导书', 'todo', admin, 'medium'],
    ['确认新夹具定位公差', 'in_progress', admin, 'high'],
    ['等待供应商确认交期', 'blocked', teammate, 'urgent'],
    ['记录十次换型时间', 'done', teammate, 'medium'],
    ['首件尺寸复核', 'done', admin, 'medium'],
  ])
    await a.api('issue.save', { projectId: issue.projectId, title, status, assignee, priority })
  await a.text('首件尺寸复核').waitFor({ timeout: 16000 })
  await shot(a, 'board')
  const type = await a.page.locator('.ye-nav nav button').evaluateAll((nodes) =>
    nodes.map((n) => {
      const s = getComputedStyle(n)
      return [s.fontFamily, s.fontSize, s.fontWeight, s.lineHeight, n.getBoundingClientRect().top]
    }),
  )
  console.log('DSH navigation typography', type[0])
  assert.equal(
    new Set(type.map(([family, size, , line, top]) => JSON.stringify([family, size, line, top]))).size,
    1,
  )
  await a.page.emulateMedia({ colorScheme: 'dark' })
  await a.page.setViewportSize({ width: 980, height: 720 })
  await a.page.waitForTimeout(400)
  await shot(a, 'board-narrow')
  assert.ok(await a.page.locator('.ye-space').evaluate((n) => n.scrollWidth <= n.clientWidth + 1))
  await a.page.setViewportSize({ width: 1440, height: 920 })
  await a.page.emulateMedia({ colorScheme: 'light' })
  console.log(
    'PASS · pinned document evidence, experiment validation, create project, convert once and assign QC-1',
  )
  await b.button('收件箱').click()
  await b.text('快换定位销').click({ timeout: 16000 })
  await a.text('快换定位销').click()
  await a.button('编辑任务').click()
  const issueNote = '换型后请补充首件的尺寸记录。'
  const newBody = issue.body + '\n\n' + issueNote
  await a.field('任务描述').fill(newBody)
  await b.field('任务状态').selectOption('in_progress')
  await until(
    () => a.api('get', { id: 'QC-1' }),
    (i) => i.details.status === 'in_progress',
    'issue status change',
  )
  await a.button('保存任务').click()
  await a.button('对比最新版').click()
  const summary = dialog(a).locator('.ye-comparison')
  await summary.waitFor()
  const fields = await summary.innerText()
  assert.match(fields, /状态\s*·\s*进行中/)
  assert.match(fields, /负责人\s*·\s*周工/)
  assert.doesNotMatch(fields, /\[object Object\]|in_progress|assignee|ideaId/)
  await shot(a, 'compare-issue')
  await a.button('保留我的草稿继续编辑').click()
  assert.equal(await a.field('任务描述').inputValue(), newBody)
  assert.equal(await dialog(a).getByLabel('状态', { exact: true }).inputValue(), 'in_progress')
  await a.button('保存任务').click()
  await dialog(a).waitFor({ state: 'hidden' })
  await b.text(issueNote).waitFor({ timeout: 16000 })
  assert.equal((await b.api('get', { id: 'QC-1' })).details.status, 'in_progress')
  await a.button('返回').click()
  console.log('PASS · saving a local task edit preserves a teammate’s concurrent status change')
  b.model.calls.push(
    { name: 'teamspace_read', args: { id: 'QC-1' } },
    { name: 'teamspace_bind', args: { id: 'QC-1' } },
  )
  await b.button('用 DSH 跟进').click()
  const composer = b.page.locator('[contenteditable=true]').first()
  await composer.waitFor()
  await until(
    () => composer.innerText(),
    (s) => s.includes('teamspace_bind'),
    'DSH prompt',
  )
  await composer.press('Enter')
  await until(
    async () => b.model.results.length,
    (n) => n >= 1,
    'DSH returned issue',
  )
  await b.button('允许一次').waitFor()
  await b.page.getByText(/将当前会话关联到任务.*QC-1.*快换定位销/).waitFor()
  await shot(b, 'approval')
  await b.button('允许一次').click()
  await b.text('已读取试验记录，可以继续跟进。').waitFor()
  assert.equal(b.model.advertised.size, 14)
  assert.equal(b.model.results.length, 2)
  assert.ok(b.model.results.every((r) => !r.is_error))
  assert.match(JSON.stringify(b.model.results[0].content), /快换定位销/)
  assert.ok((await b.api('get', { id: 'QC-1' })).bindings[0].sessionId)
  assert.equal((await a.api('get', { id: 'QC-1' })).bindings[0].sessionId, undefined)
  console.log('PASS · real DSH tool loop, explicit write approval and local-only chat identity')
  await a.text('快换定位销').click()
  await a.button('催进度').click({ timeout: 16000 })
  assert.equal(await a.button('继续本机会话').count(), 0)
  assert.equal(await a.text('夹具校准跟进').count(), 0)
  await a.button('发送评论').click()
  await b.open()
  await b.button('收件箱').click()
  await b.text('@周工 请更新一下进度，有需要协助的地方吗？').click({ timeout: 16000 })
  await b.button('继续本机会话').waitFor()
  await shot(b, 'issue')
  const original = (await b.api('get', { id: 'QC-1' })).bindings[0].sessionId
  await b.button('解除关联').click()
  await dialog(b).getByRole('button', { name: '解除关联', exact: true }).click()
  await b.button('关联本机会话').click()
  await dialog(b).getByPlaceholder('搜索本机会话').fill('夹具校准跟进')
  await dialog(b).getByText('夹具校准跟进', { exact: true }).click()
  await b.button('继续本机会话').waitFor()
  assert.equal((await b.api('get', { id: 'QC-1' })).bindings[0].sessionId, original)
  console.log('PASS · manual session picker reconnects the original local chat, while the teammate sees no title')
  await b.button('继续本机会话').click()
  await b.text('已读取试验记录，可以继续跟进。').waitFor()
  console.log('PASS · teammate nudge, inbox, resume the same native DSH conversation')
  const proposed = '待确认的工位编号是 07。'
  b.model.calls.push({ name: 'teamspace_comment', args: { id: 'QC-1', body: proposed } })
  await composer.fill('给 QC-1 起草一条评论，发出前让我确认。')
  await composer.press('Enter')
  await b.button('拒绝').waitFor()
  await b.page.getByText(/发布团队评论.*QC-1.*工位编号是 07/).waitFor()
  await b.button('拒绝').click()
  await b.button('拒绝').waitFor({ state: 'hidden' })
  await until(
    async () => b.model.results.length,
    (n) => n >= 3,
    'DSH rejection reaches chat',
  )
  assert.equal(b.model.results[2].is_error, true)
  assert.ok(!(await a.api('get', { id: 'QC-1' })).comments.some((c) => c.body === proposed))
  console.log('PASS · native DSH denial prevents a proposed comment from reaching teammates')
  await b.open()
  await b.button('项目管理').click()
  await b.text('快换定位销').waitFor()
  await b.page.getByRole('tab', { name: '列表' }).click()
  await b.field('QC-1 状态').selectOption('done')
  await until(
    () => a.api('get', { id: 'QC-1' }),
    (i) => i.details.status === 'done',
    'issue status from list',
  )
  await b.page.getByRole('tab', { name: '看板' }).click()
  await b.page.locator('.ye-task').filter({ hasText: 'QC-1' }).dragTo(b.page.locator('.ye-col.ye-in_progress'))
  await until(
    () => a.api('get', { id: 'QC-1' }),
    (i) => i.details.status === 'in_progress',
    'dragging in board',
  )
  await a.button('资料库').click()
  await a.button('新建资料库').click()
  await a.field('资料库名称').fill('工艺评审')
  await a.field('周工 的权限').selectOption('comment')
  await a.button('创建资料库').click()
  await dialog(a).waitFor({ state: 'hidden' })
  await a.button('新建文档').click()
  await a.field('标题').fill('内部阈值')
  await a.field('正文').fill('复测阈值 8 分钟')
  await a.button('保存文档').click()
  await heading(a, '内部阈值').waitFor()
  await b.button('资料库').click()
  await b.field('当前资料库').selectOption({ label: '工艺评审' }, { timeout: 16000 })
  await b.text('内部阈值').click()
  await b.field('添加评论').waitFor()
  assert.equal(await b.button('编辑文档').count(), 0)
  await b.button('资料库').click()
  await b.button('知识检索').click()
  await b.field('检索问题或关键词').fill('复测阈值')
  await b.page.getByRole('button', { name: /内部阈值.*复测阈值/ }).waitFor()
  await a.button('管理资料库权限').click()
  await a.field('周工 的权限').selectOption('none')
  await a.button('保存权限').click()
  await b.page.getByRole('button', { name: /内部阈值.*复测阈值/ }).waitFor({ state: 'hidden', timeout: 16000 })
  await b.button('资料库').click()
  assert.equal((await b.api('search', { query: '内部阈值' })).items.length, 0)
  console.log('PASS · board drag, list status, comment-only access and removal of open document after revocation')
  await a.field('当前资料库').selectOption({ label: '团队共享' })
  const fixture = wordFixture(a.home)
  await a.page.locator('.ye-space input[type=file]').setInputFiles(fixture)
  await a.field('协作笔记').fill('请核对试验工位和抽样数据。')
  await a.button('保存文档').click()
  await a.button('预览原件').click()
  const image = dialog(a).locator('.ye-preview img').first()
  await image.waitFor({ timeout: 30000 })
  assert.ok(
    await image.evaluate(async (n) => {
      await n.decode()
      return n.naturalWidth > 200
    }),
  )
  await shot(a, 'original')
  await dialog(a).getByRole('button', { name: '关闭' }).click()
  await b.text('试验报告').click({ timeout: 16000 })
  await b.text('请核对试验工位和抽样数据。').waitFor()
  const download = b.page.waitForEvent('download')
  await b.button('下载原件').click()
  const saved = await download
  assert.equal(saved.suggestedFilename(), fixture.name)
  assert.deepEqual(readFileSync(await saved.path()), fixture.buffer)
  await b.button('资料库').click()
  await b.button('知识检索').click()
  await b.field('检索问题或关键词').fill('双定位销方案')
  await b.page.getByRole('button', { name: /试验报告.*第 3 段/ }).waitFor({ timeout: 15000 })
  await shot(b, 'retrieval')
  const beforeAnswer = b.model.results.length
  b.model.calls.push({
    name: 'teamspace_context',
    args: { query: '双定位销方案', libraryId: (await b.api('overview')).libraries[0].id },
  })
  await b.button('用 DSH 问答').click()
  const ask = b.page.locator('[contenteditable=true]').first()
  await until(
    () => ask.innerText(),
    (s) => s.includes('teamspace_context') && s.includes('双定位销方案'),
    'grounded question draft',
  )
  await ask.press('Enter')
  await until(
    () => b.model.results.length,
    (n) => n > beforeAnswer,
    'retrieval to DSH model',
  )
  const evidence = JSON.stringify(b.model.results.at(-1).content)
  for (const value of ['第 3 段', '试验报告', '首件全部合格', '[1]']) assert.ok(evidence.includes(value))
  assert.ok(!evidence.includes('内部阈值'))
  console.log('PASS · DSH retrieved a cited paragraph from another desktop’s Office file')
  await b.open()
  await b.button('资料库').click()
  await b.text('试验报告').click()
  console.log('PASS · Office source import, DSH preview, notes and byte-identical download on a second client')
  await a.button('管理资料库权限').click()
  await dialog(a).getByText('移交资料库').click()
  await a.field('新所有者').selectOption({ label: '周工' })
  await a.button('移交').click()
  await a.button('确认移交').click()
  await dialog(a).waitFor({ state: 'hidden' })
  assert.equal((await a.api('overview')).libraries[0].access, 'edit')
  await b.button('管理资料库权限').waitFor({ timeout: 16000 })
  console.log('PASS · hand over a library to an existing editor, retain only editing privileges')
  const slow = async (route) => {
    if (route.request().postDataJSON()?.op !== 'overview') return route.continue()
    await new Promise((resolve) => setTimeout(resolve, 7100))
    await route.fulfill({ status: 503, json: { error: '主机暂时离线', code: 'unreachable' } }).catch(() => {})
  }
  await b.page.route('**/api/teamspace', slow)
  // A quiet feed has no periodic overview. A real change must trigger the
  // interrupted read and must still be present when the user retries it.
  const offlineMention = '@周工 请在恢复连接后复核这份报告。'
  await a.api('comment', { id: 'QC-1', body: offlineMention })
  await b.button('连接设置').waitFor({ timeout: 19000 })
  await b.page.unroute('**/api/teamspace', slow)
  await b.button('重试').click()
  await b.button('连接设置').waitFor({ state: 'hidden' })
  await b.button('收件箱').click()
  await b.text(offlineMention).waitFor()
  console.log('PASS · slow main host reports an outage and retry recovers the missed mention')
  assert.deepEqual([...a.errors, ...b.errors], [])
} catch (e) {
  for (const [i, c] of clients.entries()) {
    console.error(
      'DSH error trace',
      c.errors.slice(-2),
      c.model.results.map((r) => [r.is_error, r.is_error ? String(r.content?.[0]?.text).slice(0, 120) : 'ok']),
    )
    await c.page.screenshot({ path: '.tmp/screens/failure-' + i + '.png' }).catch(() => {})
  }
  throw e
} finally {
  for (const close of cleanup.reverse()) await close()
  await browser.close()
}

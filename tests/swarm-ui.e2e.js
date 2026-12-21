import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { freePort, testHost, until } from './dsh-host.js'

// Two real DSH Web installations share a packaged, standalone TLS service with 48 paired Device clients.
// The web clients use normal DSH controls. Background traffic uses the packaged client, never direct SQL.
const archive = process.env.DSH_SPEC
assert.ok(archive?.endsWith('.tgz'), 'Set DSH_SPEC to the release archive')
const rounds = Number(process.env.SWARM_UI_ROUNDS ?? 100)
const mode = process.env.SWARM_UI_MODE || 'collaboration'
assert.ok(['collaboration', 'sessions', 'permissions'].includes(mode))
const permissionMode = mode === 'permissions'
const sessionMode = mode === 'sessions'
const history = Math.max(rounds, Number(process.env.SWARM_UI_HISTORY ?? 120))
assert.ok(Number.isInteger(rounds) && rounds >= 1 && Number.isInteger(history) && history <= 10000)
const dir = resolve(process.env.SWARM_UI_OUT || '.tmp/swarm-ui')
mkdirSync(dir, { recursive: true, mode: 0o700 })
const root = mkdtempSync(join(tmpdir(), 'teamspace-ui-'))
const samples = [],
  errors = [],
  cleanup = [],
  readers = [],
  pairingLimits = [],
  background = []
const report = {
  started: new Date().toISOString(),
  archive: createHash('sha256').update(readFileSync(archive)).digest('hex'),
  node: process.version,
  rounds,
  history,
  mode,
  provider: sessionMode
    ? 'local deterministic Messages fixture, live DSH tools, approval and session storage'
    : 'unused',
  pairedWebClients: 2,
  intervalPerBackgroundClientMs: 6000,
  p99: 'nearest-rank',
  thresholdMs: 500,
  viewport: { width: 1440, height: 920 },
  dsh: execFileSync(process.env.DSH_BIN || 'dsh', ['--version'], { encoding: 'utf8' }).trim(),
  method:
    'DSH Web · Chromium · user input/click/change event to rendered target on the following animation frame. Includes debounce, IPC, network and UI. Cross-profile timestamps use performance.timeOrigin.',
  samples,
  errors,
  pairingLimits,
  background,
}
const save = (name, value) => writeFileSync(join(dir, name + '.json'), JSON.stringify(value, null, 2) + '\n')
const safe = (e) =>
  e.message
    .split('\n')[0]
    .replace(/YTS1~\S+|https?:\/\/\S+|\w{36,}/g, '[redacted]')
    .slice(0, 180)
const pct = (data, p) => data[Math.ceil(p * data.length) - 1]
const summarize = () => {
  const byAction = {}
  for (const { action, ms } of samples) (byAction[action] ??= []).push(ms)
  report.summary = Object.fromEntries(
    Object.entries(byAction).map(([action, rows]) => {
      rows.sort((a, b) => a - b)
      return [
        action,
        {
          count: rows.length,
          p50: pct(rows, 0.5),
          p95: pct(rows, 0.95),
          p99: pct(rows, 0.99),
          max: rows.at(-1),
          over500: rows.filter((x) => x > 500).length,
        },
      ]
    }),
  )
  save('ui', report)
}

function verifyCoverage(samples, mode, rounds) {
  const actions = {
    collaboration: [
      'document.search',
      'document.open',
      'graph.open',
      'document.edit',
      'document.save',
      'document.comment',
      'document.back',
      'knowledge.open',
      'knowledge.search',
      'knowledge.source',
      'inbox.open',
      'inbox.read',
      'workshop.open',
      'project.board',
      'task.search',
      'task.open',
      'task.status',
      'mention.send',
      'mention.receive',
      'library.open',
    ],
    sessions: ['nudge.send', 'nudge.receive', 'nudge.read', 'session.resume'],
    permissions: [
      'permissions.memberSearch',
      'permissions.grant',
      'permissions.read',
      'permissions.revoke',
      'permissions.hidden',
    ],
  }[mode]
  const pairs = {
    'nudge.receive': 'nudge.send',
    'mention.receive': 'mention.send',
    'permissions.read': 'permissions.grant',
    'permissions.hidden': 'permissions.revoke',
  }
  const byRound = new Map(samples.map((sample) => [sample.round + '/' + sample.action, sample]))
  assert.equal(samples.length, byRound.size, 'Duplicate action in one UI round')
  for (let round = 1; round <= rounds; round++) {
    for (const action of actions) {
      const key = round + '/' + action
      const sample = byRound.get(key)
      assert.ok(sample, 'Missing UI sample ' + key)
      if (pairs[action]) {
        const sender = byRound.get(round + '/' + pairs[action])
        assert.equal(sample.startMs, sender.startMs, 'Mismatched cross-profile start for ' + key)
      }
    }
  }
  assert.equal(samples.length, actions.length * rounds, 'Unexpected UI samples')
  return {
    rounds,
    actions: actions.length,
    uniqueSamples: byRound.size,
    pairedStarts: actions.filter((a) => pairs[a]).length * rounds,
  }
}

let browser,
  main,
  other,
  stage = 'startup',
  running = true
async function start() {
  execFileSync('tar', ['xzf', archive, '-C', root])
  const port = await freePort()
  const hub = join(root, 'server')
  const first = join(hub, 'first-pairing.txt')
  const server = spawn(
    process.execPath,
    [
      join(root, 'package/bin/teamspace.js'),
      'serve',
      '--host',
      '127.0.0.1',
      '--port',
      String(port),
      '--team',
      '工艺质量小组',
      '--data',
      hub,
    ],
    { cwd: root, stdio: 'ignore' },
  )
  cleanup.push(async () => {
    if (server.exitCode === null && !server.signalCode) {
      const closed = once(server, 'exit')
      server.kill('SIGTERM')
      await closed
    }
  })
  await until(async () => existsSync(first), Boolean, 'standalone TLS host')
  return readFileSync(first, 'utf8').trim()
}
async function pair(c, code, name) {
  await c.page.getByRole('tab', { name: '配对已有空间' }).click()
  await c.field('配对码').fill(code)
  await c.field('成员名').fill(name)
  await c.field('设备名').fill(name + '的电脑')
  await c.button('加入空间').click()
  await c.field('当前资料库').waitFor()
  return (await c.api('overview')).me
}
const code = (i) => 'ZG-' + (71000 + i)
const name = (i) => '工序检验记录 ' + (1001 + i)
const issue = (i) => '复核夹具 ' + (1001 + i)
const prefix = (i) => '第' + (1001 + i) + '批'
const revised = (i) => prefix(i) + '数据已核验，实物保留到周五。'
const received = (i) => '@周工 请复测' + prefix(i) + '的定位偏差。'
const input = (i) => '@林工 ' + prefix(i) + '首件检验记录已提交。'
const reading = (i) => '检具 ' + code(i) + ' 记录的初检误差为 ' + ((i % 9) + 1) + ' 微米。'
async function setup() {
  const first = await start()
  stage = 'install and pair'
  browser = await chromium.launch()
  report.chromium = browser.version()
  main = await testHost(browser, cleanup, 'foreman')
  const owner = await pair(main, first, '林工')
  assert.equal(owner.role, 'owner')
  other = await testHost(browser, cleanup, 'inspector')
  await main.button('成员与连接').click()
  await main.button('邀请新成员').click()
  await main.text('新成员配对码').waitFor()
  const peer = await pair(other, await main.field('一次性配对码').inputValue(), '周工')
  assert.notEqual(owner.id, peer.id)
  await main.page.getByRole('dialog').getByRole('button', { name: '关闭' }).click()
  stage = 'add 48 members'
  const { Device } = await import(pathToFileURL(join(root, 'package/src/device.js')))
  for (let i = 0; i < 48; i++) {
    const client = await new Device(join(root, 'station-' + i)).open()
    readers.push(client)
    cleanup.push(() => client.close())
    const { invite } = await main.api('invite')
    const request = { op: 'join', name: '质检员' + (i + 1), label: '工位' + (i + 1), invite }
    try {
      await client.request(request)
    } catch (e) {
      if (e.status !== 429) throw e
      const cooldown = 60100 - (Date.now() % 60000)
      pairingLimits.push({ member: i + 3, status: e.status, waitMs: cooldown })
      console.log('Pairing throttled', pairingLimits.at(-1))
      await delay(cooldown)
      await client.request(request)
    }
  }
  const overview = await main.api('overview')
  assert.equal(overview.members.length, 50)
  assert.equal(overview.devices.length, 50)
  assert.equal(overview.invites.length, 0)
  report.members = overview.members.length
  report.backgroundClients = readers.length
  const libraryId = overview.libraries[0].id
  const project = await main.api('project.save', { key: 'GX', title: '精密装配改善', libraryId })
  const docs = []
  stage = 'seed documents, tasks, mentions and ideas'
  for (let i = 0; i < history; i++) {
    const client = readers[i % readers.length]
    const doc = await client.request({
      op: 'doc.save',
      title: name(i),
      libraryId,
      body: '## ' + prefix(i) + '复核\n\n' + reading(i) + '\n\n工序采用 [[定位销]] 双工位复核，保留原始记录。',
    })
    docs.push(doc)
    await client.request({ op: 'comment', id: doc.id, body: input(i) })
    await client.request({
      op: 'issue.save',
      projectId: project.id,
      title: issue(i),
      status: 'todo',
      body: '核对' + prefix(i) + '的夹具校准结果。',
      assignee: overview.members[(i % 48) + 2].id,
    })
    if (i % 6 === 0)
      await client.request({
        op: 'idea.save',
        title: '减少换型时间 ' + (1001 + i),
        body: '双工位定位试验',
        hypothesis: '缩短装夹时间',
        experiment: '小批量复测',
        libraryId,
        sourceIds: [doc.id],
      })
  }
  report.seed = { docs: docs.length, issues: history, ideas: Math.ceil(history / 6), mentions: history }
  await other.button('收件箱').click()
  await other.page.locator('.ye-stack h2').filter({ hasText: '收件箱' }).waitFor()
  await main.text(name(history - 1)).waitFor({ timeout: 16000 })
  for (const c of [main, other]) assert.equal(await c.page.evaluate(() => document.visibilityState), 'visible')
  console.log('Ready', report.seed)
  return docs
}
const loads = []
function startReaders(docs) {
  for (const [index, c] of readers.entries())
    loads.push(
      (async () => {
        let n = index
        // One operation per member every 6 s, staggered to avoid starting all readers in the same millisecond.
        await delay(index * 125)
        while (running) {
          const i = n % docs.length
          const q = [
            { op: 'overview' },
            { op: 'knowledge.search', query: code(i) },
            { op: 'search', query: code(i) },
            { op: 'get', id: docs[i].id },
          ][n % 4]
          const t = performance.now()
          try {
            const res = await c.request(q)
            if (q.op === 'overview') assert.equal(res.members.length, 50)
            else if (q.op === 'get') assert.equal(res.title, name(i))
            else assert.ok(res.items.some((x) => x.id === docs[i].id))
            background.push({ reader: index + 1, op: q.op, ms: Math.round((performance.now() - t) * 10) / 10 })
          } catch (e) {
            errors.push({ reader: index + 1, op: q.op, error: safe(e) })
          }
          n++
          if (running) await delay(Math.max(0, 6000 - (performance.now() - t)))
        }
      })(),
    )
}

// Poll on animation frames instead of Playwright locator backoff. Confirm actual viewport visibility
// twice so a stale heading, pending spinner, occluded result or just a 200 response cannot pass.
async function visible(page, expectation, timeout = 10000) {
  const handle = await page.waitForFunction(
    ({ selector, text, count, exclude, field, value, key, requiredText }) => {
      const match = () => {
        if (requiredText && !document.body.innerText.includes(requiredText)) return false
        const nodes = Array.from(document.querySelectorAll(selector))
        if (count !== undefined && nodes.length !== count) return false
        if (exclude && document.querySelector(exclude)) return false
        if (field) {
          const control = document.querySelector(field)
          if (!control || control.disabled || control.value !== value) return false
        }
        return nodes.some((n) => {
          if (text && !n.textContent.includes(text)) return false
          const r = n.getBoundingClientRect()
          const x = (Math.max(0, r.left) + Math.min(innerWidth, r.right)) / 2
          const y = (Math.max(0, r.top) + Math.min(innerHeight, r.bottom)) / 2
          const top = document.elementFromPoint(x, y)
          return (
            r.width > 0 &&
            r.height > 0 &&
            n.contains(top) &&
            n.checkVisibility({ opacityProperty: true, visibilityProperty: true })
          )
        })
      }
      const seen = (window.__swarmFrames ??= new Set())
      if (!match()) {
        seen.delete(key)
        return false
      }
      if (!seen.delete(key)) {
        seen.add(key)
        return false
      }
      return performance.timeOrigin + performance.now()
    },
    { ...expectation, key: JSON.stringify(expectation) },
    { polling: 'raf', timeout },
  )
  try {
    return await handle.jsonValue()
  } finally {
    await handle.dispose()
  }
}
function record(round, action, start, end) {
  const ms = +(end - start).toFixed(3)
  assert.ok(Number.isFinite(ms) && ms >= 0, 'Invalid browser clock')
  samples.push({ round, action, startMs: +start.toFixed(2), endMs: +end.toFixed(2), ms })
}
async function measure(round, action, control, kind, expected, arg, page = main.page) {
  stage = action
  const trigger = kind === 'fill' ? 'input' : kind === 'selectOption' ? 'change' : 'click'
  await control.evaluate((node, trigger) => {
    delete window.__swarmStart
    node.addEventListener(
      trigger,
      (e) => {
        window.__swarmStart = performance.timeOrigin + e.timeStamp
      },
      { once: true, capture: true },
    )
  }, trigger)
  await control[kind](arg)
  const start = await page.evaluate(() => window.__swarmStart)
  const end = await visible(page, expected)
  record(round, action, start, end)
  return start
}
const screenshot = async (c, name) => {
  await c.page.screenshot({ path: join(dir, name + '.png'), animations: 'disabled' })
}
const delivered = []
async function runRound(round, i) {
  const { page, button, field } = main
  const click = (action, b, expected) => measure(round, action, b, 'click', expected)
  const search = (action, f, word, expected) => measure(round, action, field(f), 'fill', expected, word)
  const doc = { selector: 'button.ye-doc-row strong', count: 1, text: name(i) }
  await search('document.search', '搜索标题或正文', code(i), doc)
  if (round === 1) await screenshot(main, '01-search')
  await click('document.open', main.text(name(i)), { selector: '.ye-markdown', text: reading(i) })
  await click('graph.open', button('知识图谱'), { selector: '.ye-edge', text: code(i) })
  if (round === 1) await screenshot(main, '02-graph')
  await page.getByRole('dialog').getByRole('button', { name: '关闭' }).click()
  await click('document.edit', button('编辑文档'), { selector: '[aria-label="正文"]' })
  const saved = prefix(i) + '复核通过。'
  const content = await field('正文').inputValue()
  await field('正文').fill(content + '\n\n' + saved)
  await click('document.save', button('保存文档'), {
    selector: '.ye-markdown',
    text: saved,
    exclude: '[role=dialog]',
  })
  await field('添加评论').fill(revised(i))
  await click('document.comment', button('发送评论'), { selector: '.ye-comment p', text: revised(i) })
  if (round === 1) await screenshot(main, '03-comment')
  await click('document.back', button('返回'), doc)
  await click('knowledge.open', button('知识检索'), { selector: '[aria-label="检索问题或关键词"]' })
  await search('knowledge.search', '检索问题或关键词', code(i), { selector: '.ye-result', text: name(i) })
  if (round === 1) await screenshot(main, '04-knowledge')
  await click('knowledge.source', main.text(name(i)), { selector: '.ye-article .ye-panel', text: reading(i) })
  await click('inbox.open', button('收件箱'), { selector: '.ye-snippet', text: input(i) })
  if (round === 1) await screenshot(main, '05-inbox')
  await click('inbox.read', main.text(input(i)), { selector: '.ye-markdown', text: saved })
  await click('workshop.open', button('创新工坊'), { selector: 'button.ye-doc-row strong', text: '减少换型时间' })
  await click('project.board', button('项目管理'), { selector: '.ye-task strong', text: '复核夹具' })
  if (round === 1) await screenshot(main, '06-board')
  await search('task.search', '搜索任务或编号', issue(i), {
    selector: '.ye-task strong',
    count: 1,
    text: issue(i),
  })
  await click('task.open', main.text(issue(i)), { selector: '.ye-article h2', text: issue(i) })
  await measure(
    round,
    'task.status',
    field('任务状态'),
    'selectOption',
    {
      selector: '.ye-note',
      text: 'GX-' + (i + 1) + ' · v2',
      field: '[aria-label="任务状态"]',
      value: 'in_progress',
    },
    'in_progress',
  )
  await field('添加评论').fill(received(i))
  // Start observing the other DSH inbox before the sender's click. Poll delay is part of delivery.
  const receipt = visible(other.page, { selector: '.ye-snippet', text: received(i) }, 16000).catch((error) => ({
    error,
  }))
  const start = await click('mention.send', button('发送评论'), { selector: '.ye-comment p', text: received(i) })
  delivered.push(
    receipt
      .then((end) => {
        if (end.error) throw end.error
        record(round, 'mention.receive', start, end)
      })
      .catch((e) => errors.push({ round, action: 'mention.receive', error: safe(e) })),
  )
  if (round === 1) await screenshot(main, '07-task')
  await click('library.open', button('资料库'), { selector: 'button.ye-doc-row strong', text: name(i) })
}

async function checkGraphNamesakes() {
  stage = 'graph.namesakes'
  const libraryId = (await main.api('overview')).libraries[0].id
  const subject = '[[首件复核差异]]'
  const origin = '两班首件对照'
  const title = '工装周检表'
  const bodies = ['白班已换定位销。', '夜班已换压板。']
  for (const [i, body] of bodies.entries()) {
    await readers[i].request({ op: 'doc.save', libraryId, title, body: subject + ' ' + body })
  }
  await main.api('doc.save', { libraryId, title: origin, body: subject + ' 比对两班维修记录。' })
  await main.button('资料库').click()
  await main.field('搜索标题或正文').fill(origin)
  await main.text(origin).click()
  report.namesakes = []
  for (const [i, body] of bodies.entries()) {
    await main.page.getByRole('heading', { name: origin, exact: true }).waitFor()
    await main.button('知识图谱').click()
    const links = main.page.locator('button.ye-node').filter({ hasText: title })
    await links.nth(1).waitFor()
    assert.equal(await links.count(), 2)
    const labels = await links.allInnerTexts()
    if (!i) await screenshot(main, '18-namesakes')
    assert.ok(
      labels.every((label) => label.includes('团队共享')),
      'Show the parent library on each same-title node',
    )
    for (const number of [1, 2]) {
      assert.equal(labels.filter((label) => label.includes('同名 ' + number + '/2')).length, 1)
    }
    const author = '质检员' + (i + 1)
    const link = links.filter({ hasText: author })
    assert.equal(await link.count(), 1, 'Show a unique author on each same-title node')
    const label = await link.innerText()
    await link.click()
    await visible(main.page, { selector: '.ye-markdown', text: body, exclude: '[role=dialog]' })
    assert.equal(await main.page.locator('.ye-article h2').innerText(), title)
    report.namesakes.push({ label, author, body })
    if (i === 0) await main.button('返回').click()
  }
}

const sessions = new Set()
const answer = '已读取试验记录，可以继续跟进。'
async function selectTask(client, i) {
  await client.button('项目管理').click()
  await client.field('搜索任务或编号').fill(issue(i))
  await client.text(issue(i)).click()
  await client.page
    .locator('.ye-article h2')
    .filter({ hasText: issue(i) })
    .waitFor()
}
async function runSession(round, i) {
  // The local test provider supplies deterministic tool selections and prose. DSH itself performs
  // tool dispatch, approval, binding, notification display, session persistence and navigation.
  stage = 'create local session'
  const id = 'GX-' + (i + 1)
  await selectTask(other, i)
  const before = other.model.results.length
  other.model.calls.push({ name: 'teamspace_read', args: { id } }, { name: 'teamspace_bind', args: { id } })
  await other.button('用 DSH 跟进').click()
  const composer = other.page.locator('[contenteditable=true]').first()
  await until(
    () => composer.innerText(),
    (s) => s.includes('teamspace_bind') && s.includes(id + '。'),
    'DSH prompt',
  )
  await composer.press('Enter')
  await other.page.getByText(new RegExp('将当前会话关联到任务.*' + id + '.*' + issue(i))).waitFor()
  if (round === 1) await screenshot(other, '09-approval')
  await other.button('允许一次').click()
  await other.text(answer).waitFor()
  const results = other.model.results.slice(before)
  assert.equal(results.length, 2)
  assert.ok(results.every((x) => !x.is_error))
  const binding = (await other.api('get', { id })).bindings[0]
  assert.ok(binding.local && binding.sessionId)
  assert.ok(!sessions.has(binding.sessionId), 'Each task needs a distinct local session')
  sessions.add(binding.sessionId)
  const remote = (await main.api('get', { id })).bindings[0]
  assert.ok(!remote.local && !remote.sessionId)
  await other.open()
  await other.button('收件箱').click()
  await other.page.locator('.ye-stack h2').filter({ hasText: '收件箱' }).waitFor()
  stage = 'nudge bound member'
  await selectTask(main, i)
  await main.button('催进度').click()
  assert.equal(await main.button('继续本机会话').count(), 0)
  assert.equal(await main.text('夹具校准跟进').count(), 0)
  const draft = main.field('添加评论')
  const body = await draft.inputValue()
  assert.match(body, /^@周工 请更新一下进度/)
  const message = body + ' ' + prefix(i)
  await draft.fill(message)
  if (round === 1) await screenshot(main, '10-nudge')
  const receipt = visible(other.page, { selector: '.ye-snippet', text: message }, 16000).catch((error) => ({
    error,
  }))
  const start = await measure(round, 'nudge.send', main.button('发送评论'), 'click', {
    selector: '.ye-comment p',
    text: message,
  })
  stage = 'nudge.receive'
  const end = await receipt
  if (end.error) throw end.error
  record(round, stage, start, end)
  if (round === 1) await screenshot(other, '11-inbox')
  await measure(
    round,
    'nudge.read',
    other.text(message),
    'click',
    { selector: '.ye-session button', text: '继续本机会话' },
    undefined,
    other.page,
  )
  assert.equal(await other.page.locator('.ye-article h2').innerText(), issue(i))
  if (round === 1) await screenshot(other, '12-linked')
  await measure(
    round,
    'session.resume',
    other.button('继续本机会话'),
    'click',
    { selector: 'p', text: answer, exclude: '.ye-space', requiredText: id + '。' },
    undefined,
    other.page,
  )
  const confirmed = await other.page
    .getByText(new RegExp('请用 teamspace_read 读取团队空间中的 ' + id + '。'))
    .first()
    .innerText()
  assert.ok(confirmed.includes(id + '。'))
  ;(report.sessions ??= []).push({
    round,
    issue: id,
    approved: true,
    localDistinctSessions: sessions.size,
    remoteCanResume: false,
    resumedIssue: confirmed.match(/GX-\d+/)?.[0],
  })
  if (round === 1) await screenshot(other, '13-resumed')
  else if (round === rounds) await screenshot(other, '13-resumed-final')
  await other.open()
  report.persisted = sessions.size
}

const restricted = '限阅复核单'
const privateDoc = '三号线抽检要求'
const privateCode = 'ZX-49308'
const privateLine = '抽样单 ' + privateCode + ' 每小时保留五件。'
let sharedId
async function createPrivateLibrary() {
  stage = 'create private library'
  await main.button('新建资料库').click()
  await main.field('资料库名称').fill(restricted)
  await main.field('团队默认权限').selectOption('none')
  await main.button('创建资料库').click()
  await main.page.getByRole('dialog').waitFor({ state: 'hidden' })
  await main.button('新建文档').click()
  await main.field('标题').fill(privateDoc)
  await main.field('正文').fill(privateLine)
  await main.button('保存文档').click()
  await visible(main.page, { selector: '.ye-markdown', text: privateLine })
  await main.button('资料库').click()
  await other.button('资料库').click()
  sharedId = await other.field('当前资料库').inputValue()
  await verifyHidden()
  report.permissions = []
}
async function verifyHidden() {
  assert.equal(await other.page.getByRole('option', { name: restricted, exact: true }).count(), 0)
  assert.ok(!(await other.page.locator('.ye-space').innerText()).includes(privateDoc))
  assert.equal((await other.api('search', { query: privateCode })).items.length, 0)
  assert.equal((await other.api('knowledge.search', { query: privateCode })).items.length, 0)
}
async function readAfterGrant() {
  // Re-open the newly selectable library without human think time, and wait for its real row.
  await visible(other.page, { selector: '[aria-label="当前资料库"]', text: restricted }, 16000)
  await other.field('当前资料库').selectOption({ label: restricted })
  return visible(other.page, { selector: 'button.ye-doc-row strong', text: privateDoc })
}

const tailMember = '质检员48'
const permissionPicks = '[role=dialog] select[aria-label$=" 的权限"]'
async function filterMembers(round, grant, tailAccess) {
  stage = 'permissions.memberSearch'
  const search = main.field('搜索成员')
  const tail = main.field(tailMember + ' 的权限')
  const picks = main.page.locator(permissionPicks)
  assert.equal(await picks.count(), 49, 'Show all 49 other members before filtering')
  assert.equal(await picks.last().getAttribute('aria-label'), tailMember + ' 的权限')
  assert.equal(await search.count(), 1, 'The owner needs a member search box in a 50-person permission list')
  if (grant) {
    await measure(
      round,
      'permissions.memberSearch',
      search,
      'fill',
      {
        selector: '[role=dialog] .ye-line:has(select[aria-label$=" 的权限"])',
        count: 1,
        text: tailMember,
        exclude: '[aria-label="周工 的权限"]',
      },
      tailMember,
    )
    await tail.selectOption(tailAccess)
    if (round === 1) {
      await screenshot(main, '17-last-member')
      await search.fill('驻厂检验员')
      await main.text('没有匹配的成员').waitFor()
      assert.equal(await picks.count(), 0)
      await main.button('清空搜索').click()
      assert.equal(await picks.count(), 49)
      assert.equal(await tail.inputValue(), tailAccess)
    }
  } else {
    assert.equal(await tail.inputValue(), tailAccess, 'Hidden grant should persist when reopening the dialog')
  }
  await search.fill('周工')
  await main.field('周工 的权限').waitFor()
  assert.equal(await picks.count(), 1)
  assert.equal(await tail.count(), 0)
}

async function share(round, permission) {
  const grant = permission !== 'none'
  const operation = grant ? 'grant' : 'revoke'
  stage = 'permissions.' + operation
  await main.button('管理资料库权限').click()
  assert.equal(await main.field('资料库名称').inputValue(), restricted)
  assert.equal(await main.field('团队默认权限').inputValue(), 'none')
  const tailAccess = round % 2 === 0 ? 'comment' : 'view'
  await filterMembers(round, grant, tailAccess)
  await main.field('周工 的权限').selectOption(permission)
  if (round === 1 && grant) await screenshot(main, '14-permission')
  const receipt = (
    grant
      ? readAfterGrant()
      : visible(
          other.page,
          {
            selector: '[role=status]',
            text: '对该资料库的访问权已变更。',
            exclude: '.ye-article, [aria-label="正文"], .ye-result, [role=dialog]',
            field: '[aria-label="当前资料库"]',
            value: sharedId,
          },
          16000,
        )
  ).catch((error) => ({ error }))
  const start = await measure(round, 'permissions.' + operation, main.button('保存权限'), 'click', {
    selector: 'button.ye-doc-row strong',
    text: privateDoc,
    exclude: '[role=dialog]',
  })
  stage = grant ? 'permissions.read' : 'permissions.hidden'
  const end = await receipt
  if (end.error) throw end.error
  record(round, stage, start, end)
  stage = 'retained hidden permission'
  const tail = await readers.at(-1).request({ op: 'overview' })
  assert.equal(tail.libraries.find((lib) => lib.title === restricted)?.access, tailAccess)
}
async function runPermissions(round) {
  const [role, surface] = [
    ['view', 'document'],
    ['comment', 'discussion'],
    ['edit', 'editor'],
    ['view', 'knowledge'],
  ][(round - 1) % 4]
  await share(round, role)
  stage = 'clear revocation notice when reopening a granted library'
  assert.equal(await other.text('对该资料库的访问权已变更。').count(), 0)
  stage = 'authorized ' + surface
  const outsider = readers[(round - 1) % (readers.length - 1)]
  assert.equal((await outsider.request({ op: 'search', query: privateCode })).items.length, 0)
  if (surface === 'knowledge') {
    await other.button('知识检索').click()
    await other.field('检索问题或关键词').fill(privateCode)
    await visible(other.page, { selector: '.ye-result', text: privateLine })
  } else {
    await other.text(privateDoc).click()
    await visible(other.page, { selector: '.ye-markdown', text: privateLine })
    assert.equal(await other.button('编辑文档').count(), Number(role === 'edit'))
    assert.equal(await other.field('添加评论').count(), Number(role !== 'view'))
    if (surface === 'editor') {
      await other.button('编辑文档').click()
      assert.equal(await other.field('正文').inputValue(), privateLine)
    }
    if (surface === 'discussion') await other.field('添加评论').fill('首件留样已完成。')
  }
  if (round <= 4) await screenshot(other, '15-' + surface)
  await share(round, 'none')
  if (round === 1) await screenshot(other, '16-revoked')
  await verifyHidden()
  report.permissions.push({ round, role, surface, noticeCleared: true, hidden: true, hiddenGrantPreserved: true })
}

try {
  const docs = await setup()
  startReaders(docs)
  await screenshot(main, '00-library')
  if (permissionMode) await createPrivateLibrary()
  for (let round = 1; round <= rounds; round++) {
    if (sessionMode) await runSession(round, history - round)
    else if (permissionMode) await runPermissions(round)
    else await runRound(round, history - round)
    if (round % 10 === 0 || round === 1) {
      summarize()
      console.log(
        'Round',
        round,
        'samples',
        samples.length,
        'pending receipts',
        sessionMode || permissionMode ? 0 : round - samples.filter((s) => s.action === 'mention.receive').length,
        'background',
        background.length,
        'failures',
        errors.length,
      )
    }
  }
  await Promise.all(delivered)
  stage = 'complete samples per round'
  report.coverage = verifyCoverage(samples, mode, rounds)
  if (sessionMode) {
    assert.equal(sessions.size, rounds)
    assert.ok(report.sessions.every((s) => s.issue === s.resumedIssue))
    assert.equal((await other.api('overview')).unread, 0)
  } else if (permissionMode) {
    assert.equal(report.permissions.length, rounds)
    report.persisted = rounds
  } else {
    await screenshot(other, '08-delivered')
    stage = 'persisted outcomes'
    report.verified = []
    for (let i = history - 1; i >= history - rounds; i--) {
      const guest = readers[i % readers.length]
      const doc = await guest.request({ op: 'get', id: docs[i].id })
      assert.equal(doc.version, 2)
      assert.ok(doc.body.includes(prefix(i) + '复核通过。'))
      assert.ok(doc.comments.some((c) => c.body === revised(i)))
      const task = await guest.request({ op: 'get', id: 'GX-' + (i + 1) })
      assert.equal(task.details.status, 'in_progress')
      assert.ok(task.comments.some((c) => c.body === received(i)))
      report.verified.push({
        round: history - i,
        document: name(i),
        version: doc.version,
        issue: task.identifier,
        status: task.details.status,
        comment: true,
        mention: true,
      })
    }
    assert.equal((await main.api('overview')).unread, history - rounds)
    assert.equal((await other.api('overview')).unread, rounds)
    await checkGraphNamesakes()
    report.persisted = rounds
  }
  for (const c of [main, other]) assert.equal(c.errors.length, 0, 'Uncaught DSH page error')
  report.completed = true
} catch (e) {
  errors.push({
    action: stage,
    error: safe(e),
    location: e.stack
      .split('\n')
      .filter((s) => s.includes('swarm-ui.e2e.js'))
      .map((s) => s.split('swarm-ui.e2e.js').at(-1))
      .slice(0, 3),
  })
  console.error(errors.at(-1))
  if (main && report.seed) await screenshot(main, 'failure').catch(() => {})
  if (other && report.seed) await screenshot(other, 'failure-peer').catch(() => {})
} finally {
  running = false
  await Promise.allSettled([...loads, ...delivered])
  for (const close of cleanup.reverse()) await close()
  await browser?.close()
  rmSync(root, { recursive: true, force: true, maxRetries: 3 })
  report.finished = new Date().toISOString()
  summarize()
  report.slow = Object.keys(report.summary).filter((k) => report.summary[k].p99 > 500)
  report.passed = Boolean(
    report.completed &&
    rounds >= 100 &&
    !errors.length &&
    !pairingLimits.length &&
    !report.slow.length &&
    Object.keys(report.summary).length === report.coverage?.actions &&
    Object.values(report.summary).every((s) => s.count === rounds),
  )
  save('ui', report)
  console.table(report.summary)
  if (
    errors.length ||
    report.slow.length ||
    pairingLimits.length ||
    !report.completed ||
    (rounds >= 100 && !report.passed)
  )
    process.exitCode = 1
}

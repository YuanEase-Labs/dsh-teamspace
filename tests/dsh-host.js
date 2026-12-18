import assert from 'node:assert/strict'
import { spawn, execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { createServer as portProbe } from 'node:net'
import { once } from 'node:events'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

export async function freePort(ip = host) {
  const server = portProbe()
  server.listen(0, ip)
  await once(server, 'listening')
  const { port } = server.address()
  await new Promise((done) => server.close(done))
  return port
}

const bin = process.env.DSH_BIN || 'dsh'
const spec = process.env.DSH_SPEC || resolve('.')
const host = '127.0.0.1'

// A deterministic Messages endpoint. DSH itself owns the UI, sessions, approvals and tool dispatch.
async function provider() {
  const calls = [],
    results = [],
    advertised = new Set()
  let step = 0,
    seq = 0
  const server = createServer(async (req, res) => {
    const parts = []
    for await (const chunk of req) parts.push(chunk)
    if (!req.url.endsWith('/messages')) {
      res.writeHead(404)
      res.end()
      return
    }
    const data = JSON.parse(Buffer.concat(parts))
    const tools = data.tools?.map((t) => t.name) ?? []
    for (const name of tools) if (name.startsWith('teamspace_')) advertised.add(name)
    const title = !tools.length
    const last = data.messages.at(-1).content
    if (!title && Array.isArray(last)) results.push(...last.filter((c) => c.type === 'tool_result'))
    const action = !title && calls[step] ? calls[step++] : null
    const text = title ? '夹具校准跟进' : '已读取试验记录，可以继续跟进。'
    const id = 'local_' + ++seq
    const message = {
      id,
      type: 'message',
      role: 'assistant',
      model: data.model,
      content: [],
      stop_reason: null,
      usage: { input_tokens: 40, output_tokens: 0 },
    }
    if (!data.stream) {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ ...message, content: [{ type: 'text', text }], stop_reason: 'end_turn' }))
      return
    }
    res.writeHead(200, { 'content-type': 'text/event-stream' })
    const event = (type, value = {}) =>
      res.write('event: ' + type + '\ndata: ' + JSON.stringify({ type, ...value }) + '\n\n')
    event('message_start', { message })
    event('content_block_start', {
      index: 0,
      content_block: action
        ? { type: 'tool_use', id: 'call_' + seq, name: action.name, input: {} }
        : { type: 'text', text: '' },
    })
    event('content_block_delta', {
      index: 0,
      delta: action
        ? { type: 'input_json_delta', partial_json: JSON.stringify(action.args) }
        : { type: 'text_delta', text },
    })
    event('content_block_stop', { index: 0 })
    event('message_delta', {
      delta: { stop_reason: action ? 'tool_use' : 'end_turn', stop_sequence: null },
      usage: { output_tokens: 17 },
    })
    event('message_stop')
    res.end()
  })
  server.listen(0, host)
  await once(server, 'listening')
  return {
    calls,
    results,
    advertised,
    url: 'http://' + host + ':' + server.address().port + '/anthropic',
    close() {
      server.closeAllConnections()
      server.close()
    },
  }
}

function boot(options) {
  const child = spawn(bin, ['web', '--host', host, '--port', '0', '--no-open'], options)
  const ready = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('Timed out starting DSH web')), 60000)
    const scan = (chunk) => {
      const link = chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+\/[^\s]*/)?.[0]
      if (link) {
        clearTimeout(timer)
        resolve(link)
      }
    }
    child.stdout.on('data', scan)
    child.stderr.on('data', scan)
    child.once('error', (e) => {
      clearTimeout(timer)
      reject(e)
    })
    child.once('exit', (code) => {
      clearTimeout(timer)
      reject(Error('DSH web exited (' + code + ')'))
    })
  })
  return {
    ready,
    async stop() {
      if (child.exitCode !== null || child.signalCode !== null) return
      const closed = once(child, 'exit')
      child.kill('SIGTERM')
      const timer = setTimeout(() => child.kill('SIGKILL'), 5000)
      await closed.finally(() => clearTimeout(timer))
    },
  }
}

export async function testHost(browser, cleanup, label, { install = true } = {}) {
  const home = mkdtempSync(join(tmpdir(), 'teamspace-' + label + '-'))
  const directory = join(home, '.dsh')
  const docs = join(home, 'Documents')
  mkdirSync(directory)
  mkdirSync(docs)
  const model = await provider()
  let dsh, context
  cleanup.push(async () => {
    await context?.close()
    await dsh?.stop()
    model.close()
    rmSync(home, { recursive: true, force: true, maxRetries: 3 })
  })
  writeFileSync(
    join(directory, 'cordis.patch.yml'),
    [
      '- id: llm-deepseek',
      '  config:',
      '    baseURL: ' + model.url,
      '- id: workspace-controller',
      '  config:',
      '    documentsDirectory: ' + JSON.stringify(docs),
      '- id: session-log-deepseek',
      '  config:',
      '    enabled: false',
    ].join('\n') + '\n',
  )
  const env = {
    PATH: process.env.PATH,
    HOME: home,
    DSH_HOME: directory,
    DSH_TELEMETRY_DISABLED: '1',
    DEEPSEEK_API_KEY: randomBytes(24).toString('hex'),
    DEEPSEEK_BASE_URL: model.url,
    LANG: 'en_US.UTF-8',
    DSH_TEAMSPACE_HOME: join(directory, 'teamspace'),
    NO_COLOR: '1',
    CI: '1',
  }
  const options = { env, cwd: home, stdio: ['ignore', 'pipe', 'pipe'] }
  const version = execFileSync(bin, ['--version'], options).toString().trim()
  console.log('Isolated ' + label + ' profile · DSH ' + version)
  if (install) execFileSync(bin, ['plugin', '--profile', 'web', 'add', spec], { ...options, timeout: 180000 })
  dsh = boot(options)
  const address = await dsh.ready
  context = await browser.newContext({
    viewport: { width: 1440, height: 920 },
    locale: 'zh-CN',
    colorScheme: 'light',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const target = new URL('/api/teamspace', address).href
  const untrusted = await browser.newContext()
  try {
    const response = await untrusted.request.post(target, { data: { op: 'overview' }, maxRedirects: 0 })
    assert.ok(
      [401, 403].includes(response.status()),
      'DSH must reject unauthenticated client requests (got ' + response.status() + ')',
    )
  } finally {
    await untrusted.close()
  }
  await page.goto(address, { waitUntil: 'domcontentloaded' })
  const button = (name) => page.getByRole('button', { name, exact: true })
  const field = (name) => page.getByLabel(name, { exact: true })
  const text = (name) => page.getByText(name, { exact: true }).first()
  const open = async () => {
    await text('团队空间').click()
    await page.locator('.ye-space').waitFor()
  }
  await text(install ? '团队空间' : '插件').waitFor({ timeout: 35000 })
  await button('继续')
    .click({ timeout: 3500 })
    .catch(() => {})
  await page.locator('[contenteditable=true]').first().waitFor({ timeout: 15000 })
  const api = async (op, args = {}) => {
    const response = await context.request.post(target, { data: { op, ...args } })
    const data = await response.json()
    assert.equal(response.status(), 200, data.error)
    return data
  }
  if (install) await open()
  return { page, text, field, button, api, model, open, errors, home }
}

export async function until(read, condition, what, timeout = 16000) {
  for (const end = Date.now() + timeout; Date.now() < end;) {
    const value = await read()
    if (condition(value)) return value
    await delay(150)
  }
  throw Error('Timed out waiting for ' + what)
}

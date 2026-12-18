import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply } from '../src/plugin.js'
import assert from 'node:assert/strict'

export function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'teamspace-test-'))
  const open = new Set()
  t.after(async () => {
    for (const client of open) await client.stop()
    rmSync(dir, { force: true, recursive: true })
  })
  const client = async (id) => {
    const tools = new Map()
    const effects = []
    let route, preExecute
    const ctx = {
      connection: {
        fetch: {
          register(def) {
            route = def
          },
        },
      },
      tools: {
        register(def) {
          tools.set(def.name, def)
        },
      },
      on(name, fn) {
        if (name === 'tools/pre-execute') preExecute = fn
      },
      effect(fn) {
        effects.push(fn())
      },
    }
    await apply(ctx, { directory: join(dir, id) })
    const request = async (op, params = {}) => {
      const res = await route.fetch(
        new Request('http://127.0.0.1/api/teamspace', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ ...params, op }),
        }),
      )
      const data = await res.json()
      if (!res.ok) throw Object.assign(new Error(data.error), { status: res.status, code: data.code })
      return data
    }
    request.tools = tools
    request.gate = (name, kind = 'allow') => preExecute({ name }, async () => ({ kind }))
    request.run = async (name, args = {}, session = 'this-device-only') => {
      const tool = tools.get('teamspace_' + name)
      assert.ok(tool, 'missing native DSH tool teamspace_' + name)
      const out = await tool.execute(args, { signal: new AbortController().signal, agent: { id: session } })
      assert.deepEqual(JSON.parse(tool.output.render(args, out)[0].text), out)
      return out
    }
    request.stop = async () => {
      if (open.delete(request)) for (const stop of effects.reverse()) await stop?.()
    }
    open.add(request)
    return request
  }
  return { client, dir }
}

export async function team(t) {
  const { client, dir } = fixture(t)
  const host = await client('host')
  await host('create', { name: '李工', team: '精密制造小组', host: '127.0.0.1', port: 0 })
  const join = async (name, device = name) => {
    const member = await client(device)
    const { invite } = await host('invite')
    await member('join', { name, invite })
    return member
  }
  return { host, join, client, dir }
}
export async function denied(promise, status = 403) {
  await assert.rejects(promise, (e) => e.status === status)
}

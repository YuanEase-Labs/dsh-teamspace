import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'

// A wave is scheduled independently of completion. For a burst every client has the
// same intended start. Include time spent waiting for a client event-loop turn.
export async function exercise({
  clients,
  ids,
  label,
  docs,
  tasks,
  libraryId,
  projectId,
  record,
  mixed,
  bursts,
  interval = 250,
}) {
  const count = clients.length
  const operations = [
    'overview',
    'list',
    'search',
    'knowledge.search',
    'knowledge.context',
    'knowledge.graph',
    'get',
    'doc.save',
    'comment',
    'unread',
    'inbox',
    'issue.save',
  ]
  const names = clients.map((_, i) => 'member' + i)
  const cursors = Array(count)
  const errors = []

  const run = async (op, i) => {
    const call = clients[i],
      doc = docs[i],
      task = tasks[i],
      lookup = 'SP-' + (30000 + i)
    switch (op) {
      case 'overview': {
        const o = await call('overview')
        assert.equal(o.me.id, ids[i])
        assert.equal(o.members.length, count)
        assert.ok(o.items.length > 0)
        cursors[i] = o.cursor
        break
      }
      case 'refresh': {
        const o = await call('overview', { since: cursors[i] })
        assert.equal(o.me.id, ids[i])
        assert.equal(o.members.length, count)
        cursors[i] = o.cursor
        break
      }
      case 'list': {
        const r = await call('search', { kind: 'issue', projectId, limit: 100 })
        assert.equal(r.items.length, count)
        assert.ok(r.items.some((t) => t.id === task.id))
        break
      }
      case 'search': {
        const r = await call('search', { query: lookup, libraryId, kind: 'doc', limit: 100 })
        assert.equal(r.items[0]?.id, doc.id)
        break
      }
      case 'knowledge.search':
      case 'knowledge.context': {
        const r = await call(op, { query: lookup, libraryId })
        const hit = (r.sources || r.items)[0]
        assert.equal(hit?.id, doc.id)
        assert.equal(hit.version, doc.version)
        assert.ok(hit.text.includes(lookup))
        break
      }
      case 'knowledge.graph': {
        const g = await call(op, { id: doc.id })
        assert.ok(g.nodes.some((n) => n.id === doc.id))
        assert.ok(g.edges.some((n) => n.from === doc.id))
        break
      }
      case 'get': {
        const value = await call('get', { id: doc.id })
        assert.equal(value.body, doc.body)
        assert.equal(value.version, doc.version)
        break
      }
      case 'doc.save': {
        const version = doc.version
        const body = doc.body.split('\n复检 ')[0] + '\n复检 ' + version
        const saved = await call('doc.save', { id: doc.id, version, body })
        assert.equal(saved.version, version + 1)
        assert.equal(saved.body, body)
        docs[i] = saved
        break
      }
      case 'issue.save': {
        const status = task.details.status === 'in_progress' ? 'todo' : 'in_progress'
        const saved = await call(op, { id: task.id, version: task.version, status })
        assert.equal(saved.version, task.version + 1)
        assert.equal(saved.details.status, status)
        tasks[i] = saved
        break
      }
      case 'comment': {
        const target = (i + 1) % count,
          body = '@' + names[target] + ' ' + label + ' 请核对进度 ' + task.version
        const c = await call(op, { id: tasks[target].id, body })
        assert.equal(c.body, body)
        assert.equal(c.byId, ids[i])
        break
      }
      case 'unread':
      case 'inbox': {
        const v = await call(op)
        assert.ok(Number.isInteger(v.unread) && v.unread >= 0)
        if (v.notifications) assert.ok(v.notifications.every((n) => n.memberId === ids[i]))
        break
      }
    }
  }
  const timed = async (op, i, mode, due, wave) => {
    let failure = null
    const start = performance.now()
    try {
      await run(op, i)
    } catch (e) {
      failure = String(e.status || e.code || e.name)
      errors.push({
        i,
        op,
        wave,
        failure,
        where: e.stack
          ?.split('\n')
          .find((l) => l.includes('swarm-load.js'))
          ?.split('swarm-load.js:')
          .pop()
          ?.slice(0, 15),
      })
    }
    const end = performance.now()
    record({ mode, op, i, wave, ms: +(end - due).toFixed(3), lag: +(start - due).toFixed(3), failure })
  }
  for (let j = 0; j < bursts; j++) {
    for (const op of [...operations, 'refresh']) {
      const due = performance.now()
      await Promise.all(clients.map((_, i) => timed(op, i, 'burst', due, j)))
    }
  }
  if (mixed) {
    // One user never edits two revisions at once, but other clients' schedules
    // continue independently. The queue delay is part of that user's measurement.
    const lanes = clients.map(() => Promise.resolve())
    const start = performance.now() + 10
    for (let j = 0; j < mixed; j++) {
      const due = start + interval * j
      while (performance.now() < due) await wait(Math.max(1, Math.floor(due - performance.now())))
      for (let i = 0; i < clients.length; i++) {
        const op = operations[(j + i * 7) % operations.length]
        lanes[i] = lanes[i].then(() => timed(op, i, 'mixed', due, j))
      }
    }
    await Promise.all(lanes)
  }
  if (errors.length) throw Object.assign(Error('Unexpected load responses'), { metrics: errors.slice(0, 10) })
  if (bursts || mixed >= operations.length) {
    // A successful write must also be visible on a different member's device.
    const expected = bursts + Math.floor(mixed / operations.length)
    for (let offset = 0; offset < count; offset += 10)
      await Promise.all(
        clients.slice(offset, offset + 10).map(async (client, k) => {
          const i = offset + k,
            peer = (i + 1) % count
          const updated = await client('get', { id: docs[peer].id })
          assert.equal(updated.body, docs[peer].body)
          const task = await client('get', { id: tasks[peer].id })
          assert.equal(task.version, tasks[peer].version)
          assert.ok(task.comments.filter((c) => c.byId === ids[i] && c.body.includes(label)).length >= expected)
          const { notifications } = await client('inbox')
          assert.ok(notifications.some((n) => n.kind === 'mention' && n.itemId === tasks[i].id))
        }),
      )
  }
}

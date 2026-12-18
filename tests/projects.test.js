import test from 'node:test'
import assert from 'node:assert/strict'
import { team, denied } from './helpers.js'

test('Experiment evidence stays in the library and concurrent conversion creates one traceable issue', async (t) => {
  const { host, join } = await team(t)
  const qa = await join('品控')
  const { libraries, me } = await qa('overview')
  const libraryId = libraries[0].id
  const doc = await host('doc.save', { libraryId, title: '温升记录', body: '峰值 72 ℃' })
  const privateLib = await host('library.create', { title: '隔离库' })
  const hidden = await host('doc.save', { libraryId: privateLib.id, title: '合同', body: '报价' })
  const project = await host('project.save', { libraryId, title: '散热改进', key: 'fan' })
  const restricted = await host('project.save', { libraryId: privateLib.id, title: '隔离项目', key: 'SEC' })
  const input = {
    libraryId,
    title: '改变风道角度',
    body: '高负载温升偏高',
    hypothesis: '降低回流',
    experiment: '两档转速对照',
    criteria: '小于 65 ℃',
    impact: 5,
    confidence: 4,
    ease: 3,
  }
  await denied(host('idea.save', { ...input, sourceIds: [hidden.id] }), 400)
  const idea = await host('idea.save', { ...input, sourceIds: [doc.id], status: 'testing' })
  assert.deepEqual(idea.details.sources, [{ id: doc.id, version: 1 }])
  assert.equal(idea.details.score, 60)
  await host('doc.save', { id: doc.id, version: 1, body: '复测 70 ℃' })
  await denied(qa('idea.save', { id: idea.id, version: 1, status: 'validated' }), 400)
  const verified = await qa('idea.save', { id: idea.id, version: 1, outcome: '两档均 60 ℃', status: 'validated' })
  assert.deepEqual(verified.details.sources, idea.details.sources)
  await denied(host('idea.convert', { id: idea.id, version: 2, projectId: restricted.id }), 400)
  const args = { id: idea.id, version: 2, projectId: project.id, assignee: me.id }
  const [a, b] = await Promise.all([host('idea.convert', args), qa('idea.convert', args)])
  assert.equal(a.id, b.id)
  assert.equal(a.identifier, 'FAN-1')
  assert.equal(a.details.ideaId, idea.id)
  assert.equal(a.details.assignee, me.id)
  assert.match(a.body, /两档均 60/)
  assert.equal((await host('get', { id: idea.id })).details.issueId, a.id)
  assert.equal((await qa('search', { kind: 'issue' })).items.length, 1)
  await denied(qa('idea.save', { id: idea.id, version: 3, status: 'draft' }), 409)
  await denied(qa('get', { id: 'SEC' }), 404)
})

test('Dependencies block premature completion, reject cycles, and assignment and nudges show up for the right person', async (t) => {
  const { host, join } = await team(t)
  const maker = await join('小方')
  const { me, libraries } = await maker('overview')
  const project = await host('project.save', { libraryId: libraries[0].id, title: '检具', key: 'GA' })
  const base = { projectId: project.id }
  const first = await host('issue.save', {
    ...base,
    title: '出图',
    assignee: me.id,
    priority: 'high',
    due: '2027-01-15',
  })
  assert.equal((await maker('inbox')).notifications[0].kind, 'assignment')
  const next = await maker('issue.save', { ...base, title: '试制', dependsOn: [first.id] })
  await denied(host('issue.save', { id: first.id, version: 1, dependsOn: [next.id] }), 409)
  await denied(host('issue.save', { id: next.id, version: 1, status: 'done' }), 409)
  await denied(host('issue.save', { id: next.id, version: 1, due: '2027-02-30' }), 400)
  await denied(host('issue.save', { id: next.id, version: 1, assignee: 'unknown' }), 400)
  await maker('issue.save', { id: 'GA-1', version: 1, status: 'in_progress' })
  await denied(host('issue.save', { id: first.id, version: 1, status: 'blocked' }), 409)
  await host('comment', { id: first.id, body: '@小方 请更新进度' })
  const inbox = await maker('inbox')
  assert.equal(inbox.unread, 2)
  assert.equal(inbox.notifications[0].itemId, first.id)
  assert.equal((await maker('read', { id: inbox.notifications[0].id })).unread, 1)
  assert.equal((await maker('get', { id: first.id })).comments.length, 1)
  await maker('issue.save', { id: first.id, version: 2, status: 'done' })
  assert.equal((await host('issue.save', { id: next.id, version: 1, status: 'done' })).details.status, 'done')
  assert.equal((await maker('search', { projectId: project.id, assignee: me.id, status: 'done' })).items.length, 1)
  const own = await host('library.create', { title: '私人' })
  const privateProject = await host('project.save', { libraryId: own.id, title: '私人', key: 'PR' })
  await denied(host('issue.save', { projectId: privateProject.id, title: '隐藏任务', assignee: me.id }), 403)
  await denied(host('issue.save', { projectId: privateProject.id, title: '隐藏任务', dependsOn: [first.id] }), 400)
})

import { check, choice, requireAccess, textBody, word } from './common.js'

export const phases = ['draft', 'testing', 'validated', 'dropped']
export const states = ['backlog', 'todo', 'in_progress', 'blocked', 'done']
export const priorities = ['low', 'medium', 'high', 'urgent']

function ids(value) {
  check(Array.isArray(value) && value.length <= 40, '最多可关联 40 条记录')
  return [...new Set(value.map((id) => word(id, '关联编号')))]
}

function date(value) {
  if (value === null || value === '') return null
  check(
    typeof value === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 10) === value,
    '请填写有效的截止日期',
  )
  return value
}

function dimension(value) {
  check(Number.isInteger(value) && value >= 1 && value <= 5, '评分应为 1 到 5 的整数')
  return value
}

function project(ws, me, input, old) {
  const libraryId = old?.libraryId ?? input.libraryId
  ws.library(me, libraryId, 'edit')
  const identifier = old?.identifier ?? word(input.key, '项目代号', 10).toUpperCase()
  check(/^[A-Z][A-Z0-9]{1,9}$/.test(identifier), '代号以字母开头，含 2–10 位字母或数字')
  check(old || !ws.db.one('SELECT id FROM items WHERE identifier=?', identifier), '项目代号不可用，请更换', 409)
  return ws.save(me, 'project', {
    old,
    identifier,
    libraryId,
    title: input.title ?? old?.title,
    body: input.body ?? old?.body,
  })
}

// All links stay inside one ACL boundary. The original document revision is part of the evidence.
function idea(ws, me, input, old) {
  const libraryId = old?.libraryId ?? input.libraryId
  ws.library(me, libraryId, 'edit')
  const before = old?.details ?? {}
  check(!before.issueId, '已转为任务，请在关联任务中跟进', 409)
  const sources =
    input.sourceIds === undefined
      ? (before.sources ?? [])
      : ids(input.sourceIds).map((id) => {
          const source = ws.item(me, id, 'view', 'doc')
          check(source.libraryId === libraryId, '请选择同一资料库的文档')
          const prior = before.sources?.find((s) => s.id === source.id)
          check(prior || !source.archived, '请选择未归档的文档')
          return prior ?? { id: source.id, version: source.version }
        })
  const details = { sources, status: choice(input.status ?? before.status ?? 'draft', phases) }
  for (const k of ['hypothesis', 'experiment', 'criteria', 'outcome'])
    details[k] = textBody(input[k] ?? before[k] ?? '', 30000)
  for (const k of ['impact', 'confidence', 'ease']) details[k] = dimension(input[k] ?? before[k] ?? 3)
  details.score = details.impact * details.confidence * details.ease
  if (details.status === 'validated') check(details.outcome.trim(), '请写下验证结果')
  return ws.save(me, 'idea', {
    old,
    libraryId,
    title: input.title ?? old?.title,
    body: input.body ?? old?.body,
    details,
  })
}

function validateLinks(ws, me, projectId, old, links, status) {
  const items = ids(links).map((id) => ws.item(me, id, 'view', 'issue'))
  for (const link of items) {
    check(link.projectId === projectId, '前置任务应属于同一项目')
    check(
      status !== 'done' || link.details.status === 'done',
      '请先完成前置任务 ' + link.identifier,
      409,
      'dependency',
    )
  }
  const result = [...new Set(items.map((item) => item.id))]
  if (old && result.length) {
    // UNION deduplicates visited nodes even when branches join again.
    const cycle = ws.db.one(
      'WITH RECURSIVE parents(id) AS (SELECT value FROM json_each(?) UNION ' +
        "SELECT d.value FROM parents p JOIN items i ON i.id=p.id, json_each(i.details,'$.dependsOn') d) " +
        'SELECT 1 FROM parents WHERE id=? LIMIT 1',
      JSON.stringify(result),
      old.id,
    )
    check(!cycle, '前置任务形成循环，请修改关联', 409, 'cycle')
  }
  return result
}

function issue(ws, me, input, old, ideaId = null) {
  const parent = ws.item(me, old?.projectId ?? input.projectId, 'edit', 'project')
  const { libraryId } = parent
  const before = old?.details ?? {}
  const assignee = input.assignee === undefined ? (before.assignee ?? null) : input.assignee || null
  if (assignee) {
    const member = ws.db.member(assignee)
    check(member, '请选择有效的负责人')
    const access = ws.libraries(member).find((l) => l.id === libraryId)?.access
    requireAccess(access === 'edit' || access === 'owner')
  }
  const status = choice(input.status ?? before.status ?? 'todo', states)
  const priority = choice(input.priority ?? before.priority ?? 'medium', priorities)
  const due = date(input.due === undefined ? (before.due ?? null) : input.due)
  const dependsOn = validateLinks(ws, me, parent.id, old, input.dependsOn ?? before.dependsOn ?? [], status)
  const identifier =
    old?.identifier ??
    parent.identifier +
      '-' +
      ws.db.one("SELECT count(*)+1 AS seq FROM items WHERE kind='issue' AND projectId=?", parent.id).seq
  const details = { status, priority, assignee, due, dependsOn, ideaId: before.ideaId ?? ideaId }
  const item = ws.save(me, 'issue', {
    old,
    libraryId,
    projectId: parent.id,
    identifier,
    details,
    title: input.title ?? old?.title,
    body: input.body ?? old?.body,
  })
  if (assignee !== before.assignee) {
    ws.db.run("DELETE FROM notifications WHERE itemId=? AND kind='assignment'", item.id)
    if (assignee) ws.notify(me, assignee, item, 'assignment')
  }
  return item
}

// Store.dispatch runs this in one SQLite transaction. A retry returns the first issue.
function convert(ws, me, input, old) {
  const p = ws.item(me, input.projectId, 'edit', 'project')
  check(p.libraryId === old.libraryId, '请选择同一资料库的项目')
  const d = old.details
  check(d.status !== 'dropped', '请先恢复已搁置的方案', 409)
  const body = [
    ['问题', old.body],
    ['假设', d.hypothesis],
    ['验证方法', d.experiment],
    ['验收标准', d.criteria],
    ['验证结果', d.outcome],
  ]
    .filter(([, v]) => v.trim())
    .map(([key, v]) => '## ' + key + '\n\n' + v)
    .join('\n\n')
  const task = issue(
    ws,
    me,
    {
      projectId: p.id,
      title: old.title,
      body,
      assignee: input.assignee,
      priority: input.priority,
      due: input.due,
    },
    null,
    old.id,
  )
  ws.save(me, 'idea', {
    old,
    title: old.title,
    body: old.body,
    details: { ...d, status: 'converted', issueId: task.id },
  })
  return task
}

export function projectAction(ws, me, input, current) {
  const kind = input.op.split('.')[0]
  const old = input.id ? ws.item(me, input.id, 'edit', kind) : null
  if (input.op === 'idea.convert') {
    check(old, '请先选择方案')
    if (old.details.issueId) return ws.item(me, old.details.issueId, 'view', 'issue')
  }
  if (old) current(old, input.version)
  switch (input.op) {
    case 'project.save':
      return project(ws, me, input, old)
    case 'idea.save':
      return idea(ws, me, input, old)
    case 'issue.save':
      return issue(ws, me, input, old)
    case 'idea.convert':
      return convert(ws, me, input, old)
  }
}

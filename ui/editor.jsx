import { useRef, useState } from 'react'
import {
  Button,
  Input,
  Search,
  Small,
  Dialog,
  Confirm,
  Field,
  Pick,
  Tag,
  ErrorLine,
  call,
  useAction,
  roles,
  states,
  priorities,
  kinds,
  phases,
  pairs,
  Avatar,
  member,
  when,
} from './common.jsx'

const permissionOptions = Object.fromEntries(Object.entries(roles).filter(([name]) => name !== 'owner'))
function Footer({ busy, close, submit, form = 'ye-edit', error }) {
  return (
    <div className="ye-between ye-footer">
      <ErrorLine error={error} />
      <span className="ye-grow" />
      <Button disabled={busy} onClick={close}>
        取消
      </Button>
      <Button variant="primary" form={form} type="submit" disabled={busy}>
        {busy ? '保存中…' : submit}
      </Button>
    </div>
  )
}

export function LibraryDialog({ team, initial, close, refresh, navigate }) {
  const [title, setTitle] = useState(initial?.title || '')
  const [teamRole, setRole] = useState(initial?.teamRole || 'none')
  const [grants, setGrants] = useState(initial?.grants || {})
  const [memberSearch, setMemberSearch] = useState('')
  const [recipient, setRecipient] = useState('')
  const [transferring, setTransfer] = useState(false)
  const { run, error, busy } = useAction()
  const others = team.members.filter((m) => m.id !== team.me.id)
  // Search narrows the list only. Saving and ownership transfer use every eligible member.
  const query = memberSearch
    .trim()
    .replace(/^[@＠]/, '')
    .toLowerCase()
  const matches = others.filter((m) => m.name.toLowerCase().includes(query))
  const editors = others.filter((m) => initial?.editors.includes(m.id))
  const save = (e) => {
    e.preventDefault()
    run(async () => {
      const valid = Object.fromEntries(others.filter((m) => grants[m.id]).map((m) => [m.id, grants[m.id]]))
      const result = await call(initial ? 'library.share' : 'library.create', {
        title,
        teamRole,
        grants: valid,
        id: initial?.id,
        version: initial?.version,
      })
      await refresh()
      navigate('doc', result.id)
    })
  }
  return (
    <Dialog
      title={initial ? '管理资料库权限' : '新建资料库'}
      busy={busy}
      close={close}
      footer={<Footer {...{ busy, close, error }} submit={initial ? '保存权限' : '创建资料库'} />}
    >
      <form className="ye-stack" id="ye-edit" onSubmit={save}>
        <Field name="资料库名称">
          <Input
            required
            data-modal-autofocus
            maxLength={80}
            value={title}
            aria-label="资料库名称"
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如，产品设计资料"
          />
        </Field>
        <Field name="团队默认权限" hint="文档、方案和项目共用这些权限。单独设置优先。">
          <Pick
            label="团队默认权限"
            items={{ ...permissionOptions, none: '仅自己和指定成员' }}
            value={teamRole}
            onChange={setRole}
          />
        </Field>
        <div>
          <h3>指定成员</h3>
          {others.length > 0 && (
            <div className="ye-row">
              <div className="ye-grow">
                <Input
                  type="search"
                  className="ye-query"
                  icon={<Search size={16} />}
                  aria-label="搜索成员"
                  placeholder="搜索成员"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.preventDefault()
                  }}
                />
              </div>
              {memberSearch && (
                <Small type="button" onClick={() => setMemberSearch('')}>
                  清空搜索
                </Small>
              )}
            </div>
          )}
          {!query && (
            <div className="ye-line">
              <span className="ye-row">
                <Avatar name={team.me.name} />
                {team.me.name}（我）
              </span>
              <Tag>所有者</Tag>
            </div>
          )}
          {query && !matches.length && (
            <div className="ye-note" role="status">
              没有匹配的成员
            </div>
          )}
          {matches.map((m) => (
            <div key={m.id} className="ye-line">
              <span className="ye-row">
                <Avatar name={m.name} />
                {m.name}
              </span>
              <Pick
                label={m.name + ' 的权限'}
                items={{ '': '跟随团队 · ' + roles[teamRole], ...permissionOptions }}
                value={grants[m.id]}
                onChange={(v) => setGrants((previous) => ({ ...previous, [m.id]: v }))}
              />
            </div>
          ))}
        </div>
        {initial && (
          <details className="ye-choice">
            <summary>移交资料库</summary>
            {editors.length ? (
              <div className="ye-stack">
                <span className="ye-note">仅可移交给已保存的编辑者。请先保存权限变更。</span>
                <div className="ye-row">
                  <Pick
                    label="新所有者"
                    items={{ '': '选择编辑者', ...pairs(editors) }}
                    value={recipient}
                    onChange={setRecipient}
                  />
                  <Small variant="outline" disabled={!recipient} onClick={() => setTransfer(true)}>
                    移交
                  </Small>
                </div>
              </div>
            ) : (
              <span className="ye-note">请先授予其他成员编辑权限并保存。</span>
            )}
          </details>
        )}
      </form>
      {transferring && (
        <Confirm
          title={'将资料库移交给 @' + member(team, recipient) + '？'}
          description="你将保留编辑权限。新所有者可以更改所有成员的权限。未保存的修改会丢失。"
          submit="确认移交"
          close={() => setTransfer(false)}
          act={async () => {
            await call('library.transfer', { id: initial.id, version: initial.version, memberId: recipient })
            await refresh()
            close()
          }}
        />
      )}
    </Dialog>
  )
}

function Links({ rows, values, change, label }) {
  if (!rows.length) return null
  return (
    <details className="ye-choice">
      <summary>
        {label} · 已选 {values.length} 项
      </summary>
      <div>
        {rows.map((i) => (
          <label key={i.id} className="ye-row">
            <input
              type="checkbox"
              checked={values.includes(i.id)}
              onChange={(e) => change(e.target.checked ? [...values, i.id] : values.filter((id) => id !== i.id))}
            />
            {i.identifier && <span className="ye-note">{i.identifier}</span>}
            <span>{i.title}</span>
          </label>
        ))}
      </div>
    </details>
  )
}

const assignmentKeys = ['assignee', 'priority', 'due']
function Assignment({ team, lib, form, update }) {
  return (
    <div className="ye-three">
      <Field name="负责人">
        <Pick
          label="负责人"
          items={{ '': '未指派', ...pairs(team.members.filter((m) => lib.editors.includes(m.id))) }}
          value={form.assignee}
          onChange={(v) => update('assignee', v)}
        />
      </Field>
      <Field name="优先级">
        <Pick label="优先级" items={priorities} value={form.priority} onChange={(v) => update('priority', v)} />
      </Field>
      <Field name="截止日期">
        <Input
          type="date"
          aria-label="截止日期"
          value={form.due}
          onChange={(e) => update('due', e.target.value)}
        />
      </Field>
    </div>
  )
}

export function ConvertDialog({ item, team, lib, projects, selected, close, saved, create }) {
  const { run, error, busy } = useAction()
  const [form, setForm] = useState({ projectId: selected?.id, priority: 'medium', assignee: '', due: '' })
  const update = (key, v) => setForm((old) => ({ ...old, [key]: v }))
  const submit = (e) => {
    e.preventDefault()
    run(async () => saved(await call('idea.convert', { ...form, id: item.id, version: item.version })))
  }
  return (
    <Dialog
      title="转为项目任务"
      close={close}
      busy={busy}
      wide
      footer={projects.length > 0 && <Footer {...{ busy, close, error }} submit="创建关联任务" />}
    >
      <form id="ye-edit" onSubmit={submit} className="ye-stack">
        <strong>{item.title}</strong>
        {projects.length > 0 ? (
          <>
            <Field name="目标项目">
              <Pick
                label="目标项目"
                items={pairs(projects)}
                value={form.projectId}
                onChange={(v) => update('projectId', v)}
              />
            </Field>
            <Assignment {...{ team, lib, form, update }} />
            <div className="ye-note">任务会保留验证记录，并链接回这条方案。</div>
          </>
        ) : (
          <>
            <span>请先在当前资料库中创建项目。</span>
            <Button variant="primary" onClick={() => create('project', { thenConvert: item })}>
              新建项目
            </Button>
          </>
        )}
      </form>
    </Dialog>
  )
}

const experimentFields = [
  ['hypothesis', '改进假设', '你预计什么改变会带来改善？'],
  ['experiment', '验证方法', '对照方案、样本和步骤'],
  ['criteria', '验收标准', '可观察或量化的目标'],
  ['outcome', '验证结果', '实测数据、结论和下一步'],
]
const dimensions = [
  ['impact', '影响力'],
  ['confidence', '把握程度'],
  ['ease', '可行性'],
]
function Experiment({ form, update, rows }) {
  const scores = { 1: '1', 2: '2', 3: '3', 4: '4', 5: '5' }
  return (
    <>
      <div className="ye-pair">
        {experimentFields.map(([key, name, placeholder]) => (
          <Field name={name} key={key}>
            <textarea
              aria-label={name}
              className="ye-area"
              rows={3}
              maxLength={30000}
              required={key === 'outcome' && form.status === 'validated'}
              placeholder={placeholder}
              value={form[key]}
              onChange={(e) => update(key, e.target.value)}
            />
          </Field>
        ))}
      </div>
      <Links
        label="引用文档"
        rows={rows.filter((i) => i.kind === 'doc')}
        values={form.sourceIds}
        change={(v) => update('sourceIds', v)}
      />
      <div className="ye-three">
        {dimensions.map(([key, name]) => (
          <Field key={key} name={name}>
            <Pick label={name} value={form[key]} items={scores} onChange={(v) => update(key, Number(v))} />
          </Field>
        ))}
      </div>
      <span className="ye-note">三项评分相乘，当前为 {form.impact * form.confidence * form.ease} / 125 分。</span>
    </>
  )
}

function initialForm(item, kind, seed, selected) {
  const d = item?.details ?? {}
  return {
    title: item?.title ?? '',
    body: item?.body ?? '',
    key: item?.identifier ?? '',
    version: item?.version,
    status: d.status ?? (kind === 'idea' ? 'draft' : 'todo'),
    projectId: item?.projectId ?? selected?.id,
    assignee: d.assignee ?? '',
    priority: d.priority ?? 'medium',
    due: d.due ?? '',
    dependsOn: d.dependsOn ?? [],
    hypothesis: d.hypothesis ?? '',
    experiment: d.experiment ?? '',
    criteria: d.criteria ?? '',
    outcome: d.outcome ?? '',
    sourceIds: d.sources?.map((s) => s.id) ?? [],
    impact: d.impact ?? 3,
    confidence: d.confidence ?? 3,
    ease: d.ease ?? 3,
    ...seed,
  }
}

function LatestValues({ item, team, available }) {
  const d = item.details
  const displayName = (id) => {
    const row = available.find((i) => i.id === id)
    return row?.identifier || row?.title || '已归档'
  }
  let rows = []
  if (item.kind === 'issue')
    rows = [
      ['状态', states[d.status]],
      ['负责人', member(team, d.assignee)],
      ['优先级', priorities[d.priority]],
      ['截止日期', d.due || '未设置'],
      ['前置任务', d.dependsOn.map(displayName).join('、') || '无'],
    ]
  if (item.kind === 'idea')
    rows = [
      ['阶段', phases[d.status]],
      ...dimensions.map(([key, name]) => [name, d[key]]),
      ['引用文档', d.sources.map((s) => displayName(s.id) + ' · v' + s.version).join('、') || '无'],
      ...experimentFields.map(([key, name]) => [name, d[key] || '未填写']),
    ]
  return (
    <div className="ye-comparison">
      <strong>{item.title}</strong>
      {rows.map(([label, value]) => (
        <div key={label}>
          {label} · {value}
        </div>
      ))}
      <div>{item.body}</div>
    </div>
  )
}

export function ItemEditor({
  team,
  item,
  selected,
  lib,
  kind,
  seed,
  close,
  saved,
  available,
  thenConvert,
  setDialog,
  refresh,
}) {
  const { run, error, busy, setError } = useAction()
  const [form, setForm] = useState(() => initialForm(item, kind, seed, selected))
  const [latest, setLatest] = useState()
  const base = useRef(form)
  const formRef = useRef()
  const accept = (keepDraft) => {
    const current = initialForm(latest, kind, undefined, selected)
    const merged = { ...current }
    if (keepDraft) {
      // Only reapply fields edited here. A new server version may have changed
      // the assignee or status while this user was editing the description.
      for (const [key, value] of Object.entries(form)) {
        const original = base.current[key]
        const changed = Array.isArray(value)
          ? value.length !== original.length || value.some((id, i) => id !== original[i])
          : value !== original
        if (changed && key !== 'version') merged[key] = value
      }
    }
    base.current = current
    setForm(merged)
    setLatest()
    setError()
  }
  const update = (key, v) => setForm((old) => ({ ...old, [key]: v }))
  const doc = kind === 'doc',
    idea = kind === 'idea',
    project = kind === 'project',
    issue = kind === 'issue'
  const sourceName = seed?.source?.name || item?.details?.file?.name
  const label = idea
    ? '待解决的问题'
    : doc
      ? sourceName
        ? '协作笔记'
        : '正文'
      : project
        ? '项目目标'
        : '任务描述'
  const loadLatest = () =>
    run(async () => {
      const live = await call('get', { id: item.id })
      setLatest(live)
      formRef.current?.scrollIntoView({ block: 'start' })
    })
  const send = (e) => {
    e.preventDefault()
    if (latest) return
    run(async () => {
      const keys = doc
        ? []
        : project
          ? ['key']
          : issue
            ? ['projectId', 'status', 'dependsOn', ...assignmentKeys]
            : [
                'status',
                'sourceIds',
                'hypothesis',
                'experiment',
                'criteria',
                'outcome',
                'impact',
                'confidence',
                'ease',
              ]
      const args = { id: item?.id, version: form.version, title: form.title, body: form.body }
      if (!item && doc && seed?.source) args.source = seed.source
      if (!item && !issue) args.libraryId = lib.id
      for (const key of keys) args[key] = form[key]
      const row = await call(kind + '.save', args)
      if (thenConvert) {
        await refresh()
        setDialog({ type: 'convert', item: thenConvert, selected: row, libraryId: thenConvert.libraryId })
      } else await saved(row)
    })
  }
  const title = (item ? '编辑' : '新建') + kinds[kind]
  return (
    <Dialog
      title={title}
      close={close}
      busy={busy}
      wide
      footer={
        error?.code === 'conflict' ? (
          <div className="ye-footer ye-between">
            <ErrorLine error={error} />
            <Button onClick={loadLatest} variant="outline">
              对比最新版
            </Button>
          </div>
        ) : latest ? (
          <div className="ye-footer ye-between">
            <span className="ye-note">保留草稿时，未改动的字段会自动更新。</span>
            <Button onClick={close}>取消</Button>
          </div>
        ) : (
          <Footer busy={busy} close={close} error={error} submit={'保存' + kinds[kind]} />
        )
      }
    >
      <form ref={formRef} id="ye-edit" className="ye-stack" onSubmit={send}>
        {latest && (
          <section className="ye-panel ye-stack">
            <strong>
              {member(team, latest.updatedBy)} 在 {when(latest.updatedAt)} 保存了 v{latest.version}
            </strong>
            <LatestValues item={latest} team={team} available={available} />
            <div className="ye-row ye-wrap">
              <Small type="button" onClick={() => accept(false)}>
                采用最新版
              </Small>
              <Small type="button" variant="outline" onClick={() => accept(true)}>
                保留我的草稿继续编辑
              </Small>
            </div>
          </section>
        )}
        <div className="ye-note">
          {lib.title} {issue && ' / ' + selected?.title} {item && ' · v' + form.version}
        </div>
        {sourceName && (
          <div className="ye-panel">
            原件 · {sourceName}
            <p className="ye-note">协作笔记可编辑，原件将保留。</p>
          </div>
        )}
        <div className="ye-row ye-topfields">
          <Field name="标题">
            <Input
              aria-label="标题"
              placeholder={'输入' + kinds[kind] + '标题'}
              data-modal-autofocus
              required
              maxLength={180}
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
            />
          </Field>
          {project && (
            <Field name="项目代号">
              <Input
                aria-label="项目代号"
                placeholder="例如 QC"
                required
                disabled={Boolean(item)}
                minLength={2}
                maxLength={10}
                value={form.key}
                onChange={(e) => update('key', e.target.value.toUpperCase())}
              />
            </Field>
          )}
          {(idea || issue) && (
            <Field name="状态">
              <Pick
                label="状态"
                value={form.status}
                items={
                  idea ? Object.fromEntries(Object.entries(phases).filter(([k]) => k !== 'converted')) : states
                }
                onChange={(v) => update('status', v)}
              />
            </Field>
          )}
        </div>
        <Field name={label}>
          <textarea
            aria-label={label}
            value={form.body}
            maxLength={500000}
            className={'ye-area' + (doc ? ' ye-document' : '')}
            rows={doc ? 14 : idea ? 2 : 5}
            placeholder={doc ? '支持 Markdown，按 ⌘ / Ctrl + Enter 保存' : '补充背景、目标或约束…'}
            onChange={(e) => update('body', e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault()
                e.currentTarget.form.requestSubmit()
              }
            }}
          />
        </Field>
        {idea && <Experiment {...{ form, update }} rows={available} />}
        {issue && (
          <>
            <Assignment {...{ team, lib, form, update }} />
            <Links
              rows={available.filter(
                (i) => i.kind === 'issue' && i.projectId === form.projectId && i.id !== item?.id,
              )}
              label="前置任务"
              values={form.dependsOn}
              change={(v) => update('dependsOn', v)}
            />
          </>
        )}
      </form>
    </Dialog>
  )
}

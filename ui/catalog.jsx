import { useEffect, useState, useRef } from 'react'
import {
  Button,
  Small,
  Input,
  Search,
  Upload,
  Plus,
  Archive,
  Folder,
  Tasks,
  Light,
  Next,
  Send,
  Empty,
  Shield,
  Pick,
  Switcher,
  Badge,
  Avatar,
  ErrorLine,
  call,
  useAction,
  member,
  when,
  today,
  pairs,
  states,
  priorities,
  phases,
  roles,
} from './common.jsx'

export function Inbox({ team, jump, refresh, navigate }) {
  const [onlyUnread, setOnly] = useState(false)
  const { error, run } = useAction()
  const rows = team.notifications.filter((n) => !onlyUnread || !n.readAt)
  const open = (n) =>
    run(async () => {
      const item = await call('get', { id: n.itemId })
      if (!n.readAt) await call('read', { id: n.id })
      await refresh()
      jump(item)
    })
  return (
    <section className="ye-stack">
      <div className="ye-between">
        <h2>收件箱 · {team.unread} 条未读</h2>
        <label className="ye-row ye-note">
          <input type="checkbox" checked={onlyUnread} onChange={(e) => setOnly(e.target.checked)} />
          只看未读
        </label>
      </div>
      <ErrorLine error={error} />
      {rows.length ? (
        <div className="ye-list">
          {rows.map((n) => (
            <button className="ye-notification" key={n.id} onClick={() => open(n)}>
              <span className={'ye-dot ' + (n.readAt ? 'ye-read' : 'ye-new')} />
              <Avatar name={member(team, n.byId)} />
              <span className="ye-grow">
                <span className="ye-note">
                  {member(team, n.byId)} {n.kind === 'assignment' ? '将任务指派给你' : '提到了你'} · {n.identifier}{' '}
                  {n.title}
                </span>
                <span className="ye-snippet">{n.body || n.title}</span>
              </span>
              <span className="ye-note">{when(n.createdAt)}</span>
              <Next size={16} />
            </button>
          ))}
        </div>
      ) : (
        <Empty
          icon={Send}
          title={onlyUnread ? '未读消息已处理完' : '暂无消息'}
          description="同事 @ 你或指派任务后，消息会出现在这里。"
        />
      )}
    </section>
  )
}

function SearchBox({ page, search, setSearch }) {
  const name = { doc: '搜索标题或正文', idea: '搜索方案和验证结果', issue: '搜索任务或编号' }[page]
  return (
    <Input
      className="ye-search"
      type="search"
      icon={<Search size={16} />}
      aria-label={name}
      placeholder={name}
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      maxLength={200}
    />
  )
}

function ImportFile({ create }) {
  const input = useRef()
  const { error, run } = useAction()
  const read = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    run(async () => {
      if (file.size > 2000000 || !/\.(md|txt|markdown|csv)$/i.test(file.name))
        throw Error('请选择 2 MB 以内的 Markdown、TXT 或 CSV 文件。')
      const body = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
      if (body.length > 500000 || body.includes('\0')) throw Error('请导入不超过 50 万字的 UTF-8 文本。')
      create('doc', { seed: { title: file.name.replace(/\.[^.]+$/, '').slice(0, 180), body } })
    })
  }
  return (
    <>
      {error && <ErrorLine error={error} />}
      <input hidden ref={input} type="file" accept=".md,.markdown,.txt,.csv" onChange={read} />
      <Button variant="outline" icon={<Upload size={16} />} onClick={() => input.current?.click()}>
        导入文本
      </Button>
    </>
  )
}

function ItemList({ team, rows, jump, page }) {
  return (
    <div className="ye-list">
      <div className="ye-doc-row ye-table-head">
        <span>{page === 'doc' ? '文档名称' : '方案名称'}</span>
        <span>{page === 'doc' ? '版本' : '阶段'}</span>
        <span>{page === 'doc' ? '评论' : '评分'}</span>
        <span>更新人</span>
        <span>最近更新</span>
      </div>
      {rows.map((i) => (
        <button key={i.id} className="ye-doc-row" onClick={() => jump(i)}>
          <span className="ye-row">
            {page === 'doc' ? <Folder size={17} /> : <Light size={17} />}
            <span className="ye-flex-title">
              <strong>{i.title}</strong>
              {i.excerpt && <span className="ye-note">{i.excerpt}</span>}
            </span>
          </span>
          <span>{page === 'doc' ? 'v' + i.version : <Badge status={i.status} />}</span>
          <span>{page === 'doc' ? i.commentCount : i.score}</span>
          <span className="ye-row">
            <Avatar name={member(team, i.updatedBy)} />
            <span>{member(team, i.updatedBy)}</span>
          </span>
          <span>{when(i.updatedAt)}</span>
        </button>
      ))}
    </div>
  )
}

function Priority({ value }) {
  return (
    <span className={'ye-priority ye-' + value} title={priorities[value] + '优先级'}>
      <span aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      {priorities[value]}
    </span>
  )
}

function Due({ row }) {
  return row.due ? (
    <span className={row.status !== 'done' && row.due < today() ? 'ye-late' : ''}>{row.due.slice(5)} 到期</span>
  ) : null
}

function IssueCard({ team, row, jump, canWrite }) {
  const name = member(team, row.assignee)
  return (
    <button
      className="ye-task"
      onClick={() => jump(row)}
      draggable={canWrite}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('application/x-teamspace-issue', row.id)
      }}
    >
      <span className="ye-between ye-note">
        <span>{row.identifier}</span>
        <Priority value={row.priority} />
      </span>
      <strong>{row.title}</strong>
      <span className="ye-between ye-note">
        <span className="ye-row ye-assignee">
          {row.assignee && <Avatar name={name} />}
          <span>{name}</span>
        </span>
        <Due row={row} />
      </span>
    </button>
  )
}

function Board({ rows, team, jump, create, canWrite, refresh, mode }) {
  const [target, setTarget] = useState('')
  const { error, run } = useAction()
  const move = (row, status) =>
    run(async () => {
      if (!row || row.status === status || !canWrite) return
      await call('issue.save', { id: row.id, version: row.version, status })
      await refresh()
    })
  return (
    <>
      <ErrorLine error={error} />
      {mode === 'board' ? (
        <div className="ye-board" aria-label="项目看板">
          {Object.entries(states).map(([state, name]) => {
            const column = rows.filter((i) => i.status === state)
            return (
              <section
                key={state}
                aria-label={name}
                className={'ye-col ye-' + state + (target === state ? ' ye-drag' : '')}
                onDragOver={(e) => {
                  if (canWrite && e.dataTransfer.types.includes('application/x-teamspace-issue')) {
                    e.preventDefault()
                    setTarget(state)
                  }
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setTarget('')
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  setTarget('')
                  move(
                    rows.find((i) => i.id === e.dataTransfer.getData('application/x-teamspace-issue')),
                    state,
                  )
                }}
              >
                <div className="ye-between ye-col-head">
                  <h3 className="ye-row">
                    <span className="ye-dot" />
                    {name}
                    <span className="ye-note">{column.length}</span>
                  </h3>
                  {canWrite && (
                    <Small
                      icon={Plus}
                      label={'在' + name + '中添加任务'}
                      onClick={() => create('issue', { seed: { status: state } })}
                    />
                  )}
                </div>
                {column.map((row) => (
                  <IssueCard key={row.id} {...{ team, row, jump, canWrite }} />
                ))}
              </section>
            )
          })}
        </div>
      ) : (
        <div className="ye-list">
          {rows.map((i) => (
            <div className="ye-issue-line" key={i.id}>
              <button className="ye-task-link" onClick={() => jump(i)}>
                <span className="ye-note">{i.identifier}</span>
                <strong>{i.title}</strong>
              </button>
              <Priority value={i.priority} />
              <span>{member(team, i.assignee)}</span>
              <span>
                <Due row={i} />
              </span>
              <Pick
                label={i.identifier + ' 状态'}
                className="ye-compact"
                items={states}
                disabled={!canWrite}
                value={i.status}
                onChange={(v) => move(i, v)}
              />
            </div>
          ))}
        </div>
      )}
    </>
  )
}

function ProjectView(props) {
  const { team, canWrite, rows, projects, selected, create, setProject, search, setSearch, jump } = props
  const [mode, setMode] = useState('board')
  const [who, setWho] = useState('')
  const [priority, setPriority] = useState('')
  const [status, setStatus] = useState('')
  const active = rows.filter(
    (i) =>
      (!who || who === i.assignee) && (!priority || priority === i.priority) && (!status || status === i.status),
  )
  const done = rows.filter((i) => i.status === 'done').length
  const addProject = (
    <Button variant={selected ? 'outline' : 'primary'} icon={<Plus size={16} />} onClick={() => create('project')}>
      新建项目
    </Button>
  )
  if (!selected)
    return (
      <Empty icon={Tasks} title="还没有项目" description="为一组任务创建项目，指派负责人并跟进进度。">
        {canWrite && addProject}
      </Empty>
    )
  return (
    <div className="ye-stack">
      <div className="ye-between ye-wrap">
        <div className="ye-row ye-project-picker">
          <Pick
            label="当前项目"
            value={selected.id}
            items={pairs(projects)}
            onChange={(v) => {
              setProject(v)
              setSearch('')
            }}
          />
          <Small label="项目详情" onClick={() => jump(selected)} icon={Next} />
          <span className="ye-note">
            {done} / {rows.length} 已完成
          </span>
        </div>
        <div className="ye-row">
          {canWrite && addProject}
          {canWrite && (
            <Button variant="primary" icon={<Plus size={16} />} onClick={() => create('issue')}>
              新建任务
            </Button>
          )}
        </div>
      </div>
      <div className="ye-between ye-wrap">
        <div className="ye-row ye-wrap ye-filters">
          <SearchBox {...props} />
          <Pick
            label="筛选负责人"
            value={who}
            items={{
              '': '所有负责人',
              [team.me.id]: '指派给我',
              ...pairs(team.members.filter((m) => m.id !== team.me.id)),
            }}
            onChange={setWho}
          />
          <Pick
            label="筛选优先级"
            value={priority}
            items={{ '': '全部优先级', ...priorities }}
            onChange={setPriority}
          />
          {mode === 'list' && (
            <Pick label="筛选状态" value={status} items={{ '': '所有状态', ...states }} onChange={setStatus} />
          )}
        </div>
        <Switcher
          label="项目视图"
          id="project"
          value={mode}
          onChange={(v) => {
            setMode(v)
            setStatus('')
          }}
          items={{ board: '看板', list: '列表' }}
        />
      </div>
      {active.length || (!rows.length && !search && mode === 'board') ? (
        <Board {...props} rows={active} mode={mode} />
      ) : (
        <Empty icon={Tasks} title="没有匹配的任务" description="更换搜索词或清除筛选条件。" />
      )}
    </div>
  )
}

export function Catalog(props) {
  const { page, search, setSearch, lib, team, create, canWrite, selected, available, ctx } = props
  const docs = page === 'doc'
  const [archived, setArchived] = useState(false)
  const [phase, setPhase] = useState('')
  const [sort, setSort] = useState('recent')
  const [data, setData] = useState()
  const [error, setError] = useState()
  const query = search.trim()
  const projectId = page === 'issue' ? selected?.id : undefined
  const remote = Boolean(query || archived || team.more)
  useEffect(() => {
    if (!remote) {
      setData()
      setError()
      return
    }
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const result = await call(
          'search',
          { kind: page, libraryId: lib.id, query, archived, projectId, limit: 1000 },
          controller.signal,
        )
        if (!controller.signal.aborted) {
          setData(result)
          setError()
        }
      } catch (e) {
        if (!controller.signal.aborted) {
          setError(e)
          setData()
        }
      }
    }, 200)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [team, query, archived, page, lib.id, projectId, remote])
  const rows = (remote ? data?.items || [] : available).filter(
    (i) => i.kind === page && (!projectId || i.projectId === projectId) && (!phase || phase === i.status),
  )
  if (sort === 'score') rows.sort((a, b) => b.score - a.score)
  if (sort === 'name') rows.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))
  if (page === 'issue')
    return (
      <>
        <ErrorLine error={error} />
        <ProjectView {...props} rows={rows} />
      </>
    )
  const emptyTitle = archived ? '没有归档文档' : docs ? '还没有文档' : '还没有创新方案'
  return (
    <div className="ye-stack">
      <div className="ye-between ye-wrap">
        <div className="ye-row ye-wrap ye-filters">
          <SearchBox {...props} />
          {!docs && (
            <Pick label="阶段筛选" value={phase} onChange={setPhase} items={{ '': '全部阶段', ...phases }} />
          )}
          <Pick
            label="排序"
            value={sort}
            onChange={setSort}
            items={{ recent: '最近更新', name: '按名称', ...(!docs ? { score: '评分优先' } : {}) }}
          />
          {docs && (
            <Small
              icon={Archive}
              aria-pressed={archived}
              onClick={() => {
                setArchived(!archived)
                setSearch('')
              }}
            >
              {archived ? '返回文档' : '已归档'}
            </Small>
          )}
        </div>
        {canWrite && !archived && (
          <div className="ye-row ye-wrap">
            {docs && <ImportFile create={create} />}
            <Button variant="primary" icon={<Plus size={16} />} onClick={() => create(page)}>
              {docs ? '新建文档' : '新建方案'}
            </Button>
          </div>
        )}
      </div>
      <ErrorLine error={error} />
      {remote && !data && !error ? (
        <div role="status" className="ye-note">
          正在检索…
        </div>
      ) : rows.length ? (
        <ItemList {...props} rows={rows} />
      ) : (
        <Empty
          icon={docs ? Folder : Light}
          title={query || phase ? '没有匹配的结果' : emptyTitle}
          description={
            query || phase
              ? '换个搜索词，或清除筛选条件。'
              : archived
                ? '归档文档可以随时恢复。'
                : docs
                  ? '从一份会议纪要、操作规程或实验记录开始。'
                  : '记录一个待解决的问题，引用资料，设计一次小试验。'
          }
        />
      )}
      {data?.more && <div className="ye-note">还有更多结果，请缩小搜索范围。</div>}
      <div className="ye-row ye-note ye-scope">
        <Shield size={14} />
        {lib.title} · {roles[lib.access]} · {rows.length} {docs ? '篇文档' : '条方案'}
      </div>
    </div>
  )
}

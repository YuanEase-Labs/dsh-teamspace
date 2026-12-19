import { Graph } from './knowledge.jsx'
import { useEffect, useRef, useState } from 'react'
import { Original } from './original.jsx'
import { MarkdownText } from '@deepseek-ai/dsh-client-ui-primitives/client'
import {
  Button,
  Input,
  Small,
  Tag,
  Dialog,
  Confirm,
  ErrorLine,
  Send,
  Edit,
  Link,
  Archive,
  Light,
  Chat,
  Clock,
  Download,
  Back,
  Pick,
  Avatar,
  Badge,
  useAction,
  call,
  member,
  when,
  kinds,
  roles,
  states,
  priorities,
  mayEdit,
  mayComment,
} from './common.jsx'

const labels = { code: { copyLabel: '复制', copiedLabel: '已复制' }, footnotes: '脚注' }
function DocumentText({ body }) {
  if (!body) return <div className="ye-note">暂无正文</div>
  // Do not resolve a collaborator's image links on the reader's network.
  const safe = body.replaceAll('![', '！[')
  return (
    <div
      className="ye-markdown"
      onClickCapture={(e) => {
        const href = e.target.closest?.('a')?.getAttribute('href')
        if (href && !/^(https?:|#)/i.test(href)) {
          e.preventDefault()
          e.stopPropagation()
        }
      }}
    >
      <MarkdownText labels={labels} text={safe} omitHtml />
    </div>
  )
}

function download(item) {
  const link = document.createElement('a')
  link.download = item.title.replace(/[/\\?%*:|"<>]/g, '_').slice(0, 120) + '.md'
  link.href = URL.createObjectURL(new Blob([item.body], { type: 'text/markdown;charset=utf-8' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 4000)
}

function Threads({ item, team, draft, setDraft, focus, update }) {
  const { run, busy, error } = useAction()
  const allowed = mayComment(item.access) && !item.archived
  const match = draft.match(/(?:^|\s)@([\p{L}\p{N}_-]*)$/u)
  const readers = team.libraries.find((l) => l.id === item.libraryId)?.readers ?? []
  const suggestions = match
    ? team.members
        .filter(
          (m) =>
            readers.includes(m.id) &&
            m.id !== team.me.id &&
            m.name.toLowerCase().startsWith(match[1].toLowerCase()),
        )
        .slice(0, 8)
    : []
  const post = () =>
    run(async () => {
      const body = draft.trim()
      if (!body) return
      await call('comment', { id: item.id, body })
      setDraft('')
      await update()
    })
  return (
    <section className="ye-thread">
      <h3>
        讨论 <span className="ye-note">{item.comments.length}</span>
      </h3>
      {item.comments.map((c) => (
        <div className="ye-comment" key={c.id}>
          <div className="ye-row">
            <Avatar name={member(team, c.byId)} />
            <strong>{member(team, c.byId)}</strong>
            <span className="ye-note">{when(c.createdAt)}</span>
          </div>
          <p>{c.body}</p>
        </div>
      ))}
      {!item.comments.length && <p className="ye-note">{allowed ? '输入 @ 提醒同事。' : '还没有评论。'}</p>}
      {allowed && (
        <div className="ye-composer">
          <textarea
            ref={focus}
            rows={3}
            aria-label="添加评论"
            maxLength={5000}
            disabled={busy}
            value={draft}
            placeholder="添加评论，@ 提醒成员"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) {
                e.preventDefault()
                post()
              }
            }}
          />
          {suggestions.length > 0 && (
            <div className="ye-row ye-wrap">
              {suggestions.map((m) => (
                <Small
                  key={m.id}
                  onClick={() => {
                    setDraft(draft.slice(0, draft.lastIndexOf('@')) + '@' + m.name + ' ')
                    focus.current?.focus()
                  }}
                >
                  @{m.name}
                </Small>
              ))}
            </div>
          )}
          <div className="ye-between">
            <Small
              label="提及成员"
              onClick={() => {
                setDraft(draft.trimEnd() + (draft.trim() ? ' ' : '') + '@')
                focus.current?.focus()
              }}
            >
              @
            </Small>
            <Small variant="primary" label="发送评论" disabled={busy || !draft.trim()} icon={Send} onClick={post}>
              发送
            </Small>
          </div>
        </div>
      )}
      <ErrorLine error={error} />
    </section>
  )
}

function activeSessions(ctx) {
  const { ids, byId } = ctx.sessions.list.getSnapshot()
  const archived = new Set(ctx.workspaces.list.getSnapshot().archivedSessionIds)
  return ids
    .map((id) => byId[id])
    .filter((s) => s && !s.blank && !s.parentId && s.origin !== 'subagent' && !archived.has(s.id))
}

function SessionPicker({ item, ctx, update, close }) {
  const [query, setQuery] = useState('')
  const { run, busy, error } = useAction()
  const choose = (s) =>
    run(async () => {
      await call('session.bind', { id: item.id, sessionId: s.id })
      await update()
      close()
    })
  const rows = activeSessions(ctx).filter((s) => s.displayTitle.toLowerCase().includes(query.toLowerCase()))
  return (
    <Dialog title="关联本机会话" close={close} busy={busy}>
      <div className="ye-stack">
        <span className="ye-note">团队只会看到你在跟进。会话标题和内容仅在本机可见。</span>
        <Input
          placeholder="搜索本机会话"
          data-modal-autofocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <ErrorLine error={error} />
        <div className="ye-choice-list">
          {rows.map((s) => (
            <button key={s.id} className="ye-line" onClick={() => choose(s)} disabled={busy}>
              <span className="ye-row">
                <Chat size={16} />
                <span>{s.displayTitle}</span>
              </span>
              <span className="ye-note">{when(s.updatedAt)}</span>
            </button>
          ))}
          {!rows.length && (
            <p className="ye-note">{query ? '没有匹配的会话。' : '暂无可关联的会话，先用 DSH 跟进这条任务。'}</p>
          )}
        </div>
      </div>
    </Dialog>
  )
}

function Sessions({ team, ctx, item, nudge, update, ask }) {
  const [picker, setPicker] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const own = item.bindings.find((b) => b.local)
  const local = own?.sessionId && activeSessions(ctx).find((s) => s.id === own.sessionId)
  const others = [...new Set(item.bindings.filter((b) => !b.local).map((b) => b.memberId))]
  const allowed = mayComment(item.access)
  const resume = () => ctx.uiWorkspace.openSession(local.id)
  return (
    <div className="ye-session-box ye-stack">
      <div className="ye-between">
        <h3>跟进会话</h3>
        {allowed && (
          <Small icon={Link} onClick={() => setPicker(true)}>
            {own ? '更换关联' : '关联本机会话'}
          </Small>
        )}
      </div>
      {own && (
        <div className="ye-stack ye-session">
          {local ? (
            <>
              <span className="ye-row">
                <Chat size={16} />
                <strong>{local.displayTitle}</strong>
              </span>
              <Button variant="primary" onClick={resume}>
                继续本机会话
              </Button>
            </>
          ) : (
            <p className="ye-note">本机会话已归档或不可用，可重新关联。</p>
          )}
          <Small onClick={() => setConfirm(true)}>解除关联</Small>
        </div>
      )}
      {others.map((id) => (
        <div key={id} className="ye-between">
          <span className="ye-row">
            <Avatar name={member(team, id)} />
            {id === team.me.id ? '我在另一台设备跟进' : member(team, id) + ' 正在跟进'}
          </span>
          {allowed && id !== team.me.id && (
            <Small variant="outline" onClick={() => nudge(id)}>
              催进度
            </Small>
          )}
        </div>
      ))}
      {item.details.assignee &&
        item.details.assignee !== team.me.id &&
        !others.includes(item.details.assignee) &&
        allowed &&
        team.libraries.find((l) => l.id === item.libraryId)?.readers.includes(item.details.assignee) && (
          <Small variant="outline" onClick={() => nudge(item.details.assignee)}>
            提醒负责人
          </Small>
        )}
      {!own && allowed && (
        <Button variant="outline" onClick={ask} icon={<Chat size={16} />}>
          用 DSH 跟进
        </Button>
      )}
      {!item.bindings.length && !allowed && <span className="ye-note">暂未关联会话</span>}
      {picker && <SessionPicker {...{ item, ctx, update }} close={() => setPicker(false)} />}
      {confirm && (
        <Confirm
          title="解除本机关联？"
          description="DSH 中的聊天记录会保留。"
          submit="解除关联"
          close={() => setConfirm(false)}
          act={async () => {
            await call('session.unbind', { id: item.id })
            await update()
          }}
        />
      )}
    </div>
  )
}

function InlineLink({ id, version, team, jump, fallback }) {
  const row = team.items.find((i) => i.id === id)
  return (
    <button className="ye-inline" onClick={() => jump(row || { id }, version)}>
      <Link size={14} />
      {row?.identifier} {row?.title || fallback}
      {version ? ' · v' + version : ''}
    </button>
  )
}

function Facts({ item, team, editable, jump, update, create, setDialog }) {
  const d = item.details
  const { run, busy, error } = useAction()
  const changeStatus = (status) =>
    run(async () => {
      await call('issue.save', { id: item.id, version: item.version, status })
      await update()
    })
  if (item.kind === 'issue')
    return (
      <section className="ye-facts">
        <div className="ye-between">
          <span>状态</span>
          <Pick
            label="任务状态"
            items={states}
            value={d.status}
            disabled={!editable || busy}
            onChange={changeStatus}
          />
        </div>
        <div className="ye-between">
          <span>负责人</span>
          <strong>{member(team, d.assignee)}</strong>
        </div>
        <div className="ye-between">
          <span>优先级</span>
          <strong>{priorities[d.priority]}</strong>
        </div>
        <div className="ye-between">
          <span>截止日期</span>
          <strong>{d.due || '未设置'}</strong>
        </div>
        <ErrorLine error={error} />
      </section>
    )
  if (item.kind === 'idea')
    return (
      <section className="ye-facts">
        <div className="ye-between">
          <span>阶段</span>
          <Badge status={d.status} />
        </div>
        <div className="ye-between">
          <span>综合评分</span>
          <strong>{d.score} / 125</strong>
        </div>
        <div className="ye-note">
          影响力 {d.impact} × 把握程度 {d.confidence} × 可行性 {d.ease}
        </div>
        {d.issueId ? (
          <InlineLink {...{ team, jump }} id={d.issueId} fallback="查看关联任务" />
        ) : (
          editable &&
          d.status !== 'dropped' && (
            <Button
              variant="primary"
              onClick={() => setDialog({ type: 'convert', item, libraryId: item.libraryId })}
            >
              转为项目任务
            </Button>
          )
        )}
      </section>
    )
  return null
}

function Links({ item, team, jump, navigate }) {
  const d = item.details
  const open = (id, fallback) => <InlineLink key={id} {...{ team, jump, id, fallback }} />
  const linked = team.items.filter((i) => i.kind === 'issue' && i.projectId === item.id)
  if (item.kind === 'issue')
    return (
      <div className="ye-stack">
        {d.ideaId && (
          <div className="ye-references">
            <h3>来源方案</h3>
            {open(d.ideaId, '查看方案')}
          </div>
        )}
        {d.dependsOn?.length > 0 && (
          <div className="ye-references">
            <h3>前置任务</h3>
            {d.dependsOn.map((id) => open(id, '查看任务'))}
          </div>
        )}
      </div>
    )
  if (item.kind === 'project')
    return (
      <div className="ye-references">
        <h3>项目任务 · {linked.length}</h3>
        {linked.map((i) => (
          <div className="ye-between" key={i.id}>
            {open(i.id, '查看任务')}
            <Badge status={i.status} />
          </div>
        ))}
      </div>
    )
  if (item.kind === 'idea')
    return (
      <>
        {[
          ['hypothesis', '改进假设'],
          ['experiment', '验证方法'],
          ['criteria', '验收标准'],
          ['outcome', '验证结果'],
        ]
          .filter(([k]) => d[k])
          .map(([k, name]) => (
            <section key={k} className="ye-result">
              <h3>{name}</h3>
              <DocumentText body={d[k]} />
            </section>
          ))}
        {d.sources.length > 0 && (
          <section className="ye-references">
            <h3>引用文档</h3>
            {d.sources.map((s) => (
              <InlineLink {...s} key={s.id} {...{ team, jump }} fallback="查看引用版本" />
            ))}
          </section>
        )}
      </>
    )
  return null
}

function Revisions({ item, team, close, jump }) {
  return (
    <Dialog title="版本历史" close={close}>
      <div className="ye-choice-list">
        {item.history.map((v, i) => (
          <button
            key={v.version}
            className="ye-line"
            onClick={() => {
              close()
              jump(item, i ? v.version : undefined, true)
            }}
          >
            <span className="ye-row">
              <strong>v{v.version}</strong>
              {member(team, v.updatedBy)}
              {!i && <Tag tone="success">当前版本</Tag>}
            </span>
            <span className="ye-note">{when(v.updatedAt)}</span>
          </button>
        ))}
      </div>
    </Dialog>
  )
}

export function Detail(props) {
  const { ctx, team, refresh, jump, back, create, target, setDialog } = props
  const [item, setItem] = useState()
  const [message, setMessage] = useState()
  const [graph, setGraph] = useState(false)
  const [history, setHistory] = useState(false)
  const [confirmation, setConfirmation] = useState()
  const [draft, setDraft] = useState('')
  const focus = useRef()
  const serial = useRef(0)
  const update = async () => {
    const request = ++serial.current
    try {
      const data = await call('get', { id: target.id, version: target.version })
      if (request === serial.current) {
        setItem(data)
        setMessage()
      }
    } catch (e) {
      if (request === serial.current) {
        setMessage(e)
        if ([401, 403, 404].includes(e.status)) setItem()
      }
    }
  }
  useEffect(() => {
    update()
    return () => {
      serial.current++
    }
  }, [target, team])
  const nudge = (id) => {
    setDraft(
      (prev) =>
        (prev.trimEnd() ? prev.trimEnd() + '\n' : '') +
        '@' +
        member(team, id) +
        ' 请更新一下进度，有需要协助的地方吗？',
    )
    focus.current?.focus()
  }
  const ask = () => {
    const request = {
      doc: '请概括要点，标出待验证的信息。',
      idea: '请评估方案，给出下一轮验证计划。',
      issue: '请先用 teamspace_bind 把当前会话关联到此任务，再梳理下一步和阻碍。',
      project: '请整理未完成的任务和阻碍。',
    }[item.kind]
    ctx.uiWorkspace.startSession(undefined, {
      prompt: '请用 teamspace_read 读取团队空间中的 ' + (item.identifier || item.id) + '。' + request,
      whenDraftExists: 'append',
    })
  }
  const top = (
    <Small icon={Back} onClick={back}>
      返回
    </Small>
  )
  if (!item)
    return (
      <div className="ye-stack">
        {top}
        {message ? <ErrorLine error={message} /> : <span role="status">正在读取…</span>}
      </div>
    )
  const doc = item.kind === 'doc',
    idea = item.kind === 'idea',
    issue = item.kind === 'issue'
  const historic = target.version !== undefined && item.history[0]?.version !== target.version
  const editable = mayEdit(item.access) && !item.archived && !historic && !(idea && item.details.issueId)
  const restore = async () => {
    await call('doc.restore', { id: item.id, version: item.history[0].version, restoreVersion: target.version })
    await refresh()
    jump(item, undefined, true)
  }
  const archive = async () => {
    await call('archive', { id: item.id, version: item.version, archived: !item.archived })
    await refresh()
    back()
  }
  return (
    <div className="ye-stack">
      <div className="ye-between ye-wrap">
        <div className="ye-row">
          {top}
          <span className="ye-note">
            {item.identifier || kinds[item.kind]} · v{item.version}
          </span>
          {!!item.archived && <Tag>已归档</Tag>}
        </div>
        <div className="ye-row ye-wrap ye-tools">
          {doc && <Small icon={Download} label="导出 Markdown" onClick={() => download(item)} />}
          {doc && (
            <Small icon={Clock} onClick={() => setHistory(true)}>
              版本历史
            </Small>
          )}
          {doc && !historic && mayEdit(item.access) && (
            <Small icon={Archive} onClick={() => setConfirmation('archive')}>
              {item.archived ? '移出归档' : '归档'}
            </Small>
          )}
          {!issue && !historic && !item.archived && (
            <Small icon={Chat} variant="outline" onClick={ask}>
              询问 DSH
            </Small>
          )}
          {editable && doc && (
            <Small
              variant="outline"
              icon={Light}
              onClick={() => create('idea', { seed: { sourceIds: [item.id] } })}
            >
              基于文档提方案
            </Small>
          )}
          {editable && (
            <Small icon={Edit} variant="primary" onClick={() => create(item.kind, { item })}>
              编辑{kinds[item.kind]}
            </Small>
          )}
        </div>
      </div>
      <ErrorLine error={message} />
      {historic && (
        <div className="ye-panel ye-between">
          <span>正在查看历史版本 v{item.version}</span>
          <div className="ye-row">
            <Small onClick={() => jump(item, undefined, true)}>查看最新版</Small>
            {!item.archived && mayEdit(item.access) && (
              <Small variant="outline" onClick={() => setConfirmation('restore')}>
                恢复此版本
              </Small>
            )}
          </div>
        </div>
      )}
      <div className="ye-detail">
        <article className="ye-article">
          <h2>{item.title}</h2>
          <div className="ye-note ye-row">
            <Avatar name={member(team, item.updatedBy)} />
            {member(team, item.updatedBy)} · {when(item.updatedAt)} 更新 · {roles[item.access]}
          </div>
          {target.hit && !historic && (
            <div className="ye-panel ye-stack">
              <div className="ye-between ye-wrap">
                <strong>
                  检索出处 · v{target.hit.version} · {target.hit.locator}
                </strong>
                {target.hit.version !== item.version && doc && (
                  <Small onClick={() => jump(item, target.hit.version)}>查看引用版本</Small>
                )}
              </div>
              {target.hit.version === item.version && <div className="ye-note">{target.hit.text}</div>}
            </div>
          )}
          {doc && item.details.file && <Original item={item} />}
          <DocumentText body={item.body} />
          <Links {...props} item={item} />
          {!item.archived && !historic && (
            <Small icon={Link} onClick={() => setGraph(true)}>
              知识图谱
            </Small>
          )}
          {graph && !item.archived && !historic && (
            <Graph item={item} team={team} jump={jump} close={() => setGraph(false)} />
          )}
        </article>
        <aside>
          <Facts {...props} {...{ item, editable, update }} />
          {issue && <Sessions {...{ ctx, item, team, nudge, ask, update }} />}
          <Threads {...{ item, team, update, focus, draft, setDraft }} />
        </aside>
      </div>
      {history && <Revisions {...{ item, team, jump }} close={() => setHistory(false)} />}
      {confirmation === 'restore' && (
        <Confirm
          title="恢复这个版本？"
          description="将复制所选内容生成一个新版本，保留全部历史。"
          submit="确认恢复"
          close={() => setConfirmation()}
          act={restore}
        />
      )}
      {confirmation === 'archive' && (
        <Confirm
          title={item.archived ? '恢复这篇文档？' : '将文档归档？'}
          description={
            item.archived ? '这篇文档会重新出现在文档列表中。' : '归档后暂时不能编辑，仍可从已归档列表找回。'
          }
          submit={item.archived ? '确认恢复' : '确认归档'}
          close={() => setConfirmation()}
          act={archive}
        />
      )}
    </div>
  )
}

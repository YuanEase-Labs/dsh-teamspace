import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Button,
  Small,
  Tag,
  Folder,
  Users,
  Settings,
  Light,
  Tasks,
  Send,
  Plus,
  Share,
  Refresh,
  ErrorLine,
  Empty,
  call,
  Pick,
  Avatar,
  pairs,
  pages,
  mayEdit,
} from './common.jsx'
import { subscribe } from './subscription.js'
import { readOverview } from './overview.js'
import { Welcome, ConnectionForm, SettingsDialog } from './setup.jsx'
import { LibraryDialog, ItemEditor, ConvertDialog } from './editor.jsx'
import { KnowledgeView } from './knowledge.jsx'
import { Catalog, Inbox } from './catalog.jsx'
import { Detail } from './detail.jsx'
import css from './space.css'
import catalogCss from './catalog.css'
import detailCss from './detail.css'

export const inject = ['slots', 'uiWorkspace', 'sessions', 'workspaces']

const id = 'yuanease-teamspace'
export function apply(ctx) {
  ctx.slots.inject('sidebar.panellist', () =>
    ctx.slots.register(
      {
        name: 'sidebar.panellist',
        id,
        order: 5,
        label: () => '团队空间',
      },
      SidebarIcon,
    ),
  )
  ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: id }, () => <Space ctx={ctx} />))
}

function SidebarIcon({ size }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const feed = subscribe({
      call,
      interval: 15000,
      load: async (_previous, _next, signal) => {
        const status = await call('status', {}, signal)
        return status.connected ? call('unread', {}, signal) : null
      },
      apply: (value) => setCount(value?.unread || 0),
      failed: () => setCount(0),
    })
    const visibility = () => feed.setVisible(!document.hidden && !document.querySelector('.ye-space'))
    const notify = (e) => setCount(e.detail)
    visibility()
    window.addEventListener('ye-space', visibility)
    window.addEventListener('ye-unread', notify)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      feed.close()
      window.removeEventListener('ye-space', visibility)
      window.removeEventListener('ye-unread', notify)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])
  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}>
      <Users size={size} />
      {count > 0 && (
        <span
          aria-label={count + ' 条未读'}
          style={{
            position: 'absolute',
            right: -2,
            top: -2,
            background: 'var(--dsw-alias-state-business-primary)',
            width: 6,
            height: 6,
            borderRadius: '50%',
          }}
        />
      )}
    </span>
  )
}

function Space({ ctx }) {
  const [status, setStatus] = useState()
  const [team, setTeam] = useState()
  const [error, setError] = useState()
  const watch = useRef()
  const refresh = useCallback((next) => watch.current?.refresh(next), [])
  useEffect(() => {
    const notify = (unread) => window.dispatchEvent(new CustomEvent('ye-unread', { detail: unread || 0 }))
    const feed = subscribe({
      call,
      interval: 6000,
      load: async (previous, next, signal) => {
        const state = next || (await call('status', {}, signal))
        signal.throwIfAborted()
        setStatus((old) => (JSON.stringify(old) === JSON.stringify(state) ? old : state))
        return state.connected ? readOverview(call, previous, signal) : null
      },
      apply: (value) => {
        setTeam(value)
        setError()
        notify(value?.unread)
      },
      failed: (error) => {
        setError(error)
        if ([401, 403].includes(error.status)) {
          setTeam(null)
          notify(0)
        }
      },
    })
    watch.current = feed
    const visibility = () => feed.setVisible(!document.hidden)
    visibility()
    window.dispatchEvent(new Event('ye-space'))
    document.addEventListener('visibilitychange', visibility)
    return () => {
      watch.current = null
      feed.close()
      window.dispatchEvent(new Event('ye-space'))
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])
  return (
    <div className="ye-space">
      <style>{css + catalogCss + detailCss}</style>
      {error && !team ? (
        <div className="ye-welcome">
          <div className="ye-onboard">
            <h1>连接团队空间</h1>
            {status?.connected ? (
              <ConnectionForm {...{ status, error }} onReady={refresh} refresh={() => refresh()} />
            ) : (
              <>
                <ErrorLine error={error} />
                <Button onClick={() => refresh()}>重试</Button>
              </>
            )}
          </div>
        </div>
      ) : status && !status.connected ? (
        <Welcome status={status} onReady={refresh} />
      ) : team ? (
        <Dashboard
          key={[team.teamId, team.me.id, team.me.deviceId].join('/')}
          {...{ ctx, team, status, error, refresh }}
        />
      ) : (
        <div className="ye-empty" role="status">
          正在连接团队空间…
        </div>
      )}
    </div>
  )
}

const pageIcons = { doc: Folder, idea: Light, issue: Tasks, inbox: Send }
function Dashboard({ ctx, team, status, error, refresh }) {
  const [page, setPage] = useState('doc')
  const [libId, setLibrary] = useState()
  const [detail, setDetail] = useState()
  const [dialog, setDialog] = useState()
  const [project, setProject] = useState('')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [trail, setTrail] = useState([])
  const lib = team.libraries.find((l) => l.id === libId) || team.libraries[0]
  const openedKind = detail?.kind || team.items.find((i) => i.id === detail?.id)?.kind
  const activePage = openedKind === 'project' ? 'issue' : openedKind || (page === 'knowledge' ? 'doc' : page)
  const available = team.items.filter((i) => i.libraryId === lib?.id)
  const projects = available.filter((i) => i.kind === 'project')
  const selected = projects.find((p) => p.id === project) || projects[0]
  const canWrite = mayEdit(lib?.access)
  const close = () => setDialog()
  const jump = (target, version, replace = false) => {
    setNotice('')
    if (target.libraryId) setLibrary(target.libraryId)
    if (target.projectId) setProject(target.projectId)
    if (!replace) setTrail((prev) => [...prev, detail])
    setDetail({
      id: target.id,
      kind: target.kind,
      libraryId: target.libraryId,
      version,
      hit: target.citation
        ? { version: target.version, locator: target.locator, text: target.text, source: target.source }
        : undefined,
    })
    close()
  }
  const back = () => {
    if (trail.at(-1)?.libraryId) setLibrary(trail.at(-1).libraryId)
    setDetail(trail.at(-1))
    setTrail(trail.slice(0, -1))
  }
  function navigate(tab, newLib = lib?.id) {
    setNotice('')
    setPage(tab)
    setLibrary(newLib)
    setSearch('')
    setTrail([])
    setDetail()
    close()
  }
  const create = (kind, pageState = {}) => setDialog({ type: 'editor', kind, libraryId: lib?.id, ...pageState })
  const saved = async (item) => {
    close()
    await refresh()
    if (item.kind === 'project') {
      setProject(item.id)
      navigate('issue', item.libraryId)
    } else if (detail?.id === item.id) jump(item, undefined, true)
    else {
      if (item.kind === 'issue') setProject(item.projectId)
      if (dialog?.type === 'convert') {
        setPage('issue')
        setSearch('')
        setLibrary(item.libraryId)
        setTrail([])
        setDetail({ id: item.id, kind: item.kind, libraryId: item.libraryId })
      } else jump(item)
    }
  }
  const props = {
    ctx,
    team,
    status,
    lib,
    available,
    canWrite,
    projects,
    selected,
    page,
    search,
    setSearch,
    setProject,
    setDialog,
    create,
    close,
    refresh,
    jump,
    navigate,
    saved,
    back,
  }
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => setNotice(''), 3500)
      return () => clearTimeout(t)
    }
  }, [notice])
  const hidden = (id) => id && !team.libraries.some((l) => l.id === id)
  const revoked =
    hidden(libId) ||
    hidden(detail?.libraryId) ||
    hidden(dialog?.libraryId) ||
    (dialog?.type === 'library' &&
      dialog.libraryId &&
      !team.libraries.some((l) => l.id === dialog.libraryId && l.access === 'owner'))
  useEffect(() => {
    if (revoked) {
      navigate('doc')
      setNotice('对该资料库的访问权已变更。')
    }
  }, [revoked])
  // Suppress the editor, citations and permissions dialog in this render too.
  if (revoked) return null
  return (
    <div className="ye-shell">
      <header className="ye-head">
        <div className="ye-row ye-team-title">
          <h1 title={team.team}>{team.team}</h1>
          <span className="ye-state" title={status.host + ':' + status.port}>
            <span className={'ye-dot' + (error ? ' ye-off' : '')} />
            {error ? '连接中断' : status.hosting ? '本机托管' : '已连接'}
          </span>
        </div>
        <div className="ye-row ye-controls">
          <Small
            label="收件箱"
            icon={Send}
            onClick={() => navigate('inbox')}
            aria-pressed={page === 'inbox' && !detail}
          >
            收件箱
            {team.unread > 0 && <span className="ye-count">{team.unread}</span>}
          </Small>
          <Small label="成员与连接" variant="outline" icon={Users} onClick={() => setDialog({ type: 'settings' })}>
            {team.members.length} 人
          </Small>
          <span className="ye-row ye-user" title={'@' + team.me.name}>
            <Avatar name={team.me.name} />
            <span>{team.me.name}</span>
          </span>
        </div>
      </header>
      <div className="ye-nav">
        <nav aria-label="团队功能">
          {['doc', 'idea', 'issue'].map((tab) => {
            const Icon = pageIcons[tab]
            return (
              <button
                type="button"
                key={tab}
                aria-current={activePage === tab ? 'page' : undefined}
                onClick={() => navigate(tab)}
              >
                <Icon size={17} />
                {pages[tab]}
              </button>
            )
          })}
        </nav>
        <div className="ye-row ye-lib">
          {lib && (
            <>
              <Pick
                label="当前资料库"
                items={pairs(team.libraries)}
                value={lib.id}
                onChange={(id) => navigate(page === 'inbox' ? 'doc' : page, id)}
              />
              {lib.access === 'owner' ? (
                <Small
                  icon={Share}
                  label="管理资料库权限"
                  onClick={() => setDialog({ type: 'library', lib, libraryId: lib.id })}
                />
              ) : (
                <Tag>{{ view: '查看', comment: '评论', edit: '编辑' }[lib.access]}</Tag>
              )}
            </>
          )}
          <Small icon={Plus} label="新建资料库" onClick={() => setDialog({ type: 'library' })} />
        </div>
      </div>
      {error && (
        <div className="ye-row ye-warning">
          <ErrorLine error={error} />
          <Small onClick={() => refresh()} icon={Refresh}>
            重试
          </Small>
          <Small icon={Settings} onClick={() => setDialog({ type: 'settings', initial: 'connection' })}>
            连接设置
          </Small>
        </div>
      )}
      {notice && (
        <div role="status" className="ye-note">
          {notice}
        </div>
      )}
      {detail ? (
        <Detail key={detail.id + '-' + detail.version} {...props} target={detail} />
      ) : page === 'inbox' ? (
        <Inbox {...props} />
      ) : lib && page === 'knowledge' ? (
        <KnowledgeView key={lib.id} {...props} />
      ) : lib ? (
        <Catalog key={page + lib.id} {...props} />
      ) : (
        <Empty icon={Folder} title="还没有可用的资料库" description="创建一个资料库，或请同事为你开放访问权限。">
          <Button variant="primary" onClick={() => setDialog({ type: 'library' })}>
            新建资料库
          </Button>
        </Empty>
      )}
      {dialog?.type === 'settings' && <SettingsDialog {...props} onReady={refresh} initial={dialog.initial} />}
      {dialog?.type === 'library' && <LibraryDialog {...props} initial={dialog.lib} />}
      {dialog?.type === 'editor' && <ItemEditor {...props} {...dialog} />}
      {dialog?.type === 'convert' && <ConvertDialog {...props} {...dialog} />}
    </div>
  )
}

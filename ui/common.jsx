import { useRef, useState } from 'react'
import {
  Button,
  Input,
  Modal,
  Tag,
  SegmentedControl,
  IconFolderOpenOutlineRegular as Folder,
  IconLightOutlineRegular as Light,
  IconChecklistOutlineRegular as Tasks,
  IconUsersOutlineRegular as Users,
  IconNewChatOutlineRegular as Chat,
  IconSettingsOutlineRegular as Settings,
  IconPlusOutlineRegular as Plus,
  IconChevronLeftOutlineRegular as Back,
  IconChevronRightOutlineRegular as Next,
  IconUploadOutlineRegular as Upload,
  IconDownloadOutlineRegular as Download,
  IconCopyOutlineRegular as Copy,
  IconShieldOutlineRegular as Shield,
  IconSearchOutlineRegular as Search,
  IconLinkOutlineRegular as Link,
  IconEditOutlineRegular as Edit,
  IconClockOutlineRegular as Clock,
  IconCheckOutlineRegular as Check,
  IconFlatListOutlineRegular as List,
  IconRefreshOutlineRegular as Refresh,
  IconSendOutlineRegular as Send,
  IconArchiveOutlineRegular as Archive,
  IconDatabaseOutlineRegular as Database,
  IconShareOutlineRegular as Share,
} from '@deepseek-ai/dsh-client-ui-primitives/client'

export {
  Button,
  Input,
  Modal,
  Tag,
  Folder,
  Light,
  Tasks,
  Users,
  Chat,
  Settings,
  Plus,
  Back,
  Next,
  Upload,
  Download,
  Copy,
  Shield,
  Search,
  Link,
  Edit,
  Clock,
  Check,
  List,
  Refresh,
  Send,
  Archive,
  Database,
  Share,
}

export const roles = { none: '无权限', view: '可查看', comment: '可评论', edit: '可编辑', owner: '所有者' }
export const states = { backlog: '待规划', todo: '待开始', in_progress: '进行中', blocked: '受阻', done: '已完成' }
export const phases = {
  draft: '构思中',
  testing: '验证中',
  validated: '已验证',
  dropped: '已搁置',
  converted: '已转任务',
}
export const priorities = { urgent: '紧急', high: '高', medium: '中', low: '低' }
export const kinds = { doc: '文档', idea: '方案', project: '项目', issue: '任务' }
export const icons = { doc: Folder, idea: Light, project: List, issue: Tasks }
export const pages = { doc: '资料库', idea: '创新工坊', issue: '项目管理', inbox: '收件箱' }
export const mayEdit = (role) => role === 'edit' || role === 'owner'
export const mayComment = (role) => mayEdit(role) || role === 'comment'
export const member = (team, id) => (!id ? '未指派' : team.members.find((m) => m.id === id)?.name || '已离开成员')
export const pairs = (rows) => Object.fromEntries(rows.map((m) => [m.id, m.name ?? m.title]))
export const when = (ts) =>
  new Date(ts).toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
export const options = (data) => Object.entries(data).map(([value, label]) => ({ value, label }))
export const today = () => {
  const d = new Date()
  return new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export async function call(op, args = {}, signal) {
  const response = await fetch(new URL('./api/teamspace', document.baseURI), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...args, op }),
    signal,
    cache: 'no-store',
  })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data)
    throw Object.assign(Error(data?.error || '无法连接本机插件，请重新打开 DSH'), {
      code: data?.code,
      status: response.status,
    })
  return data
}

export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState()
  const running = useRef(false)
  async function run(fn) {
    if (running.current) return
    running.current = true
    setBusy(true)
    setError()
    try {
      return await fn()
    } catch (e) {
      setError(e)
    } finally {
      running.current = false
      setBusy(false)
    }
  }
  return { busy, error, setError, run }
}

export function ErrorLine({ error }) {
  return error ? (
    <div className="ye-error" role="alert">
      {error.message || String(error)}
    </div>
  ) : null
}

export function Field({ name, hint, children }) {
  return (
    <label className="ye-field">
      <span>{name}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  )
}

export function Pick({ label, items, value, onChange, className = '', ...props }) {
  return (
    <select
      className={'ye-select ' + className}
      aria-label={label}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      {...props}
    >
      {Object.entries(items).map(([key, name]) => (
        <option key={key} value={key}>
          {name}
        </option>
      ))}
    </select>
  )
}

export function Switcher({ label, items, value, onChange, id }) {
  return (
    <SegmentedControl label={label} id={'ye-' + id} value={value} onChange={onChange} options={options(items)} />
  )
}

export function Small({ icon: Icon, label, children, ...props }) {
  return (
    <Button size="sm" aria-label={label} title={label} icon={Icon && <Icon size={16} />} {...props}>
      {children}
    </Button>
  )
}

export function Badge({ status }) {
  const tone =
    {
      in_progress: 'info',
      testing: 'info',
      done: 'success',
      validated: 'success',
      blocked: 'danger',
      dropped: 'warning',
      converted: 'success',
    }[status] || 'neutral'
  return <Tag tone={tone}>{states[status] || phases[status] || status}</Tag>
}

export function Avatar({ name }) {
  return (
    <span aria-hidden="true" className="ye-avatar">
      {[...name][0]?.toUpperCase()}
    </span>
  )
}

export function Empty({ icon: Icon, title, description, children }) {
  return (
    <div className="ye-empty">
      <div className="ye-empty-icon">
        <Icon size={26} />
      </div>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {children && <div className="ye-row ye-center">{children}</div>}
    </div>
  )
}

export function Dialog({ title, children, close, footer, wide = false, busy = false, tone }) {
  return (
    <Modal
      open
      onClose={busy ? () => {} : close}
      closeLabel="关闭"
      title={title}
      tone={tone}
      className={'ye-dialog' + (wide ? ' ye-wide' : '')}
      contentClassName="ye-dialog-scroll"
      footer={footer}
    >
      {children}
    </Modal>
  )
}

export function Confirm({ title, description, submit, close, act }) {
  const { busy, error, run } = useAction()
  return (
    <Dialog
      title={title}
      close={close}
      busy={busy}
      tone="warning"
      footer={
        <>
          <Button onClick={close}>取消</Button>
          <Button
            variant="primary"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await act()
                close()
              })
            }
          >
            {submit}
          </Button>
        </>
      }
    >
      <div className="ye-stack">
        <div>{description}</div>
        <ErrorLine error={error} />
      </div>
    </Dialog>
  )
}

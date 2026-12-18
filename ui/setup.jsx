import { useState, useRef } from 'react'
import {
  Button,
  Input,
  Switcher,
  Field,
  Pick,
  Shield,
  ErrorLine,
  useAction,
  call,
  Users,
  Database,
  Copy,
  Refresh,
  Small,
  Dialog,
  Confirm,
  Tag,
  member,
  Avatar,
  when,
  Check,
} from './common.jsx'

function Address({ status, host, setHost, port, setPort }) {
  const addresses = status.addresses.map((ip) => [ip, ip === '127.0.0.1' ? ip + ' · 仅本机' : ip + ' · 内网'])
  return (
    <div className="ye-host-fields">
      <Field name="主机地址">
        {status.connected && !status.hosting ? (
          <Input aria-label="主机地址" value={host} onChange={(e) => setHost(e.target.value)} />
        ) : (
          <Pick label="主机地址" items={Object.fromEntries(addresses)} value={host} onChange={setHost} />
        )}
      </Field>
      <Field name="端口">
        <Input
          type="number"
          aria-label="端口"
          min="1024"
          max="65535"
          required
          value={port}
          onChange={(e) => setPort(e.target.value)}
        />
      </Field>
    </div>
  )
}

export function Welcome({ status, onReady }) {
  const [mode, setMode] = useState('create')
  const [host, setHost] = useState(status.addresses.find((ip) => ip !== '127.0.0.1') || '127.0.0.1')
  const [port, setPort] = useState(47821)
  const [invite, setInvite] = useState('')
  const [team, setTeam] = useState('')
  const [name, setName] = useState('')
  const [label, setLabel] = useState('')
  const { busy, error, setError, run } = useAction()
  const create = mode === 'create'
  const personal = !create && invite.trim().endsWith('~D')
  const submit = (e) => {
    e.preventDefault()
    run(async () => {
      const params = create ? { host, port: Number(port), team, name, label } : { invite, name, label }
      await onReady(await call(mode, params))
    })
  }
  return (
    <section className="ye-welcome">
      <div className="ye-onboard">
        <div className="ye-mark">
          <Users size={27} />
        </div>
        <h1>{create ? '创建团队空间' : '配对团队空间'}</h1>
        <p>{create ? '把文档、创新方案和项目留在团队内网。' : '向管理员获取配对码，或从自己的设备中生成。'}</p>
        <Switcher
          label="连接方式"
          id="join"
          value={mode}
          onChange={(v) => {
            setMode(v)
            setError()
          }}
          items={{ create: '在本机创建', join: '配对已有空间' }}
        />
        <form onSubmit={submit} className="ye-stack">
          {create ? (
            <Field name="空间名称">
              <Input
                aria-label="空间名称"
                placeholder="例如，产品研发组"
                value={team}
                required
                maxLength={60}
                onChange={(e) => setTeam(e.target.value)}
              />
            </Field>
          ) : (
            <Field name="配对码">
              <textarea
                aria-label="配对码"
                className="ye-area ye-code"
                rows={3}
                required
                value={invite}
                spellCheck={false}
                onChange={(e) => setInvite(e.target.value)}
                placeholder="粘贴完整配对码"
              />
            </Field>
          )}
          <div className="ye-pair">
            {!personal && (
              <Field name="成员名">
                <Input
                  aria-label="成员名"
                  placeholder="同事用它 @ 你"
                  value={name}
                  required
                  maxLength={32}
                  onChange={(e) => setName(e.target.value)}
                />
              </Field>
            )}
            <Field name="设备名">
              <Input
                aria-label="设备名"
                value={label}
                placeholder="例如，办公电脑"
                maxLength={50}
                onChange={(e) => setLabel(e.target.value)}
              />
            </Field>
          </div>
          {create && <Address {...{ status, host, setHost, port, setPort }} />}
          <ErrorLine error={error} />
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? '正在连接…' : create ? '创建空间' : personal ? '配对我的设备' : '加入空间'}
          </Button>
        </form>
        <div className="ye-note ye-row">
          <Shield size={15} />
          {create
            ? host === '127.0.0.1'
              ? '仅本机可用，之后可切换内网地址。'
              : '加密连接 · 其他成员连接时，请保持 DSH 运行。'
            : '仅使用来自可信成员的一次性配对码。'}
        </div>
      </div>
    </section>
  )
}

export function ConnectionForm({ status, onReady, refresh, error, lastMemberDevice = false }) {
  const [host, setHost] = useState(
    status.hosting && !status.addresses.includes(status.host) ? status.addresses[0] : status.host,
  )
  const [port, setPort] = useState(status.port)
  const action = useAction()
  const [confirm, setConfirm] = useState(false)
  return (
    <div className="ye-stack">
      <ErrorLine error={error} />
      <Address {...{ status, host, setHost, port, setPort }} />
      <div className="ye-note">
        {status.hosting ? '更换主机地址后，请通知成员更新连接。' : '更换地址时会核验原主机证书。'}
      </div>
      <div className="ye-row ye-wrap">
        {refresh && (
          <Button variant="outline" onClick={refresh} icon={<Refresh size={15} />}>
            重试
          </Button>
        )}
        {!status.hosting && <Button onClick={() => setConfirm(true)}>解除配对</Button>}
        <span className="ye-grow" />
        <Button
          variant="primary"
          disabled={action.busy}
          onClick={() => action.run(async () => onReady(await call('relocate', { host, port: Number(port) })))}
        >
          更新连接
        </Button>
      </div>
      <ErrorLine error={action.error} />
      {confirm && (
        <Confirm
          title="解除这台设备的配对？"
          submit="解除配对"
          close={() => setConfirm(false)}
          description={
            error
              ? '本机会话关联将被清除。若主机离线，请让管理员撤销本机的访问权。'
              : lastMemberDevice
                ? '这是你的最后一台设备。解除后将退出团队，重新加入需要重新授权。换机请先配对新设备。'
                : '本机关联会被清除。再次连接需要新的配对码。'
          }
          act={async () => onReady(await call('leave', { forget: Boolean(error) }))}
        />
      )}
    </div>
  )
}

function Invite({ team, status, refresh }) {
  const { run, error, busy } = useAction()
  const [code, setCode] = useState()
  const [copiedId, setCopiedId] = useState()
  const ref = useRef()
  const make = (personal) =>
    run(async () => {
      // A personal code grants the existing identity. Hide the previous code
      // immediately, even if generating the next invitation is slow or fails.
      setCode()
      const fresh = await call('invite', { personal })
      setCode({ ...fresh, personal })
      await refresh()
    })
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code.invite)
      setCopiedId(code.id)
    } catch {
      if (ref.current?.value === code.invite) ref.current.select()
    }
  }
  const cancel = (id) =>
    run(async () => {
      await call('cancelInvite', { id })
      if (code?.id === id) setCode()
      await refresh()
    })
  const active = !busy && code && team.invites.some((i) => i.id === code.id)
  const copied = active && code.id === copiedId
  return (
    <div className="ye-stack">
      {status.host === '127.0.0.1' && (
        <div className="ye-note">当前仅本机可连接。跨电脑协作请先在「连接」选择内网地址。</div>
      )}
      <div className="ye-row ye-wrap">
        {team.me.role === 'owner' && (
          <Button variant="primary" disabled={busy} onClick={() => make(false)} icon={<Users size={16} />}>
            邀请新成员
          </Button>
        )}
        <Button variant="outline" disabled={busy} onClick={() => make(true)}>
          配对我的其他设备
        </Button>
      </div>
      {busy && (
        <span className="ye-note" role="status">
          正在更新配对码…
        </span>
      )}
      {active && (
        <div className="ye-panel ye-stack">
          <div className="ye-between">
            <strong>{code.personal ? '仅限本人使用' : '新成员配对码'}</strong>
            <Small variant="outline" icon={copied ? Check : Copy} onClick={copy}>
              {copied ? '已复制' : '复制配对码'}
            </Small>
          </div>
          <textarea
            aria-label="一次性配对码"
            className="ye-area ye-code"
            ref={ref}
            spellCheck={false}
            rows={3}
            value={code.invite}
            readOnly
            onClick={(e) => e.currentTarget.select()}
          />
          <div className="ye-note">
            {code.personal ? '持码者将以你的身份访问空间，请勿转发。' : '请通过可信渠道发给一位成员。'}10
            分钟内有效，仅可用一次。
          </div>
        </div>
      )}
      <ErrorLine error={error} />
      {team.invites.length > 0 && (
        <div>
          <h3>待使用的配对码</h3>
          {team.invites.map((i) => (
            <div className="ye-line" key={i.id}>
              <span>
                {i.asMember ? '本人设备' : '新成员'} · {when(i.expires)} 到期
              </span>
              <Small label="撤销配对码" disabled={busy} onClick={() => cancel(i.id)}>
                撤销
              </Small>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function SettingsDialog({ team, status, close, refresh, onReady, initial = 'invite' }) {
  const [tab, setTab] = useState(initial)
  const [revoke, setRevoke] = useState()
  const owner = team.me.role === 'owner'
  const lastDevice = (id) => team.devices.filter((d) => d.memberId === id).length === 1
  const act = async () => {
    await call(
      revoke.device ? 'revokeDevice' : 'revoke',
      revoke.device ? { id: revoke.id } : { memberId: revoke.id },
    )
    await refresh()
  }
  return (
    <Dialog title="成员与连接" close={close}>
      <div className="ye-stack">
        <Switcher
          id="manage"
          label="管理空间"
          value={tab}
          onChange={setTab}
          items={{ invite: '配对', members: '成员', devices: '设备', connection: '连接' }}
        />
        {tab === 'invite' && <Invite {...{ team, status, refresh }} />}
        {tab === 'members' && (
          <div>
            {team.members.map((m) => (
              <div className="ye-line" key={m.id}>
                <div className="ye-row">
                  <Avatar name={m.name} />@{m.name}
                  {m.id === team.me.id && '（我）'}
                </div>
                {m.role === 'owner' ? (
                  <Tag tone="info">管理员</Tag>
                ) : owner ? (
                  <Small onClick={() => setRevoke(m)}>移出团队</Small>
                ) : (
                  <Tag>成员</Tag>
                )}
              </div>
            ))}
          </div>
        )}
        {tab === 'devices' && (
          <div>
            {team.devices.map((d) => (
              <div className="ye-line" key={d.id}>
                <div>
                  <strong>{d.label}</strong>
                  <div className="ye-note">
                    {member(team, d.memberId)} · {when(d.joined)} 加入
                  </div>
                </div>
                {d.id === team.me.deviceId ? (
                  <Tag tone="success">本机</Tag>
                ) : d.hosting ? (
                  <Tag>托管主机</Tag>
                ) : lastDevice(d.memberId) ? (
                  <span className="ye-note">最后一台设备 · 请从成员页移出</span>
                ) : (
                  <Small onClick={() => setRevoke({ ...d, device: true })}>撤销设备</Small>
                )}
              </div>
            ))}
          </div>
        )}
        {tab === 'connection' && (
          <>
            <div className="ye-row">
              <Database size={16} />
              {team.team}
              <Tag tone="success">{status.hosting ? '本机托管' : '已加密连接'}</Tag>
            </div>
            <ConnectionForm
              lastMemberDevice={!owner && lastDevice(team.me.id)}
              status={status}
              onReady={async (v) => {
                await onReady(v)
                close()
              }}
            />
          </>
        )}
      </div>
      {revoke && (
        <Confirm
          title={revoke.device ? '撤销「' + revoke.label + '」的访问权？' : '将 @' + revoke.name + ' 移出团队？'}
          description={
            revoke.device
              ? '该设备需重新配对，成员的其他设备仍可使用。'
              : '此人的所有设备将失去访问权。请先让对方移交资料库，否则原有的共享权限将被冻结。'
          }
          submit={revoke.device ? '撤销' : '移出团队'}
          act={act}
          close={() => setRevoke()}
        />
      )}
    </Dialog>
  )
}

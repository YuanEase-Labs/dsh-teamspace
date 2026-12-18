import { useState, useEffect } from 'react'
import { Button, Input, IconUsersOutlineRegular } from '@deepseek-ai/dsh-client-ui-primitives/client'
import css from './space.css'

export const inject = ['slots', 'uiWorkspace', 'sessions', 'workspaces']
export function apply(ctx) {
  const id = 'yuanease-teamspace'
  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist', id, order: 5, label: () => '团队空间'
  }, ({size}) => <IconUsersOutlineRegular size={size}/>))
  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main', key: id
  }, Space))
}

async function call(op, args = {}) {
  const r = await fetch(new URL('./api/teamspace', document.baseURI), {
    method:'POST', headers:{'Content-Type':'application/json'},body:JSON.stringify({...args,op})
  })
  if(!r.ok) throw Error('无法连接本机插件')
  return r.json()
}

function Space() {
  const [status, setStatus] = useState()
  useEffect(()=>{call('status').then(setStatus)},[])
  return <div className="ye-space">
    <style>{css}</style>
    <h1>团队空间</h1>
    {status && <><h2>创建团队空间</h2><Input placeholder="你的名字"/>
    <Button variant="primary">创建空间</Button><Button variant="outline">配对已有空间</Button></>}
  </div>
}

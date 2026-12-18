import { join } from 'node:path'
import { addresses, check, directory, endpoint, failure, handle, readSettings, saveSettings, word } from './common.js'
import { encodeInvite, readInvite, send, startHub } from './network.js'

export class Device {
  constructor(dir) {
    this.dir = directory(dir)
    this.file = join(dir,'device.json')
    this.hubDir = join(dir,'host')
    this.config = readSettings(this.file)
    this.busy = false
    this.hub = null
  }
  async open() {
    if (this.config?.hosting) {
      try { this.hub = await startHub({dir:this.hubDir, ...this.config.server}) }
      catch(e) { this.startError = failure(e) }
    }
    return this
  }
  save(config) {
    saveSettings(this.file,config)
    this.config = config
  }
  status() {
    return {connected:Boolean(this.config),hosting:Boolean(this.config?.hosting),
      team:this.config?.team,host:this.config?.server.host,port:this.config?.server.port,
      addresses:addresses(), problem:this.startError?.message}
  }
  async setup(input,signal) {
    check(!this.config && !this.busy,'这台电脑已配对或正在配对',409)
    this.busy = true
    try {
      const hosting = input.op==='create'
      let invite = input.invite
      if (hosting) {
        handle(input.name)
        const team = word(input.team,'空间名',60)
        const location = endpoint(input.host??'127.0.0.1',input.port??47821,true)
        check(addresses().includes(location.host),'请从这台电脑的内网地址中选择')
        this.hub = await startHub({dir:this.hubDir,team,...location})
        invite = this.hub.bootstrap().invite
      }
      const {host,port,cert,ticket} = readInvite(invite)
      const server = {host,port,cert}
      const device = await send(server,{op:'join',ticket,name:input.name,label:input.label},signal)
      this.save({...device,server,hosting})
      return this.status()
    } catch(e) {
      await this.close()
      throw e
    } finally {this.busy=false}
  }
  async request(input,signal) {
    check(input && typeof input==='object' && !Array.isArray(input) && typeof input.op==='string','请选择要执行的操作')
    if (input.op==='status') return this.status()
    if (input.op==='create'||input.op==='join') return this.setup(input,signal)
    const local = this.config
    check(local,'请先在团队空间创建或配对主机',409,'setup')
    if (this.startError) throw this.startError
    const result = await send({...local.server,token:local.token},input,signal)
    if(input.op==='invite') return encodeInvite(local.server,result,!!input.personal)
    return result
  }
  async close() {
    if(this.hub) {await this.hub.close(); this.hub=null}
  }
}

import { homedir } from 'node:os'
import { join } from 'node:path'
import { previewFile } from './files.js'
import { registerTools } from './tools.js'
import { Device } from './device.js'
import { check, errorBody } from './common.js'

export const name = 'yuanease-teamspace'
export const inject = ['tools', 'connection']
export async function apply(ctx, config = {}) {
  const root =
    config.directory ||
    process.env.DSH_TEAMSPACE_HOME ||
    join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'yuanease-teamspace')
  const device = await new Device(root).open()
  registerTools(ctx, device)
  ctx.effect(() => () => device.close(), 'Teamspace · close server')
  // Exact Connection routes run after DSH's owner-only authentication and origin checks.
  ctx.connection.fetch.register({
    path: '/api/teamspace',
    methods: ['POST'],
    requestBody: 'buffered',
    async fetch(request) {
      const headers = { 'Cache-Control': 'no-store' }
      try {
        check(request.headers.get('content-type') === 'application/json', '请求格式不正确', 415)
        const body = await request.json().catch(() => null)
        const value =
          body?.op === 'file.preview'
            ? await previewFile(device, ctx.get?.('officeKit'), body, request.signal)
            : await device.request(body, request.signal)
        return Response.json(value, { headers })
      } catch (e) {
        const { status, body } = errorBody(e)
        return Response.json(body, { status, headers })
      }
    },
  })
}

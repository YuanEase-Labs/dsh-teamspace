import { networkInterfaces } from 'node:os'
export const name = 'yuanease-teamspace'
export const inject = ['tools', 'connection']
export function apply(ctx) {
  ctx.connection.fetch.register({
    path: '/api/teamspace', methods: ['POST'], requestBody: 'buffered',
    async fetch(request) {
      const input = await request.json()
      if (input.op === 'status') return Response.json({ connected: false, addresses: Object.values(networkInterfaces()).flat().filter(n => n.family === 'IPv4').map(n => n.address) })
      return Response.json({error: 'Unknown action'}, {status:400})
    }
  })
}

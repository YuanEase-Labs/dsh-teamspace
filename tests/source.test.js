import test from 'node:test'
import assert from 'node:assert/strict'
import { team, denied } from './helpers.js'

const pdf = Buffer.from('%PDF-1.4\nTest document\n%%EOF\n').toString('base64')
const file = { name: '夹具检验表.pdf', data: pdf }
test('An immutable source follows document permissions, including the separate file and preview paths', async (t) => {
  const { host, join } = await team(t)
  const guest = await join('包工')
  const id = (await guest('overview')).me.id
  const lib = await host('library.create', { title: '检验图', grants: { [id]: 'view' } })
  const doc = await host('doc.save', { libraryId: lib.id, title: '原始记录', source: file, body: '检验标注' })
  assert.equal(doc.details.file.name, file.name)
  assert.equal(doc.details.file.extension, 'pdf')
  assert.ok(!JSON.stringify(doc).includes(pdf))
  assert.equal((await guest('file.read', { id: doc.id })).data, pdf)
  await denied(guest('file.preview', { id: doc.id, page: 1 }), 503)
  await denied(guest('doc.save', { id: doc.id, version: 1, source: file }), 403)
  await denied(host('doc.save', { id: doc.id, version: 1, source: file }), 409)
  await host('doc.save', { id: doc.id, version: 1, body: '标注已更新' })
  assert.equal((await guest('file.read', { id: doc.id })).data, pdf)
  assert.ok(!JSON.stringify(await guest.run('read', { id: doc.id })).includes(pdf))
  await host('library.share', { id: lib.id, version: 1, grants: {} })
  for (const op of ['file.read', 'file.info', 'file.preview'])
    await denied(guest(op, { id: doc.id, page: 1 }), 404)
})
test('Source names, formats, byte envelopes and signatures are checked before storage', async (t) => {
  const { host } = await team(t)
  const libraryId = (await host('overview')).libraries[0].id
  for (const source of [
    { name: '../../plan.pdf', data: pdf },
    { name: '证据.html', data: pdf },
    { name: '证据.pdf', data: 'not-base64' },
    { name: '证据.docx', data: pdf },
    { name: '证据.pdf', data: Buffer.from('unauthorized').toString('base64') },
  ])
    await denied(host('doc.save', { libraryId, title: '错误文件', source }), 400)
  assert.equal((await host('search', { query: '错误文件' })).items.length, 0)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { team, denied } from './helpers.js'

test('Private library ACL covers lookup, search, edits, history, comments, mentions and old notifications', async (t) => {
  const { host, join } = await team(t)
  const writer = await join('小王'),
    viewer = await join('小陈'),
    stranger = await join('小林')
  const w = (await writer('overview')).me.id,
    v = (await viewer('overview')).me.id
  const lib = await host('library.create', {
    title: '保密项目',
    teamRole: 'none',
    grants: { [w]: 'edit', [v]: 'view' },
  })
  const doc = await writer('doc.save', { libraryId: lib.id, title: '密封试验', body: '泄漏率复测，间隙 0.1 mm' })
  assert.equal((await viewer('search', { query: '泄漏率' })).items[0].id, doc.id)
  assert.equal((await stranger('search', { query: '泄漏率' })).items.length, 0)
  assert.ok(!JSON.stringify(await stranger('overview')).includes('保密项目'))
  await denied(stranger('get', { id: doc.id }), 404)
  await denied(viewer('doc.save', { id: doc.id, version: 1, title: '查看', body: '试图修改' }))
  await denied(viewer('comment', { id: doc.id, body: '试图评论' }))
  await denied(writer('library.share', { id: lib.id, version: 1, teamRole: 'edit' }))
  await denied(writer('comment', { id: doc.id, body: '@小林 这个数据不能公开' }))
  const mention = await writer('comment', { id: doc.id, body: '@小陈 请核对数据' })
  assert.equal((await viewer('inbox')).notifications[0].commentId, mention.id)
  assert.equal((await viewer('get', { id: doc.id })).comments[0].body, '@小陈 请核对数据')
  assert.equal((await stranger('inbox')).notifications.length, 0)
  await host('library.share', { id: lib.id, version: 1, teamRole: 'none', grants: { [w]: 'edit' } })
  assert.equal((await viewer('inbox')).notifications.length, 0)
  assert.equal((await viewer('search', { query: '密封' })).items.length, 0)
  await denied(viewer('get', { id: doc.id, version: 1 }), 404)
  await denied(viewer('comment', { id: doc.id, body: 'test' }), 404)
})

test('Stale edits conflict without losing either author or previously saved content', async (t) => {
  const { host, join } = await team(t)
  const member = await join('周工')
  const lib = (await member('overview')).libraries[0]
  assert.equal(lib.teamRole, 'edit')
  const doc = await host('doc.save', { libraryId: lib.id, title: '操作规程', body: '第一版' })
  await member('doc.save', { id: doc.id, version: 1, title: '操作规程', body: '第二版' })
  await denied(host('doc.save', { id: doc.id, version: 1, title: '覆盖', body: '覆盖' }), 409)
  const live = await host('get', { id: doc.id })
  assert.equal(live.body, '第二版')
  assert.equal(live.history.length, 2)
  assert.equal((await host('get', { id: doc.id, version: 1 })).body, '第一版')
  const restored = await host('doc.restore', { id: doc.id, version: 2, restoreVersion: 1 })
  assert.equal(restored.version, 3)
  assert.equal(restored.body, '第一版')
})

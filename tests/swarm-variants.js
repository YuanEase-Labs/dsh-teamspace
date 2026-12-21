import assert from 'node:assert/strict'

// Each operating scenario is exercised at ten sizes, after the common journey.
// Use dedicated test objects so the restart checks still refer to the workload.
export async function variant(index, { clients, ids, libraryId, projectId, file, task, denied, connect }) {
  const [admin, member] = clients
  const doc = () => admin('doc.save', { libraryId, title: '变更记录', body: '初版' })
  switch (index) {
    case 0: {
      const setup = await admin('issue.save', { projectId, title: '换型确认' })
      const release = await member('issue.save', { projectId, title: '开机', dependsOn: [setup.id] })
      await denied(member('issue.save', { id: release.id, version: 1, status: 'done' }), 409)
      await denied(admin('issue.save', { id: setup.id, version: 1, dependsOn: [release.id] }), 409)
      await admin('issue.save', { id: setup.id, version: 1, status: 'done' })
      await member('issue.save', { id: release.id, version: 1, status: 'done' })
      assert.equal((await admin('get', { id: release.id })).details.status, 'done')
      return 'dependencies'
    }
    case 1: {
      const item = await doc()
      await member('archive', { id: item.id, version: 1 })
      assert.ok((await admin('search', { archived: true })).items.some((i) => i.id === item.id))
      await denied(admin('comment', { id: item.id, body: '继续出库' }), 409)
      await admin('archive', { id: item.id, version: 1, archived: false })
      assert.ok((await member('search', { query: '变更记录' })).items.some((i) => i.id === item.id))
      return 'archive'
    }
    case 2: {
      const extra = await connect(ids.length)
      await extra('join', { ...(await member('invite', { personal: true })), label: 'tablet' })
      const me = (await extra('overview')).me
      assert.equal(me.id, ids[1])
      const binding = (await extra('get', { id: task.id })).bindings[0]
      assert.ok(!binding.local && !binding.sessionId)
      await member('revokeDevice', { id: me.deviceId })
      await denied(extra('overview'), 401)
      return 'second-device'
    }
    case 3: {
      const item = await doc()
      await member('doc.save', { id: item.id, body: '修订版', version: 1 })
      await denied(member('doc.restore', { id: item.id, restoreVersion: 1, version: 1 }), 409)
      await admin('doc.restore', { id: item.id, restoreVersion: 1, version: 2 })
      const restored = await member('get', { id: item.id })
      assert.equal(restored.body, '初版')
      assert.equal(restored.version, 3)
      return 'revisions'
    }
    case 4: {
      const lib = await admin('library.create', { title: '供应商报价', grants: { [ids[1]]: 'edit' } })
      const project = await member('project.save', { title: '询价', key: 'BY', libraryId: lib.id })
      const order = await admin('issue.save', { projectId: project.id, assignee: ids[1], title: '确认开票' })
      await admin('library.share', { id: lib.id, version: 1, grants: { [ids[1]]: 'view' } })
      assert.ok(!(await member('get', { id: order.id })).details.assignee)
      await denied(member('issue.save', { id: order.id, version: 2, status: 'done' }), 403)
      return 'downgrade'
    }
    case 5: {
      const idea = await admin('idea.save', {
        libraryId,
        title: '调整温升',
        status: 'testing',
        sourceIds: [file.id],
      })
      await denied(member('idea.save', { id: idea.id, version: 1, status: 'validated' }), 400)
      await member('idea.save', { id: idea.id, version: 1, status: 'validated', outcome: '两档通过' })
      const args = { id: idea.id, version: 2, projectId }
      const results = await Promise.all([admin('idea.convert', args), member('idea.convert', args)])
      assert.equal(results[0].id, results[1].id)
      assert.equal((await admin('get', { id: idea.id })).details.issueId, results[0].id)
      return 'concurrent-conversion'
    }
    case 6: {
      await denied(admin('comment', { id: task.id, body: '@member1 @unknownuser 处理' }), 400)
      const comment = await admin('comment', { id: task.id, body: '@member1 @member1 请回访' })
      const inbox = await member('inbox')
      assert.equal(inbox.notifications.filter((i) => i.commentId === comment.id).length, 1)
      assert.ok(!(await member('get', { id: task.id })).comments.some((c) => c.body.includes('unknownuser')))
      return 'deduplicated-mentions'
    }
    case 7: {
      const lib = await admin('library.create', { title: '交接清单', grants: { [ids[1]]: 'edit' } })
      const handoff = await admin('library.transfer', { id: lib.id, version: 1, memberId: ids[1] })
      await denied(admin('library.share', { id: lib.id, version: handoff.version }), 403)
      await member('library.share', { id: lib.id, version: handoff.version, grants: {} })
      assert.ok(!(await admin('overview')).libraries.some((item) => item.id === lib.id))
      return 'ownership-transfer'
    }
    case 8: {
      const shared = await member('invite', { personal: true })
      const before = await member('overview')
      await admin('cancelInvite', { id: before.invites[0].id })
      const after = await member('overview', { since: before.cursor })
      assert.equal(after.invites.length, 0)
      assert.notEqual(before.cursor, after.cursor)
      const other = await connect(ids.length)
      await denied(other('join', shared), 401)
      return 'cancel-invite'
    }
    case 9: {
      const personal = await member('invite', { personal: true })
      const pair = await Promise.all([connect(ids.length), connect(ids.length + 1)])
      const results = await Promise.allSettled(
        pair.map((call, i) => call('join', { ...personal, label: 'pad' + i })),
      )
      assert.equal(results.filter((x) => x.status === 'fulfilled').length, 1)
      assert.equal(results.find((x) => x.status === 'rejected').reason.status, 401)
      const active = pair[results.findIndex((x) => x.status === 'fulfilled')]
      await active('leave')
      assert.equal((await member('overview')).me.id, ids[1])
      return 'one-use-race'
    }
  }
  throw Error('unknown team scenario')
}

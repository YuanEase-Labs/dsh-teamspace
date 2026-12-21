import { check, uid } from './common.js'

// Cursors are volatile and scoped to one device. We never cache content or permissions
// for authorizing reads. Missing, evicted or pre-restart snapshots require a full reload.
export class Changes {
  constructor() {
    this.views = new Map()
    this.accessRevision = 0
  }
  view(me, libraries) {
    let view = this.views.get(me.deviceId)
    if (!view) {
      if (this.views.size >= 256) this.drop(this.views.values().next().value)
      view = {
        device: me.deviceId,
        member: me.id,
        owner: me.role === 'owner',
        listeners: new Set(),
        windows: new Map(),
      }
      this.views.set(me.deviceId, view)
    }
    view.libraries = new Set(libraries.map((l) => l.id))
    if (!view.cursor) {
      view.cursor = uid()
      if (view.windows.size >= 5) view.windows.delete(view.windows.keys().next().value)
      view.windows.set(view.cursor, new Set())
    }
    return view.cursor
  }
  since(me, cursor) {
    if (typeof cursor !== 'string') return
    const ids = this.views.get(me.deviceId)?.windows.get(cursor)
    return ids && [...ids]
  }
  drop(view) {
    this.views.delete(view.device)
    for (const notify of view.listeners) notify(true)
  }
  clear() {
    this.accessRevision++
    for (const view of this.views.values()) this.drop(view)
  }
  async wait(me, cursor, res) {
    const view = this.views.get(me.deviceId)
    if (!cursor || !view || view.cursor !== cursor || res.destroyed) return { changed: true }
    check(view.listeners.size < 4, '此设备的同步请求过多', 429, 'rate')
    return new Promise((resolve) => {
      const finish = (changed) => {
        clearTimeout(timer)
        res.off('close', cancel)
        view.listeners.delete(finish)
        resolve({ changed })
      }
      const cancel = () => finish(false)
      const timer = setTimeout(cancel, 8000)
      view.listeners.add(finish)
      res.once('close', cancel)
    })
  }
  mark(view, ids) {
    view.cursor = null
    for (const [key, changes] of view.windows) {
      for (const id of ids) changes.add(id)
      if (changes.size > 100) view.windows.delete(key)
    }
    for (const notify of view.listeners) notify(true)
  }
  item(libraryId, ...ids) {
    for (const view of this.views.values()) if (view.libraries.has(libraryId)) this.mark(view, ids)
  }
  member(memberId, includeOwner = false) {
    for (const view of this.views.values())
      if (view.member === memberId || (includeOwner && view.owner)) this.mark(view, [])
  }
  library(lib) {
    this.accessRevision++
    for (const view of this.views.values()) {
      if (view.libraries.has(lib.id) || view.member === lib.ownerId || lib.readers.includes(view.member))
        this.drop(view)
    }
  }
}

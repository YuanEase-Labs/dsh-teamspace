// UI pickers also need older projects, evidence and predecessor issues. Keep each response bounded.
export async function readOverview(call) {
  const first = await call('overview')
  if (!first.more) return first
  const rows = new Map(first.items.map((item) => [item.id, item]))
  const allowed = new Set(first.libraries.map((l) => l.id))
  let page = first
  let offset = page.items.length
  while (page.more) {
    page = await call('search', { limit: 1000, offset })
    const count = rows.size
    for (const item of page.items) if (allowed.has(item.libraryId)) rows.set(item.id, item)
    if (rows.size === count) break
    offset += page.items.length
  }
  return { ...first, items: [...rows.values()], more: false }
}

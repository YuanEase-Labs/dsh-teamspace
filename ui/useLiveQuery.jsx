import { useEffect, useRef, useState } from 'react'
import { call } from './common.jsx'
import { createQuery } from './subscription.js'

export function useLiveQuery(op, input, team, delay = 0) {
  // Deltas preserve the object identity of unaffected rows. A comment, binding
  // or extraction replaces its row even if the document version did not change.
  const item = op === 'get' ? team.items.find((row) => row.id === input.id) : undefined
  const libraries = item ? team.libraries.filter((lib) => lib.id === item.libraryId) : team.libraries
  const scope = libraries.map((lib) => [lib.id, lib.version, lib.access])
  const key = input
    ? JSON.stringify([op, input, team.teamId, team.me.deviceId, team.me.id, scope, Boolean(item)])
    : ''
  const job = useRef()
  const [state, set] = useState()
  useEffect(() => {
    if (!key) {
      set()
      return
    }
    const query = createQuery({
      delay,
      load: (signal) => call(op, input, signal),
      apply: (value) => set({ key, value }),
      failed: (error) =>
        set((previous) => ({
          key,
          error,
          value:
            op === 'get' && ![401, 403, 404].includes(error.status) && previous?.key === key
              ? previous.value
              : undefined,
        })),
    })
    job.current = query
    const visibility = () => (document.hidden ? query.pause() : query.notify())
    document.addEventListener('visibilitychange', visibility)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      query.close()
      job.current = null
    }
  }, [key, delay])
  const revision = item || team
  useEffect(() => {
    if (!document.hidden) job.current?.notify()
  }, [key, revision, delay])
  // Do not paint an old result even once after changing query or permissions.
  return { ...(state?.key === key ? state : {}), reload: () => job.current?.reload() }
}

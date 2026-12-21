import { Worker } from 'node:worker_threads'

// Queued work is persisted in the same commit as the document. A restart resumes pending files.
export function extractionQueue(store) {
  let active,
    closed = false,
    timer
  const run = () => {
    if (active || closed) return
    const next = store.one(
      "SELECT k.id,i.libraryId,i.title,i.identifier,json_extract(i.details,'$.file.extension') extension,o.bytes FROM kb_docs k JOIN items i ON i.id=k.id JOIN originals o ON o.itemId=k.id WHERE k.extraction='pending' ORDER BY k.rowid LIMIT 1",
    )
    if (!next) return
    let worker,
      done = false
    const finish = ({ status = 'failed', sections = [] } = {}) => {
      if (done || closed) return
      done = true
      clearTimeout(timer)
      worker?.terminate()
      active = null
      try {
        store.tx(() => {
          if (status === 'ready') store.workspace.knowledge.original(next, sections)
          store.run('UPDATE kb_docs SET extraction=? WHERE id=?', status, next.id)
        })
      } catch {
        try {
          store.run("UPDATE kb_docs SET extraction='failed' WHERE id=?", next.id)
        } catch {
          console.error('Teamspace: cannot persist extraction status')
          return
        }
      }
      store.changes.item(next.libraryId, next.id)
      setImmediate(run)
    }
    try {
      worker = new Worker(new URL('./extract.js', import.meta.url), {
        workerData: { bytes: next.bytes, extension: next.extension },
        env: {},
        execArgv: [],
        resourceLimits: { maxOldGenerationSizeMb: 192, maxYoungGenerationSizeMb: 32, stackSizeMb: 4 },
        stdout: true,
        stderr: true,
      })
      worker.stdout.resume()
      worker.stderr.resume()
      active = worker
      timer = setTimeout(() => finish(), 20000)
      worker.once('message', finish)
      worker.once('error', () => finish())
      worker.once('exit', () => finish())
    } catch {
      finish()
    }
  }
  return {
    run,
    async stop() {
      closed = true
      clearTimeout(timer)
      await active?.terminate()
    },
  }
}

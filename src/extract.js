// One short-lived worker per immutable source. It receives bytes, never a path or a URL.
import { parentPort, workerData } from 'node:worker_threads'
import { crc32 } from 'node:zlib'
import { SaxesParser } from 'saxes'
import yauzl from 'yauzl'

const maxXml = 24 * 1024 * 1024
const sections = []
let length = 0
function limit(ok) {
  if (!ok) throw Error('Invalid or oversized source')
}
function add(locator, value) {
  const text = value.replaceAll('\0', '').trim()
  if (!text) return
  length += text.length
  limit(length <= 750000 && sections.length < 10000)
  sections.push({ locator, text })
}

async function pdf(bytes) {
  const { getDocumentProxy } = await import('unpdf')
  const doc = await getDocumentProxy(bytes, {
    isEvalSupported: false,
    useSystemFonts: false,
    useWasm: false,
    disableFontFace: true,
    verbosity: 0,
    enableXfa: false,
  })
  try {
    limit(doc.numPages <= 600)
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i)
      const { items } = await page.getTextContent()
      add('第 ' + i + ' 页', items.map((item) => (item.str ?? '') + (item.hasEOL ? '\n' : '')).join(''))
      page.cleanup()
    }
  } finally {
    await doc.loadingTask.destroy()
  }
}
const local = (tag) => tag.name.split(':').at(-1)
function xml(value, open, text, close) {
  const parser = new SaxesParser()
  parser.on('doctype', () => limit(false))
  let depth = 0
  parser.on('opentag', (node) => {
    limit(++depth <= 128)
    open(local(node), node.attributes)
  })
  parser.on('text', text)
  parser.on('cdata', text)
  parser.on('closetag', (node) => {
    close(local(node))
    depth--
  })
  parser.write(value).close()
}
function paragraphs(value, flush, block = 'p') {
  let buf = '',
    active = false
  xml(
    value,
    (k) => {
      if (k === 't') active = true
      if (k === 'tab' || k === 'br') buf += ' '
    },
    (s) => {
      if (active) buf += s
    },
    (k) => {
      if (k === 't') active = false
      if (k === block) {
        flush(buf)
        buf = ''
      }
    },
  )
}
function sheet(value, strings, label) {
  let row = 0,
    col = '',
    type = '',
    reading = false,
    valueText = '',
    cells = []
  xml(
    value,
    (k, attrs) => {
      if (k === 'row') {
        row = Number(attrs.r) || row + 1
        cells = []
      }
      if (k === 'c') {
        type = attrs.t
        col = attrs.r?.match(/^[A-Z]+/)?.[0] ?? ''
        valueText = ''
      }
      if (k === 't' || k === 'v') reading = true
    },
    (s) => {
      if (reading) valueText += s
    },
    (k) => {
      if (k === 't' || k === 'v') reading = false
      if (k === 'c' && valueText) {
        const v = type === 's' ? strings[Number(valueText)] : valueText
        if (v) cells.push((col ? col + ' ' : '') + v)
      }
      if (k === 'row') add(label + ' · 第 ' + row + ' 行', cells.join(' | '))
    },
  )
}
// Presentation order and sheet names come from the document, never from ZIP order.
function labels(files, extension) {
  const slides = extension === 'pptx'
  const dir = slides ? 'ppt' : 'xl'
  const root = slides ? 'presentation.xml' : 'workbook.xml'
  const manifest = files.get(dir + '/' + root)
  const rels = files.get(dir + '/_rels/' + root + '.rels')
  if (!manifest && !rels) return null
  limit(manifest && rels)
  const paths = new Map(),
    result = new Map()
  const noop = () => {}
  xml(
    rels,
    (name, attrs) => {
      if (name === 'Relationship' && attrs.TargetMode !== 'External' && attrs.Target) {
        const path = attrs.Target.startsWith('/')
          ? attrs.Target.slice(1)
          : dir + '/' + attrs.Target.replace(/^\.\//, '')
        if (files.has(path)) paths.set(attrs.Id, path)
      }
    },
    noop,
    noop,
  )
  let index = 0
  xml(
    manifest,
    (name, attrs) => {
      if (name !== (slides ? 'sldId' : 'sheet')) return
      index++
      const path = paths.get(attrs['r:id'])
      if (path) result.set(path, slides ? '第 ' + index + ' 张' : attrs.name?.slice(0, 128) || '工作表 ' + index)
    },
    noop,
    noop,
  )
  limit(result.size > 0)
  return result
}
async function office(bytes, extension) {
  const file = await yauzl.fromBufferPromise(Buffer.from(bytes), {
    strictFileNames: true,
    validateEntrySizes: true,
  })
  const files = new Map()
  let total = 0
  const patterns = {
    docx: /^word\/document\.xml$/,
    pptx: /^ppt\/(?:slides\/slide\d+\.xml|presentation\.xml|_rels\/presentation\.xml\.rels)$/,
    xlsx: /^xl\/(?:(?:sharedStrings|worksheets\/sheet\d+|workbook)\.xml|_rels\/workbook\.xml\.rels)$/,
  }
  try {
    limit(file.entryCount <= 4096)
    for await (const entry of file.eachEntry()) {
      if (!patterns[extension].test(entry.fileName)) continue
      limit(!entry.isEncrypted() && !files.has(entry.fileName) && entry.uncompressedSize + total <= maxXml)
      const parts = []
      for await (const piece of await file.openReadStreamPromise(entry)) {
        total += piece.length
        limit(total <= maxXml)
        parts.push(piece)
      }
      const data = Buffer.concat(parts)
      limit(crc32(data) === entry.crc32)
      files.set(entry.fileName, new TextDecoder('utf8', { fatal: true }).decode(data))
    }
  } finally {
    file.close()
  }
  limit(files.size > 0)
  const strings = []
  const shared = files.get('xl/sharedStrings.xml')
  if (shared)
    paragraphs(
      shared,
      (s) => {
        limit(strings.length < 150000)
        strings.push(s)
      },
      'si',
    )
  const locators = extension === 'docx' ? null : labels(files, extension)
  for (const [name, value] of files) {
    if (extension !== 'docx' && (!/\d+\.xml$/.test(name) || (locators && !locators.has(name)))) continue
    const number = Number(name.match(/(\d+)\.xml$/)?.[1])
    if (extension === 'docx') {
      let p = 0
      paragraphs(value, (s) => add('第 ' + ++p + ' 段', s))
    } else if (extension === 'pptx') {
      const lines = []
      paragraphs(value, (s) => lines.push(s))
      add(locators?.get(name) ?? '幻灯片部件 ' + number, lines.join('\n'))
    } else if (number) sheet(value, strings, locators?.get(name) ?? '工作表部件 ' + number)
  }
}
try {
  const { extension, bytes } = workerData
  if (extension === 'pdf') await pdf(bytes)
  else await office(bytes, extension)
  parentPort.postMessage({ status: sections.length ? 'ready' : 'empty', sections })
} catch {
  parentPort.postMessage({ status: 'failed', sections: [] })
}

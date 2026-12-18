import { check, digest, Failure, present, word } from './common.js'

const maxBytes = 8 * 1024 * 1024
export function sourceFile(source) {
  const name = word(source?.name, '文件名', 200).normalize('NFC')
  check(!/[\\/:*?"<>|\p{Cc}\p{Cf}]/u.test(name), '请使用不含路径和特殊字符的文件名')
  const extension = name.match(/^.+\.(pdf|docx|xlsx|pptx)$/i)?.[1].toLowerCase()
  check(extension, '仅支持 PDF、DOCX、XLSX、PPTX 原件')
  check(typeof source.data === 'string' && source.data.length <= Math.ceil(maxBytes / 3) * 4, '原件不能超过 8 MB')
  const bytes = Buffer.from(source.data, 'base64')
  check(bytes.length > 4 && bytes.length <= maxBytes && bytes.toString('base64') === source.data, '原件格式错误')
  const magic = extension === 'pdf' ? Buffer.from('%PDF-') : Buffer.from([0x50, 0x4b, 0x03, 0x04])
  check(bytes.subarray(0, magic.length).equals(magic), '文件内容与扩展名不符')
  return { meta: { name, extension, size: bytes.length, hash: digest(bytes) }, bytes }
}

export function readSource(ws, me, input) {
  const row = ws.item(me, input.id, 'view', 'doc')
  const file = present(row.details.file)
  if (input.op === 'file.info') return { id: row.id, file }
  const record = present(ws.db.one('SELECT bytes FROM originals WHERE itemId=?', row.id))
  return { id: row.id, file, data: Buffer.from(record.bytes).toString('base64') }
}

// Rendering is explicit and stays on the requesting computer. Never render in the shared server.
export async function previewFile(device, kit, input, signal) {
  const { id, file } = await device.request({ op: 'file.info', id: input.id }, signal)
  check(kit?.renderImages, '当前 DSH 未提供 Office 预览，请下载原件查看', 503, 'no_renderer')
  const page = input.page ?? 1
  check(Number.isSafeInteger(page) && page > 0 && page <= 10000, '无效的页码')
  const sheet = file.extension === 'xlsx'
  const source = {
    key: JSON.stringify(['teamspace', device.config.teamId, device.config.deviceId, id]),
    bytes: file.size,
    version: file.hash,
    async read(lifetime, limit) {
      check(file.size <= limit, '原件超过 DSH 的预览限制')
      const result = await device.request({ op: 'file.read', id }, lifetime)
      const bytes = Buffer.from(result.data, 'base64')
      check(bytes.length === file.size && digest(bytes) === file.hash, '文件已变更，请重新打开', 409)
      return { bytes, version: file.hash }
    },
  }
  try {
    const rendered = await kit.renderImages(
      {
        extension: file.extension,
        source,
        renderer: 'libreoffice',
        ...(!sheet ? { pages: [page] } : {}),
        dpi: 112,
        maxImages: sheet ? 8 : 1,
        maxPixels: 5000000,
        maxDimension: 3600,
        maxBytes: 8 * 1024 * 1024,
      },
      signal,
    )
    check(rendered.images.length, '没有可预览的页面')
    // Never let a cached conversion outlive the reader's permission.
    await device.request({ op: 'file.info', id }, signal)
    return {
      pages: sheet ? 1 : rendered.pageCount,
      images: rendered.images.map((i) => ({
        name: i.sheet ?? '第 ' + i.page + ' 页',
        png: Buffer.from(i.png).toString('base64'),
      })),
    }
  } catch (e) {
    if (e instanceof Failure) throw e
    throw new Failure(422, 'preview_failed', 'DSH 无法预览这个文件，请下载原件查看')
  }
}

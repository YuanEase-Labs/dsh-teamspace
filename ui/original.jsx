import { useState } from 'react'
import { Small, Dialog, Back, Next, Download, Folder, ErrorLine, call, useAction } from './common.jsx'

export async function importDocument(file) {
  const title = file.name.replace(/\.[^.]+$/, '').slice(0, 180)
  if (/\.(pdf|docx|xlsx|pptx)$/i.test(file.name)) {
    if (file.size > 8 * 1024 * 1024) throw Error('原件不能超过 8 MB。')
    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onerror = () => reject(Error('无法读取原件'))
      reader.onload = () => resolve(reader.result.split(',')[1])
      reader.readAsDataURL(file)
    })
    return { title, source: { name: file.name, data } }
  }
  if (file.size > 2000000 || !/\.(md|txt|markdown|csv)$/i.test(file.name))
    throw Error('请选择文本、PDF、DOCX、XLSX 或 PPTX 文件。')
  let body
  try {
    body = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
  } catch {
    throw Error('请将文本保存为 UTF-8 编码再导入。')
  }
  if (body.length > 500000 || body.includes('\0')) throw Error('请导入不超过 50 万字的 UTF-8 文本。')
  return { title, body }
}

export function Original({ item }) {
  const { run, error, busy } = useAction()
  const [preview, setPreview] = useState()
  const file = item.details.file
  const download = () =>
    run(async () => {
      const { data } = await call('file.read', { id: item.id })
      const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
      const link = document.createElement('a')
      link.href = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }))
      link.download = file.name
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 4000)
    })
  const show = (page) =>
    run(async () => {
      const result = await call('file.preview', { id: item.id, page })
      setPreview({ ...result, page })
    })
  return (
    <>
      <div className="ye-original ye-panel ye-between ye-wrap">
        <div className="ye-row">
          <Folder size={18} />
          <span>
            {file.name}{' '}
            <span className="ye-note">
              {' '}
              · {Math.ceil(file.size / 1024)} KB ·{' '}
              {{
                pending: '正在提取文字',
                ready: '原文可检索',
                failed: '提取失败，可补充协作笔记',
                empty: '无可提取文字，可补充协作笔记',
              }[item.extraction] ?? '仅检索协作笔记'}
            </span>
          </span>
        </div>
        <div className="ye-row">
          <Small disabled={busy} onClick={() => show(1)} variant="outline">
            {busy ? '正在读取…' : '预览原件'}
          </Small>
          <Small disabled={busy} onClick={download} icon={Download}>
            下载原件
          </Small>
        </div>
        <ErrorLine error={error} />
      </div>
      {preview && (
        <Dialog
          title={file.name}
          wide
          close={() => setPreview()}
          footer={
            <div className="ye-footer ye-between">
              <Small disabled={busy || preview.page === 1} icon={Back} onClick={() => show(preview.page - 1)}>
                上一页
              </Small>
              <span>
                {preview.page} / {preview.pages}
              </span>
              <Small
                disabled={busy || preview.page >= preview.pages}
                icon={Next}
                onClick={() => show(preview.page + 1)}
              >
                下一页
              </Small>
            </div>
          }
        >
          <ErrorLine error={error} />
          <div className="ye-preview" key={preview.page}>
            {preview.images.map((img, i) => (
              <img key={i} alt={img.name} src={'data:image/png;base64,' + img.png} />
            ))}
          </div>
        </Dialog>
      )}
    </>
  )
}

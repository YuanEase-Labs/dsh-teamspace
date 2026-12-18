import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// A tiny synthetic Word file. No private files or network downloads are used in the UI test.
export function wordFixture(home) {
  const cwd = join(home, 'specimen')
  mkdirSync(join(cwd, 'word'), { recursive: true })
  mkdirSync(join(cwd, '_rels'))
  const file = (name, xml) => writeFileSync(join(cwd, name), '<?xml version="1.0" encoding="UTF-8"?>' + xml)
  file(
    '[Content_Types].xml',
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
  )
  file(
    '_rels/.rels',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
  )
  file(
    'word/document.xml',
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:rPr><w:b/><w:sz w:val="36"/></w:rPr><w:t>试验报告 · 换型时间复测</w:t></w:r></w:p><w:p><w:r><w:t>试验工位 02 ｜ 样本 10 件 ｜ 中位数 7 分 20 秒</w:t></w:r></w:p><w:p><w:r><w:t>首件全部合格，建议将双定位销方案纳入作业指导书。</w:t></w:r></w:p><w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:body></w:document>',
  )
  execFileSync('zip', ['-qX', 'report.docx', '[Content_Types].xml', '_rels/.rels', 'word/document.xml'], { cwd })
  return {
    name: '试验报告.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    buffer: readFileSync(join(cwd, 'report.docx')),
  }
}

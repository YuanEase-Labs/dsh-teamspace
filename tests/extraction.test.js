import test from 'node:test'
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
import { team, denied } from './helpers.js'
import { office, pdf } from './documents.js'

test('Originals are searchable by content with page, slide, paragraph and spreadsheet row attribution', async (t) => {
  const { host, join } = await team(t)
  const guest = await join('赵工')
  const lib = await host('library.create', {
    title: '原件',
    grants: { [(await guest('overview')).me.id]: 'view' },
  })
  const cases = [
    [
      'docx',
      office({
        'word/document.xml':
          '<w:document><w:body><w:p><w:r><w:t>定</w:t></w:r><w:r><w:t>位精度</w:t></w:r></w:p></w:body></w:document>',
      }),
      '定位精度',
      '第 1 段',
    ],
    [
      'pptx',
      office({
        'ppt/presentation.xml':
          '<p:presentation><p:sldIdLst><p:sldId r:id="b"/><p:sldId r:id="a"/></p:sldIdLst></p:presentation>',
        'ppt/_rels/presentation.xml.rels':
          '<Relationships><Relationship Id="a" Target="slides/slide1.xml"/><Relationship Id="b" Target="slides/slide4.xml"/></Relationships>',
        'ppt/slides/slide1.xml': '<p:sld><a:p><a:r><a:t>已复核</a:t></a:r></a:p></p:sld>',
        'ppt/slides/slide4.xml': '<p:sld><a:p><a:r><a:t>弹簧回位</a:t></a:r></a:p></p:sld>',
      }),
      '弹簧回位',
      '第 1 张',
    ],
    [
      'xlsx',
      office({
        'xl/workbook.xml': '<workbook><sheets><sheet name="产线" r:id="r1"/></sheets></workbook>',
        'xl/_rels/workbook.xml.rels':
          '<Relationships><Relationship Id="r1" Target="/xl/worksheets/sheet2.xml"/></Relationships>',
        'xl/sharedStrings.xml': '<sst><si><t>密封失效</t></si></sst>',
        'xl/worksheets/sheet2.xml':
          '<worksheet><row r="16"><c r="C16" t="s"><v>0</v></c><c r="D16"><v>793</v></c></row></worksheet>',
      }),
      '密封失效',
      '产线 · 第 16 行',
    ],
    ['pdf', pdf(), 'pressure', '第 1 页'],
  ]
  for (const [ext, data, query, location] of cases) {
    const { id } = await host('doc.save', {
      title: '记录',
      libraryId: lib.id,
      source: { name: '记录.' + ext, data },
    })
    await host('doc.save', { id, version: 1, body: '待复核' })
    const end = Date.now() + 12000
    let item
    do {
      item = await guest('get', { id })
      if (item.extraction !== 'pending') break
      await delay(35)
    } while (Date.now() < end)
    assert.equal(item.extraction, 'ready', ext + ' ' + item.extraction)
    const hit = (await guest.run('passages', { query })).items[0]
    assert.equal(hit.locator, location)
    assert.equal(hit.source, 'original')
    assert.equal(hit.version, 2)
    if (ext === 'xlsx') assert.match(hit.text, /793/)
    assert.equal((await guest('file.read', { id })).data, data)
  }
  await host('library.share', { id: lib.id, version: lib.version, grants: {} })
  for (const [, , query] of cases) assert.deepEqual((await guest('knowledge.context', { query })).sources, [])
  await denied(guest('knowledge.search', { libraryId: lib.id, query: '密封失效' }), 404)
})

test('Invalid or unsupported originals stay downloadable without indexing their raw bytes', async (t) => {
  const { host } = await team(t)
  const data = office({ 'word/document.xml': '<!DOCTYPE test><test><p><t>未解析内容</t></p></test>' })
  const { id } = await host('doc.save', {
    libraryId: (await host('overview')).libraries[0].id,
    title: '存档',
    source: { name: '旧表.docx', data },
  })
  for (let i = 0; i < 160 && (await host('get', { id })).extraction === 'pending'; i++) await delay(40)
  assert.equal((await host('get', { id })).extraction, 'failed')
  assert.equal((await host('file.read', { id })).data, data)
  assert.deepEqual((await host('knowledge.search', { query: '未解析内容' })).items, [])
})

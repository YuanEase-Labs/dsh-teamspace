import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

const parser = process.env.DSH_MARKET_PARSER
  ? pathToFileURL(resolve(process.env.DSH_MARKET_PARSER)).href
  : '@deepseek-ai/dsh-plugin-market-index'
const { parseMarketIndex, marketInstallTarget } = await import(parser)
const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const metadata = read('package.json')
const source = 'git+' + metadata.homepage + '.git'
const index = parseMarketIndex(read('index.json'), source)
const entry = index.plugins.find((p) => p.name === metadata.name)
assert.ok(entry)
assert.equal(entry.author, metadata.author)
assert.equal(entry.homepage, metadata.homepage)
for (const lang of ['zh', 'en']) {
  const { meta } = read('locale/' + lang + '.json')
  assert.equal(entry.title[lang], meta.title)
  assert.equal(entry.description[lang], meta.description)
}
const version = entry.versions.find((v) => v.version === metadata.version)
assert.equal(version.engines.dsh, metadata.engines.dsh)
const { spec } = marketInstallTarget(entry.name, version)
assert.equal(spec, source + '#' + version.source.commit)
assert.match(version.source.commit, /^[a-f0-9]{40}$/)
console.log('PASS · DSH validates the release metadata and generates', spec)

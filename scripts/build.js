import { build } from 'esbuild'
import { readFileSync } from 'node:fs'
const { name } = JSON.parse(readFileSync('package.json', 'utf8'))
// DSH supplies these modules. A second React copy would break hooks inside the shell.
await build({
  entryPoints: ['ui/index.jsx'],
  outfile: 'lib/client.js',
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  jsx: 'automatic',
  target: 'es2022',
  charset: 'utf8',
  minify: true,
  lineLimit: 200,
  external: ['react', 'react/*', 'react-dom', '@deepseek-ai/*'],
  loader: { '.css': 'text' },
  banner: {
    js:
      'window.__ModuleLoader__.load({ id: ' +
      JSON.stringify(name) +
      ', factory: (require) => { var module = {exports: {}}; var exports = module.exports;',
  },
  footer: { js: 'return module.exports; } });' },
})

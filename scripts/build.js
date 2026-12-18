import { build, transform } from 'esbuild'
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
  plugins: [
    {
      name: 'inline-dsh-styles',
      setup(builder) {
        builder.onLoad({ filter: /\.css$/ }, async ({ path }) => {
          const { code } = await transform(readFileSync(path, 'utf8'), {
            loader: 'css',
            minify: true,
            target: 'chrome130',
          })
          return { contents: code, loader: 'text' }
        })
      },
    },
  ],
  banner: {
    js:
      'window.__ModuleLoader__.load({ id: ' +
      JSON.stringify(name) +
      ', factory: (require) => { var module = {exports: {}}; var exports = module.exports;',
  },
  footer: { js: 'return module.exports; } });' },
})

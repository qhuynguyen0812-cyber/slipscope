import { makeNotices } from './notices.mjs'
import { build } from 'esbuild'
import { readFile, writeFile, copyFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
await mkdir('docs/fonts', { recursive: true })
for (const name of ['mark.svg', 'style.css']) await copyFile('src/' + name, 'docs/' + name)
const mark = (await readFile('src/mark.svg')).toString('base64')
const html = await readFile('src/index.html', 'utf8')
await writeFile(
  'docs/index.html',
  html.replaceAll('="mark.svg"', '="data:image/svg+xml;base64,' + mark + '"'),
)
let css = ''
for (const font of ['plus-jakarta-sans', 'fraunces']) {
  const dir = 'node_modules/@fontsource-variable/' + font + '/'
  const source = await readFile(dir + 'index.css', 'utf8')
  for (const block of source.match(/@font-face\s*\{[^}]*\}/g)) {
    const file = block.match(/files\/([^)]*\.woff2)/)[1]
    if (file.includes('cyrillic')) continue
    const data = await readFile(dir + 'files/' + file)
    css += block.replace('./files/' + file, 'data:font/woff2;base64,' + data.toString('base64')) + '\n'
  }
  await copyFile(dir + 'LICENSE', 'docs/fonts/' + font + '-OFL.txt')
}
await writeFile('docs/fonts.css', css)
const result = await build({
  entryPoints: ['src/app.mjs'],
  outfile: 'docs/app.js',
  bundle: true,
  format: 'iife',
  minify: true,
  target: ['chrome110', 'firefox115', 'safari16'],
  charset: 'utf8',
  legalComments: 'inline',
  metafile: true,
})
await makeNotices(result.metafile)
const bytes = result.metafile.outputs['docs/app.js'].bytes
console.log('Built standalone SlipScope. JavaScript bytes', bytes)

// Preserve notices for all JS packages contributing bytes to the browser app.
import { readFile, writeFile } from 'node:fs/promises'
const names = (path) =>
  path
    .split('/')
    .slice(1, path.startsWith('node_modules/@') ? 3 : 2)
    .join('/')
export async function makeNotices(meta) {
  const modules = new Set()
  for (const [file, { bytesInOutput }] of Object.entries(meta.outputs['docs/app.js'].inputs)) {
    if (file.startsWith('node_modules/') && bytesInOutput) modules.add(names(file))
  }
  const notes = [
    'SlipScope • Third-party notices',
    'Two local font families are included under the SIL Open Font License. See fonts/*-OFL.txt.',
    'esbuild bundled and minified these packages. Their original licenses follow.',
  ]
  for (const name of [...modules].sort()) {
    const path = 'node_modules/' + name + '/'
    const pkg = JSON.parse(await readFile(path + 'package.json', 'utf8'))
    const license =
      name === '@ubjs/core'
        ? 'licenses/MPL-2.0.txt'
        : path + (name === 'base-x' ? 'LICENSE.md' : 'LICENSE')
    const text = (await readFile(license, 'utf8')).replace(/\r\n/g, '\n').trim()
    if (text.length < 500) throw Error('Incomplete license for ' + name)
    notes.push('----- ' + name + ' ' + pkg.version + ' (' + pkg.license + ') -----')
    if (pkg.author) notes.push(typeof pkg.author === 'string' ? pkg.author : pkg.author.name)
    if (pkg.repository?.url) notes.push(pkg.repository.url)
    if (name === '@ubjs/core') {
      if (pkg.version !== '0.31.0-5')
        throw Error('Check the MPL source reference for the updated package')
      notes.push(
        'Unmodified TypeScript source under MPL 2.0 is available at https://registry.npmjs.org/@ubjs/core/-/core-0.31.0-5.tgz (package/src) and https://github.com/jhugman/uniffi-bindgen-react-native/tree/0f7fc67e8dd98ad43af3787d45c3c570d469a145/typescript/src',
      )
    }
    notes.push(text)
  }
  await writeFile('docs/THIRD-PARTY.txt', notes.join('\n\n') + '\n')
}

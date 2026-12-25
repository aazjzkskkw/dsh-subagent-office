/**
 * Embed the borrowed Q-version whale-girl sprites into client.js as data URLs.
 * Run from anywhere: node dsh-subagent-office/scripts/embed-whale-girl.mjs
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const assetsDir = join(root, 'assets', 'whale-girl')
const clientFile = join(root, 'client.js')

const files = readdirSync(assetsDir).filter((file) => file.endsWith('.webp')).sort()
const entries = files.map((file) => {
  const key = file.replace(/\.webp$/, '')
  const base64 = readFileSync(join(assetsDir, file)).toString('base64')
  return `      '${key}': 'data:image/webp;base64,${base64}',`
})

const block = [
  '// -- whale-assets:start',
  '    const WHALE_GIRL_ASSETS = {',
  ...entries,
  '    }',
  '// -- whale-assets:end',
].join('\n')

const source = readFileSync(clientFile, 'utf8')
if (!/\/\/ -- whale-assets:start[\s\S]*?\/\/ -- whale-assets:end/.test(source)) {
  throw new Error('whale-assets markers not found in client.js')
}
const next = source.replace(/\/\/ -- whale-assets:start[\s\S]*?\/\/ -- whale-assets:end/, block)
writeFileSync(clientFile, next)
console.log(`embedded ${files.length} whale-girl sprites into client.js`)

import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkProtected, manifestName } from './protection.mjs'

const args = process.argv.slice(2)
const value = (flag) => args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined
const root = resolve(value('--root') || resolve(dirname(fileURLToPath(import.meta.url)), '..'))
const manifestPath = resolve(value('--manifest') || resolve(root, manifestName))

try {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
  const failures = await checkProtected(root, manifest)
  if (failures.length) {
    console.error(`Beskyttelseskontrollen feilet:\n${failures.join('\n')}`)
    process.exitCode = 1
  } else console.log(`Beskyttede filer er uendret (${Object.keys(manifest.files).length} filer).`)
} catch (error) {
  console.error(`Kunne ikke kontrollere baselinen: ${error.message}`)
  process.exitCode = 1
}

import { writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { makeManifest, manifestName } from './protection.mjs'

if (!process.argv.includes('--prepare-workshop')) {
  console.error('Bare for arrangørens klargjøring: node scripts/generate-protected.mjs --prepare-workshop')
  process.exitCode = 1
} else {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const manifest = await makeManifest(root)
  await writeFile(resolve(root, manifestName), `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(`Arrangørbaseline laget med ${Object.keys(manifest.files).length} filer. Ikke regenerer under konkurransen.`)
}

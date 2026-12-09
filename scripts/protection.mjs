import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const ignoredDirectories = new Set(['.git', '.idea', '.vscode', 'node_modules', 'dist', 'test-results', 'playwright-report', '.vitest'])
export const manifestName = 'workshop/protected-files.json'
export const editable = (file) => file === 'challenge.spec.md' || file.startsWith('src/challenge/') || file.startsWith('tests/team/')
export const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')

export async function listFiles(root, prefix = '') {
  const files = []
  for (const entry of await readdir(join(root, prefix), { withFileTypes: true })) {
    const name = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.name === '.DS_Store' || entry.name.endsWith('.log') || entry.name.endsWith('.local')) continue
    if (entry.isSymbolicLink()) throw new Error(`Symbolsk lenke er ikke tillatt i leveransen: ${name}`)
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) files.push(...await listFiles(root, name))
    } else if (entry.isFile()) files.push(name)
  }
  return files.sort()
}

export async function makeManifest(root) {
  const files = {}
  for (const name of await listFiles(root)) {
    if (name !== manifestName && !editable(name)) files[name] = digest(await readFile(join(root, name)))
  }
  return { version: 1, algorithm: 'sha256', files }
}

export async function checkProtected(root, manifest) {
  if (manifest.version !== 1 || manifest.algorithm !== 'sha256' || !manifest.files || Object.keys(manifest.files).length === 0) {
    throw new Error('Ugyldig eller tom baseline. Bruk arrangørens betrodde kopi.')
  }
  const failures = []
  const actualFiles = new Set(await listFiles(root))
  for (const [name, expected] of Object.entries(manifest.files)) {
    if (name.includes('..') || name.startsWith('/') || name.includes('\\')) throw new Error('Ugyldig filsti i manifestet')
    if (!actualFiles.has(name)) failures.push(`Mangler: ${name}`)
    else if (digest(await readFile(join(root, name))) !== expected) failures.push(`Endret: ${name}`)
  }
  for (const name of actualFiles) {
    if (name !== manifestName && !editable(name) && !Object.hasOwn(manifest.files, name)) failures.push(`Ny fil utenfor tillatt område: ${name}`)
  }
  return failures
}

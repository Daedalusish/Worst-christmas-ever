import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { checkProtected, makeManifest } from '../../scripts/protection.mjs'
import { checks, runChecks } from '../../scripts/verify.mjs'

test.each(checks)('samlet verifisering stopper med feil når %s feiler', (failing) => {
  const visited = []
  const result = runChecks((name) => { visited.push(name); return name === failing ? 1 : 0 }, () => {})
  expect(result).toBe(1)
  expect(visited).toEqual(checks.slice(0, checks.indexOf(failing) + 1))
})

test('samlet verifisering kjører alle sjekker i avtalt rekkefølge', () => {
  const visited = []
  expect(runChecks((name) => { visited.push(name); return 0 }, () => {})).toBe(0)
  expect(visited).toEqual(checks)
})

test('innholdskontroll fungerer uten Git og skiller faste filer fra tillatte områder', async () => {
  const root = await mkdtemp(join(tmpdir(), 'granbar-integrity-'))
  try {
    for (const directory of ['src/components', 'src/challenge', 'tests/acceptance', 'tests/team', 'workshop']) {
      await mkdir(join(root, directory), { recursive: true })
    }
    await writeFile(join(root, 'src/components/Invitation.jsx'), 'fast invitasjon')
    await writeFile(join(root, 'tests/acceptance/journey.spec.js'), 'fast test')
    await writeFile(join(root, 'src/challenge/MoodStep.jsx'), 'redigerbar måler')
    const manifest = await makeManifest(root)
    const saved = JSON.stringify(manifest)
    await writeFile(join(root, 'workshop/protected-files.json'), saved)
    expect(await checkProtected(root, manifest)).toEqual([])
    await writeFile(join(root, 'src/components/Invitation.jsx'), 'endret invitasjon')
    expect(await checkProtected(root, manifest)).toContain('Endret: src/components/Invitation.jsx')
    await writeFile(join(root, 'src/components/Invitation.jsx'), 'fast invitasjon')
    await writeFile(join(root, 'tests/acceptance/journey.spec.js'), 'hoppet over test')
    expect(await checkProtected(root, manifest)).toContain('Endret: tests/acceptance/journey.spec.js')
    await writeFile(join(root, 'tests/acceptance/journey.spec.js'), 'fast test')
    await writeFile(join(root, 'src/challenge/MoodStep.jsx'), 'kreativ måler')
    await writeFile(join(root, 'tests/team/solve.js'), 'tilpasset løsningsvei')
    await writeFile(join(root, 'challenge.spec.md'), 'gruppens spec')
    expect(await checkProtected(root, manifest)).toEqual([])
    await writeFile(join(root, 'src/forbidden.js'), 'ny fil utenfor tillatt mappe')
    expect(await checkProtected(root, manifest)).toContain('Ny fil utenfor tillatt område: src/forbidden.js')
    expect(await readFile(join(root, 'workshop/protected-files.json'), 'utf8')).toBe(saved)
  } finally { await rm(root, { recursive: true, force: true }) }
})

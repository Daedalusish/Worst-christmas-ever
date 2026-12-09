import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const checks = Object.freeze(['check:protected', 'lint', 'build', 'test:core', 'test:e2e'])

// En injiserbar prosessgrense lar kjernetestene kontrollere feilstatus i alle ledd.
export function runChecks(run, log = console.log) {
  for (const check of checks) {
    log(`\nKontrollerer: ${check}`)
    const result = run(check)
    if (result !== 0) {
      log(`Verifisering stoppet ved ${check} (status ${result}).`)
      return Number.isInteger(result) && result > 0 ? result : 1
    }
  }
  log('\nAlle automatiserte sjekker bestod. Arrangørens gjennomgang og demonstrasjon gjenstår.')
  return 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const npmCli = process.env.npm_execpath
  if (!npmCli) {
    console.error('Start med npm run verify.')
    process.exitCode = 1
  } else {
    process.exitCode = runChecks((check) => {
      const result = spawnSync(process.execPath, [npmCli, 'run', check], { cwd: root, stdio: 'inherit' })
      if (result.error) console.error(result.error.message)
      return result.status ?? 1
    })
  }
}

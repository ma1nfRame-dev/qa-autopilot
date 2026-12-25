// Проверка пункта 11: задачи конфига и CI
const BASE = 'http://127.0.0.1:3901'

const cfgSol = `export interface Config {
  retries: number
  baseURL: string
  headless: boolean
  trace: string
  projects: string[]
}

export const buildConfig = (options: { ci: boolean; baseUrl: string }): Config => ({
  retries: options.ci ? 2 : 0,
  baseURL: options.baseUrl,
  headless: options.ci,
  trace: options.ci ? 'retain-on-failure' : 'off',
  projects: options.ci ? ['chromium', 'firefox'] : ['chromium'],
})
`

const ciSol = `export type CiTarget = 'pr' | 'nightly'

const BASE_STEPS = ['checkout', 'setup-node', 'npm ci', 'playwright install', 'run tests']

export const buildCiSteps = (target: CiTarget): string[] => {
  if (target === 'nightly') return [...BASE_STEPS, 'upload report', 'upload trace']
  return [...BASE_STEPS]
}
`

async function run(stepId, code) {
  return (await fetch(BASE + '/api/run-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stepId, code, mode: 'ts' }),
  })).json()
}

let failed = 0
{
  const r = await run('m9l1s4', cfgSol)
  if (!r.ok) failed++
  console.log((r.ok ? 'PASS' : 'FAIL') + '  m9l1s4 config solution  ' + (r.output || '').split('\n')[0])
}
{
  const r = await run('m9l1s4', 'export const buildConfig = (o: { ci: boolean; baseUrl: string }) => ({ retries: 0, baseURL: o.baseUrl, headless: false, trace: \'off\', projects: [\'chromium\'] })')
  if (r.ok !== false) failed++
  console.log((r.ok === false ? 'PASS' : 'FAIL') + '  m9l1s4 starter отклонён  ' + (r.output || '').split('\n')[1]?.slice(0, 80))
}
{
  const r = await run('m9l2s3', ciSol)
  if (!r.ok) failed++
  console.log((r.ok ? 'PASS' : 'FAIL') + '  m9l2s3 CI pipeline solution  ' + (r.output || '').split('\n')[0])
}
console.log(failed === 0 ? '\nPOINT 11 VERIFIED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed ? 1 : 0)

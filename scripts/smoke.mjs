// Smoke-тест тренажёра: отправляет решения и проверяет результат раннера
const BASE = 'http://localhost:3901'

const pwSolution = `import { test, expect } from '@playwright/test'

test('login page loads', async ({ page }) => {
  await page.goto('/login.html')
  await expect(page).toHaveTitle('QA Playground — Login')
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
})
`

const pwFailing = `import { test, expect } from '@playwright/test'

test('intentionally failing', async ({ page }) => {
  await page.goto('/login.html')
  await expect(page.getByRole('button', { name: 'Не существует' })).toBeVisible()
})
`

const tsSolution = `export const baseUrl: string = 'http://localhost:3901/playground'
export const maxTimeout: number = 30000
export const headless: boolean = true

console.log(baseUrl)
console.log(maxTimeout)
console.log(headless)
`

const tsFailing = `export const baseUrl: string = 'http://localhost:3901/playground'
export const maxTimeout: number = 29999
export const headless: boolean = true
`

const apiSolution = `import { test, expect } from '@playwright/test'

test('login API contract', async ({ request }) => {
  const okRes = await request.post('/api/login', {
    data: { username: 'student', password: 'qwerty123' },
  })
  expect(okRes.status()).toBe(200)
  const okBody = await okRes.json()
  expect(okBody.ok).toBe(true)
  expect(okBody.token).toBeTruthy()
})
`

async function run(stepId, code, mode) {
  const res = await fetch(BASE + '/api/run-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stepId, code, mode }),
  })
  return res.json()
}

const tests = [
  ['PW: happy path', () => run('smoke-pw-ok', pwSolution, 'pw'), r => r.ok === true],
  ['PW: failing test readable', () => run('smoke-pw-fail', pwFailing, 'pw'), r => r.ok === false && r.output.includes('Не существует')],
  ['TS: hidden checks pass', () => run('m1l1s4', tsSolution, 'ts'), r => r.ok === true],
  ['TS: failing check readable', () => run('m1l1s4', tsFailing, 'ts'), r => r.ok === false && r.output.includes('maxTimeout')],
  ['API: request fixture', () => run('smoke-api-ok', apiSolution, 'pw'), r => r.ok === true],
]

let failed = 0
for (const [name, makePromise, check] of tests) {
  try {
    const r = await makePromise()
    const ok = check(r)
    if (!ok) failed++
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`)
    console.log('  ok=' + r.ok + ' passed=' + r.passed + ' failed=' + r.failed + ' ' + r.durationMs + 'ms')
    if (!ok) console.log('  output:', (r.output || '').slice(0, 400))
  } catch (e) {
    failed++
    console.log('FAIL  ' + name + ' — error: ' + e.message)
  }
}

console.log(failed === 0 ? '\nALL SMOKE TESTS PASSED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed === 0 ? 0 : 1)

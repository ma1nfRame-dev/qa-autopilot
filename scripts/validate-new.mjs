// Валидация новых уроков: auth fixture (dashboard) и page.route моки (shop с fetch)
const BASE = 'http://localhost:3901'

const authTask = `import { test as base, expect, Page } from '@playwright/test'

const test = base.extend<{ authedPage: Page }>({
  authedPage: async ({ browser }, use) => {
    const ctx = await browser.newContext()
    const page = await ctx.newPage()
    await page.goto('/login.html')
    await page.getByRole('textbox', { name: 'Username' }).fill('student')
    await page.getByRole('textbox', { name: 'Password' }).fill('qwerty123')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.getByText('Успешный вход!')).toBeVisible()
    await use(page)
    await ctx.close()
  },
})

test('dashboard shows user', async ({ authedPage }) => {
  await authedPage.goto('/dashboard.html')
  await expect(authedPage.getByText('Welcome, student')).toBeVisible()
})

test('anonymous user is redirected', async ({ page }) => {
  await page.goto('/dashboard.html')
  await expect(page).toHaveURL(/login\\.html/)
})
`

const mockTask = `import { test, expect } from '@playwright/test'

test('shop renders mocked catalog', async ({ page }) => {
  await page.route('/api/products', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      products: [{ id: 99, name: 'Mocked Item', price: 999, stock: 0, tags: [] }],
      total: 1,
    }),
  }))
  await page.goto('/shop.html')
  const row = page.locator('tr', { hasText: 'Mocked Item' })
  await expect(row).toBeVisible()
  await expect(row).toContainText('999 ₽')
})
`

const genericsTask = `export const first = <T>(arr: T[]): T | undefined => arr[0]
export const last = <T>(arr: T[]): T | undefined => arr[arr.length - 1]
export const unique = <T>(arr: T[]): T[] => {
  const seen = new Set<T>()
  const out: T[] = []
  for (const it of arr) if (!seen.has(it)) { seen.add(it); out.push(it) }
  return out
}

if (first([1, 2, 3]) !== 1) throw new Error('f')
if (first([]) !== undefined) throw new Error('f2')
if (last([1, 2]) !== 2) throw new Error('l')
if (last([]) !== undefined) throw new Error('l2')
if (JSON.stringify(unique([1, 2, 1])) !== JSON.stringify([1, 2])) throw new Error('u')
console.log('CHECKS_PASSED')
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
  ['TS: generics', () => run('val-generics', genericsTask, 'ts'), r => r.ok],
  ['PW: auth fixture + dashboard', () => run('val-auth', authTask, 'pw'), r => r.ok],
  ['PW: route mock on shop', () => run('val-mock', mockTask, 'pw'), r => r.ok],
]

let failed = 0
for (const [name, make, check] of tests) {
  const r = await make()
  const ok = check(r)
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  (${r.durationMs}ms)`)
  if (!ok) console.log('  output:', (r.output || '').slice(0, 600))
}
console.log(failed === 0 ? '\nALL NEW LESSONS VALIDATED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed ? 1 : 0)

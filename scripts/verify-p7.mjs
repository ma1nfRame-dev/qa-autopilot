const good = `import { test, expect } from '@playwright/test'

test('login page loads', async ({ page }) => {
  await page.goto('/login.html')
  await expect(page).toHaveTitle('QA Playground — Login')
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
})
`
const r = await (await fetch('http://127.0.0.1:3901/api/run-test', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ stepId: 'm2l1s3', code: good, mode: 'pw' }),
})).json()
console.log('ok:', r.ok, 'passed:', r.passed)
console.log('стабильность в отчёте:', /3\/3 прогонов/.test(r.output || '') ? '✅' : '❌')
console.log((r.output || '').split('\n').filter(l => l.includes('Стабильность')).join(''))

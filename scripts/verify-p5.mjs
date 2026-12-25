// Проверка пункта 5: ошибки внутри test.describe видны с путём группы
const BASE = 'http://127.0.0.1:3901'

const code = `import { test, expect } from '@playwright/test'

test.describe('Todo app', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/todo.html')
    await page.getByPlaceholder('Новая задача...').fill('Seed task')
    await page.getByRole('button', { name: 'Add' }).click()
  })

  test('task is added', async ({ page }) => {
    await expect(page.locator('#task-list li')).toHaveCount(1)
  })

  test('task can be completed', async ({ page }) => {
    await page.getByRole('checkbox').first().check()
    await expect(page.locator('#counter')).toHaveText('X_WRONG')
  })

  test('task can be deleted', async ({ page }) => {
    await page.getByRole('button', { name: 'Delete' }).first().click()
    await expect(page.locator('#task-list li')).toHaveCount(0)
  })
})
`

const res = await fetch(BASE + '/api/run-test', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ stepId: 'p5-verify', code, mode: 'pw' }),
})
const r = await res.json()
console.log('ok:', r.ok, '| passed:', r.passed, '| failed:', r.failed)
console.log('── output ──')
console.log(r.output)
const ok = /Todo app › task can be completed/.test(r.output || '')
  && /Todo app › task is added/.test(r.output || '')
  && r.ok === false && r.failed === 1
console.log(ok ? '\nPOINT 5 VERIFIED ✅ (describe-путь виден, упавший тест показан)' : '\nPOINT 5 FAILED ❌')
process.exit(ok ? 0 : 1)

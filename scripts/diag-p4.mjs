const wordsOnly = `import { test, expect } from '@playwright/test'

// Тестируем /library.html: поиск, взятие, возврат
// page.getByPlaceholder('Поиск по названию или автору...').fill('Чистый код')
// expect(page.locator('.empty')).toBeVisible()
// row.getByRole('button', { name: 'Взять' }).click()
// expect(page.locator('.copies')).toContainText('На руках: 1')
// row.getByRole('button', { name: 'Вернуть' }).click()
// expect(page.locator('#toast')).toContainText('Возвращена')

test('catalog opens', async ({ page }) => {
  await page.goto('/library.html')
  await expect(page.locator('.book')).toHaveCount(5)
})
`

const noSearch = `import { test, expect } from '@playwright/test'

test('taking a book decreases copies', async ({ page }) => {
  await page.goto('/library.html')
  const row = page.locator('#catalog .book', { hasText: 'Чистый код' })
  await expect(row.locator('.copies')).toContainText('На руках: 1')
  await row.getByRole('button', { name: 'Взять' }).click()
  await expect(row.locator('.copies')).toContainText('На руках: 0')
  await expect(page.locator('#toast')).toContainText('Взята: Чистый код')
})

test('return restores copies', async ({ page }) => {
  await page.goto('/library.html')
  const row = page.locator('#catalog .book', { hasText: 'Чистый код' })
  await row.getByRole('button', { name: 'Взять' }).click()
  await row.getByRole('button', { name: 'Вернуть' }).click()
  await expect(page.locator('#toast')).toContainText('Возвращена')
})
`

async function run(code) {
  return (await fetch('http://127.0.0.1:3901/api/run-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stepId: 'm10l1s1', code, mode: 'pw' }),
  })).json()
}

const a = await run(wordsOnly)
console.log('=== wordsOnly ok:', a.ok, 'passed:', a.passed, 'failed:', a.failed)
console.log(a.output)

const b = await run(noSearch)
console.log('=== noSearch ok:', b.ok, 'passed:', b.passed, 'failed:', b.failed)
console.log(b.output)

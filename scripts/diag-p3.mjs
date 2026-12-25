// Диагностика: полный вывод мутационных прогонов m7l2s1 и m8l3s3
const BASE = 'http://127.0.0.1:3901'

const m7 = `import { test, expect } from '@playwright/test'

test('shop UI matches API data', async ({ request, page }) => {
  const res = await request.get('/api/products')
  expect(res.status()).toBe(200)
  const { products } = await res.json()

  await page.goto('/shop.html')

  for (const p of products) {
    const row = page.locator('tr', { hasText: p.name })
    await expect(row).toBeVisible()
    await expect(row).toContainText(p.price.toLocaleString('ru-RU') + ' ₽')
    await expect(row.locator('.stock')).toHaveText(String(p.stock))
  }
})
`

const m8 = `import { test, expect } from '@playwright/test'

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

async function run(stepId, code) {
  const res = await fetch(BASE + '/api/run-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stepId, code, mode: 'pw' }),
  })
  return res.json()
}

const a = await run('m7l2s1', m7)
console.log('=== m7l2s1 ok:', a.ok)
console.log(a.output)
console.log('----')
const b = await run('m8l3s3', m8)
console.log('=== m8l3s3 ok:', b.ok)
console.log(b.output)

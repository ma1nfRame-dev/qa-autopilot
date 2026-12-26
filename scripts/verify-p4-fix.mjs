// Проверка пункта 4: экзамен засчитывается по пойманным багам каждого сценария
const BASE = 'http://127.0.0.1:3901'

const fs = await import('fs')
const src = fs.readFileSync('src/curriculum/m10.ts', 'utf-8')
const sol = src.match(/solution: `([\s\S]*?)`,\n          hints:/)[1]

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
  return (await fetch(BASE + '/api/run-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stepId: 'm10l1s1', code, mode: 'pw' }),
  })).json()
}

let failed = 0
const check = (name, cond, extra) => {
  if (!cond) failed++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`)
  if (extra) console.log('   ' + String(extra).replace(/\n/g, ' | ').slice(0, 260))
}

{
  const r = await run(sol)
  const caught = (r.output.match(/баг пойман/g) || []).length
  check('эталон принят: все 3 сценария покрыты (3 бага пойманы)', r.ok === true && caught === 3,
    (r.output || '').split('\n').filter(l => l.includes('баг')).join(' | ').slice(0, 300))
}
{
  const r = await run(wordsOnly)
  check('«словесная» пустышка отклонена (AST: 1 тест, 1 проверка — мало)', r.ok === false && /минимум 3 настоящих теста/.test(r.output || ''),
    (r.output || '').split('\n')[0])
}
{
  const r = await run(noSearch)
  check('отсутствие search-сценария → отклонено (AST: 2 теста, 4 проверки — мало)', r.ok === false && /минимум 3 настоящих теста/.test(r.output || ''),
    (r.output || '').split('\n')[0])
}

console.log(failed === 0 ? '\nPOINT 4 VERIFIED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed ? 1 : 0)

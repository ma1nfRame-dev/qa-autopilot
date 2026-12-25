// Проверка пункта 3: мутационные проверки + запрет тестов без expect
const BASE = 'http://127.0.0.1:3901'

const goodSolution = `import { test, expect } from '@playwright/test'

test('successful login', async ({ page }) => {
  await page.goto('/login.html')
  await page.getByRole('textbox', { name: 'Username' }).fill('student')
  await page.getByRole('textbox', { name: 'Password' }).fill('qwerty123')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Успешный вход!')).toBeVisible()
})
`
const weakTest = `import { test, expect } from '@playwright/test'

test('page opens', async ({ page }) => {
  await page.goto('/login.html')
  await expect(page).toHaveTitle(/Login/)
})
`
const noExpect = `import { test } from '@playwright/test'

test('actions only, no checks', async ({ page }) => {
  await page.goto('/login.html')
  await page.getByRole('textbox', { name: 'Username' }).fill('student')
  await page.getByRole('button', { name: 'Sign in' }).click()
})
`
const brokenHealthy = `import { test, expect } from '@playwright/test'

test('login fails with wrong creds by design mistake', async ({ page }) => {
  await page.goto('/login.html')
  await page.getByRole('textbox', { name: 'Username' }).fill('nobody')
  await page.getByRole('textbox', { name: 'Password' }).fill('nothing')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Успешный вход!')).toBeVisible()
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

let failed = 0
const check = (name, cond, extra) => {
  if (!cond) failed++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`)
  if (extra) console.log('   ' + extra.replace(/\n/g, ' | ').slice(0, 220))
}

{
  const r = await run('m2l3s3', goodSolution)
  check('эталон принят + оба бага пойманы', r.ok === true && /Мутационная проверка/.test(r.output || '') && (r.output.match(/баг пойман/g) || []).length === 2,
    (r.output || '').split('\n').filter(l => l.includes('баг')).join(' | '))
}
{
  const r = await run('m2l3s3', weakTest)
  check('слабый тест (не ловит баги) отклонён', r.ok === false && /не заметили баг/.test(r.output || ''),
    (r.output || '').split('\n').filter(l => l.includes('баг')).join(' | ').slice(0, 180))
}
{
  const r = await run('m2l3s3', noExpect)
  check('тест без expect не засчитан', r.ok === false && /ни одной проверки/.test(r.output || ''),
    (r.output || '').split('\n')[0])
}
{
  const r = await run('m2l3s3', brokenHealthy)
  check('тест, падающий на здоровом полигоне, — обычный фейл', r.ok === false && !/не заметили баг/.test(r.output || ''))
}

console.log(failed === 0 ? '\nPOINT 3 VERIFIED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed ? 1 : 0)

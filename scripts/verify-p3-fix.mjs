// Проверка пункта 3: AST-анализ — комментарии/строки/expect(true) не считаются
const BASE = 'http://127.0.0.1:3901'

const commentCheat = `import { test, expect } from '@playwright/test'

// expect(page.getByRole('button')).toBeVisible()
const sample = 'expect(page.locator("#x")).toHaveText("y")'

test('checks live only in comments and strings', async ({ page }) => {
  await page.goto('/login.html')
  expect(true).toBeTruthy()
  expect('checked').toContain('check')
})
`
const genuine = `import { test, expect } from '@playwright/test'

test('login page loads', async ({ page }) => {
  await page.goto('/login.html')
  await expect(page).toHaveTitle('QA Playground — Login')
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
})
`
const examSmall = `import { test, expect } from '@playwright/test'

// Тестируем /library.html
// page.getByPlaceholder('Поиск по названию или автору...').fill('Чистый код')
// row.getByRole('button', { name: 'Взять' }).click()
// row.getByRole('button', { name: 'Вернуть' }).click()
// expect(page.locator('.empty')).toBeVisible()
// expect(page.locator('.copies')).toContainText('На руках: 1')

test('noop visit', async ({ page }) => {
  await page.goto('/library.html')
  await expect(page.locator('h1')).toBeVisible()
})
`

async function run(stepId, code) {
  return (await fetch(BASE + '/api/run-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stepId, code, mode: 'pw' }),
  })).json()
}

let failed = 0
const check = (name, cond, extra) => {
  if (!cond) failed++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`)
  if (extra) console.log('   ' + String(extra).replace(/\n/g, ' | ').slice(0, 200))
}

{
  const r = await run('m2l1s3', commentCheat)
  check('expect в комментариях/строках/expect(true) не засчитаны', r.ok === false && /ни одной проверки/.test(r.output || ''), (r.output || '').split('\n')[0])
}
{
  const r = await run('m2l1s3', genuine)
  check('настоящие expect (по page) засчитаны + мутации ловятся', r.ok === true && (r.output.match(/баг пойман/g) || []).length === 2,
    (r.output || '').split('\n').filter(l => l.includes('баг')).join(' | ').slice(0, 200))
}
{
  const r = await run('m10l1s1', examSmall)
  check('экзамен: словесный noop отклонён по AST-минимуму', r.ok === false && /минимум 3 настоящих теста/.test(r.output || ''), (r.output || '').split('\n')[0])
}

console.log(failed === 0 ? '\nPOINT 3 VERIFIED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed ? 1 : 0)

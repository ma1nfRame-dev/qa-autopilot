// Проверка пунктов 12–14: экзамен (мутации + скрытые требования), ранг, 30 дней
const BASE = 'http://127.0.0.1:3901'

const solution = await (async () => {
  // вычитываем эталон из исходника курса — проверяем РЕАЛЬНОЕ решение
  const fs = await import('fs')
  const src = fs.readFileSync('src/curriculum/m10.ts', 'utf-8')
  const m = src.match(/solution: `([\s\S]*?)`,\n          hints:/)
  return m[1]
})()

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
  if (extra) console.log('   ' + extra.replace(/\n/g, ' | ').slice(0, 240))
}

// 1. эталон: healthy pass + 3 бага пойманы
const r1 = await run('m10l1s1', solution)
const caught = (r1.output.match(/баг пойман/g) || []).length
check('экзамен: эталон принят, все 3 бага пойманы', r1.ok === true && caught === 3, (r1.output || '').split('\n').filter(l => l.includes('баг')).join(' | ').slice(0, 260))

// 2. работа на другом приложении (shop вместо library) — отклонена скрытой проверкой
const wrongApp = `import { test, expect } from '@playwright/test'
test('shop works', async ({ page }) => {
  await page.goto('/shop.html')
  await page.locator('tr').first().getByRole('button', { name: 'В корзину' }).click()
  await expect(page.locator('#cart-count')).toHaveText('1')
})
test('shop again', async ({ page }) => {
  await page.goto('/shop.html')
  await expect(page.locator('#cart-total')).toBeVisible()
})
test('shop third', async ({ page }) => {
  await page.goto('/shop.html')
  await expect(page.locator('#checkout-btn')).toBeEnabled()
})
`
const r2 = await run('m10l1s1', wrongApp)
check('тестирует не то приложение → отклонено скрытой проверкой', r2.ok === false && /library\.html/.test(r2.output || ''), (r2.output || '').split('\n')[0])

// 3. недостаточно тестов/проверок — отклонено
const small = `import { test, expect } from '@playwright/test'
test('library opens', async ({ page }) => {
  await page.goto('/library.html')
  await expect(page.locator('#search')).toBeVisible()
})
`
const r3 = await run('m10l1s1', small)
check('1 тест / 1 проверка → отклонено скрытой проверкой', r3.ok === false && /не засчитано/.test(r3.output || ''), (r3.output || '').split('\n')[0])

// 4. days === 30
const { default: fs } = await import('fs')
const roadmap = fs.readFileSync('src/roadmap.ts', 'utf-8')
const dayIds = [...roadmap.matchAll(/id: '(w\d+d\d+)'/g)].map(m => m[1])
check('план содержит 30 дней', dayIds.length === 30, 'дней в треке: ' + dayIds.length)

// 5. m0 входной тест присутствует и первый в пути
const { CURRICULUM } = await import('../src/curriculum/index.ts')
check('входной тест — первый модуль пути', CURRICULUM[0].id === 'm0')

// 6. ранг: без экзамена Middle недостижим (проверка логики currentRank)
const { currentRank } = await import('../src/progress.ts')
const fakeProgressAllButExam = {
  completedSteps: {},
  quizAnswers: {},
}
// отметим все шаги кроме экзамена
for (const m of CURRICULUM) for (const l of m.lessons) for (const s of l.steps) {
  if (s.id !== 'm10l1s1') fakeProgressAllButExam.completedSteps[s.id] = Date.now()
}
const rankNoExam = currentRank(fakeProgressAllButExam)
check('все шаги, кроме экзамена → ранг НЕ Middle: "' + rankNoExam + '"', rankNoExam !== 'Middle' && /экзамен/.test(rankNoExam))

const fullProgress = fakeProgressAllButExam.completedSteps
for (const m of CURRICULUM) for (const l of m.lessons) for (const s of l.steps) fullProgress[s.id] = Date.now()
const rankWithExam = currentRank({ completedSteps: fullProgress, quizAnswers: {} })
check('экзамен сдан (формально) → ранг Middle', rankWithExam === 'Middle')

console.log(failed === 0 ? '\nPOINTS 12–14 VERIFIED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed ? 1 : 0)

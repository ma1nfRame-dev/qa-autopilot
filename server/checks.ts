// ═══ Скрытые проверки для ts-задач: живут на сервере, ученик их не видит ═══
// Каждая запись — код, который раннер дописывает к wrapper-файлу:
//   import * as sol from './<stepId>.task'
//   <здесь проверки>
// Проверки выполняются через tsx; ok = exit code 0.

export const TS_CHECKS: Record<string, string> = {
  // ── m1l1s4: переменные и типы ──
  'm1l1s4': `
if (typeof sol.baseUrl !== 'string') throw new Error('baseUrl должен быть string, а не ' + typeof sol.baseUrl)
if (sol.baseUrl !== 'http://localhost:3901/playground') throw new Error('Неверное значение baseUrl: ' + sol.baseUrl)
if (sol.maxTimeout !== 30000) throw new Error('Неверный maxTimeout: ' + sol.maxTimeout)
if (sol.headless !== true) throw new Error('headless должен быть true, а не ' + sol.headless)
console.log('CHECKS_PASSED')
`,

  // ── m1l2s3: функции ──
  'm1l2s3': `
if (typeof sol.formatPrice !== 'function') throw new Error('formatPrice не экспортирована')
if (sol.formatPrice(1200) !== '1200.00 ₽') throw new Error('formatPrice(1200) → ' + sol.formatPrice(1200) + ' (ожидалось "1200.00 ₽")')
if (sol.formatPrice(99.5) !== '99.50 ₽') throw new Error('formatPrice(99.5) → ' + sol.formatPrice(99.5) + ' (ожидалось "99.50 ₽")')
if (typeof sol.isAdult !== 'function') throw new Error('isAdult не экспортирована')
if (sol.isAdult(17) !== false) throw new Error('isAdult(17) должен быть false')
if (sol.isAdult(18) !== true) throw new Error('isAdult(18) должен быть true')
if (sol.isAdult(25) !== true) throw new Error('isAdult(25) должен быть true')
console.log('CHECKS_PASSED')
`,

  // ── m1l3s4: массивы и объекты ──
  'm1l3s4': `
const people = [
  { id: 1, name: 'Anna',  dept: 'QA',     salary: 120000, active: true },
  { id: 2, name: 'Boris', dept: 'Dev',    salary: 180000, active: false },
  { id: 3, name: 'Vera',  dept: 'Design', salary: 95000,  active: true },
  { id: 4, name: 'Gleb',  dept: 'QA',     salary: 140000, active: true },
]
if (sol.findByName(people, 'Boris')?.id !== 2) throw new Error('findByName сломан')
if (sol.findByName(people, 'Хакер') !== undefined) throw new Error('findByName должен вернуть undefined для неизвестного имени')
if (sol.totalSalary(people) !== 535000) throw new Error('totalSalary: ' + sol.totalSalary(people) + ' (ожидалось 535000)')
if (JSON.stringify(sol.activeNames(people)) !== JSON.stringify(['Anna', 'Vera', 'Gleb']))
  throw new Error('activeNames: ' + JSON.stringify(sol.activeNames(people)))
console.log('CHECKS_PASSED')
`,

  // ── m1l4s3: async/await, retry ──
  'm1l4s3': `
const wait = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms))
const main = async (): Promise<void> => {
  if (typeof sol.retry !== 'function') throw new Error('retry не экспортирована')
  const r1 = await sol.retry(async () => 'ok', 3)
  if (r1 !== 'ok') throw new Error('retry должен вернуть результат операции')
  let calls = 0
  const r2 = await sol.retry(async () => {
    calls++
    if (calls < 3) throw new Error('fail')
    return 'finally'
  }, 5)
  if (r2 !== 'finally') throw new Error('retry должен вернуть результат успешной попытки')
  if (calls !== 3) throw new Error('retry сделал ' + calls + ' вызовов вместо 3')
  let thrown = false
  try {
    await sol.retry(async () => { throw new Error('always fails') }, 2)
  } catch {
    thrown = true
  }
  if (!thrown) throw new Error('retry должен бросить ошибку, когда все попытки провалились')
  console.log('CHECKS_PASSED')
}
void main()
`,

  // ── m1l6s3: дженерики ──
  'm1l6s3': `
if (sol.first([1, 2, 3]) !== 1) throw new Error('first([1,2,3]) должен вернуть 1')
if (sol.first([]) !== undefined) throw new Error('first([]) должен вернуть undefined')
if (sol.last([1, 2, 3]) !== 3) throw new Error('last([1,2,3]) должен вернуть 3')
if (sol.last([]) !== undefined) throw new Error('last([]) должен вернуть undefined')
if (JSON.stringify(sol.unique([1, 2, 1, 3, 2])) !== JSON.stringify([1, 2, 3]))
  throw new Error('unique на числах сломан: ' + JSON.stringify(sol.unique([1, 2, 1, 3, 2])))
if (JSON.stringify(sol.unique(['a', 'b', 'a'])) !== JSON.stringify(['a', 'b']))
  throw new Error('unique на строках сломан: ' + JSON.stringify(sol.unique(['a', 'b', 'a'])))
console.log('CHECKS_PASSED')
`,

  // ── m9l1s4: сборка конфига ──
  'm9l1s4': `
const main = (): void => {
  if (typeof sol.buildConfig !== 'function') throw new Error('buildConfig не экспортирована')
  const local = sol.buildConfig({ ci: false, baseUrl: 'http://127.0.0.1:3901' })
  const ci = sol.buildConfig({ ci: true, baseUrl: 'https://stage.example.com' })
  if (local.retries !== 0) throw new Error('локально retries должен быть 0, а не ' + local.retries)
  if (ci.retries !== 2) throw new Error('в CI retries должен быть 2, а не ' + ci.retries)
  if (local.baseURL !== 'http://127.0.0.1:3901') throw new Error('baseURL локально неверный: ' + local.baseURL)
  if (ci.baseURL !== 'https://stage.example.com') throw new Error('baseURL в CI неверный: ' + ci.baseURL)
  if (local.headless !== false) throw new Error('локально headless должен быть false')
  if (ci.headless !== true) throw new Error('в CI headless должен быть true')
  if (local.trace !== 'off') throw new Error("локально trace = 'off'")
  if (ci.trace !== 'retain-on-failure') throw new Error("в CI trace = 'retain-on-failure'")
  if (JSON.stringify(local.projects) !== JSON.stringify(['chromium'])) throw new Error('локальные projects: ' + JSON.stringify(local.projects))
  if (JSON.stringify(ci.projects) !== JSON.stringify(['chromium', 'firefox'])) throw new Error('проекты CI: ' + JSON.stringify(ci.projects))
  console.log('CHECKS_PASSED')
}
void main()
`,

  // ── m9l2s3: пайплайн как код ──
  'm9l2s3': `
const main = (): void => {
  if (typeof sol.buildCiSteps !== 'function') throw new Error('buildCiSteps не экспортирована')
  const base = ['checkout', 'setup-node', 'npm ci', 'playwright install', 'run tests']
  const pr = sol.buildCiSteps('pr')
  const nightly = sol.buildCiSteps('nightly')
  if (JSON.stringify(pr) !== JSON.stringify(base))
    throw new Error('pr-пайплайн неверный: ' + JSON.stringify(pr))
  const expectedNightly = [...base, 'upload report', 'upload trace']
  if (JSON.stringify(nightly) !== JSON.stringify(expectedNightly))
    throw new Error('nightly-пайплайн неверный: ' + JSON.stringify(nightly))
  console.log('CHECKS_PASSED')
}
void main()
`,
}

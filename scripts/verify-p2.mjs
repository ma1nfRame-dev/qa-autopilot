// Проверка пункта 2: скрытые проверки на сервере + typecheck strict
const BASE = 'http://127.0.0.1:3901'

const good = `export const formatPrice = (price: number): string => price.toFixed(2) + ' ₽'
export const isAdult = (age: number): boolean => age >= 18
`
const wrongValue = `export const formatPrice = (price: number): string => price.toFixed(2) + ' руб'
export const isAdult = (age: number): boolean => age >= 18
`
const typeError = `const x: number = 'это строка'
export const formatPrice = (price: number): string => price.toFixed(2) + ' ₽'
export const isAdult = (age: number): boolean => age >= 18
`
const starter = `export const formatPrice = (price: number): string => {
  return ''
}
export const isAdult = (age: number): boolean => {
  return false
}
`
const retryGood = `const delay = (ms: number): Promise<void> => new Promise(r => setTimeout(r, ms))
export const retry = async (operation: () => Promise<string>, attempts: number): Promise<string> => {
  let last: unknown
  for (let i = 0; i < attempts; i++) {
    try { return await operation() } catch (e) { last = e; await delay(100) }
  }
  throw last
}
`

async function run(stepId, code, mode = 'ts') {
  const res = await fetch(BASE + '/api/run-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stepId, code, mode }),
  })
  return res.json()
}

let failed = 0
const check = (name, cond, extra) => {
  if (!cond) failed++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`)
  if (extra) console.log('   ' + extra)
}

{
  const r = await run('m1l2s3', good)
  check('верное решение принято', r.ok === true, (r.output || '').split('\n')[0])
}
{
  const r = await run('m1l2s3', wrongValue)
  check('неверное значение отклонено', r.ok === false && /formatPrice\(1200\)/.test(r.output || ''), (r.output || '').split('\n')[1]?.slice(0, 90))
}
{
  const r = await run('m1l2s3', typeError)
  check('typecheck strict отверг типы', r.ok === false && /typecheck/i.test(r.output || ''), (r.output || '').split('\n')[1]?.slice(0, 90))
}
{
  const r = await run('m1l2s3', starter)
  check('пустой шаблон отклонён', r.ok === false, (r.output || '').split('\n')[1]?.slice(0, 90))
}
{
  const r = await run('m1l4s3', retryGood)
  check('retry (async, без TLA) принят', r.ok === true, (r.output || '').split('\n')[0])
}
{
  const r = await run('m1l1s4', `export const baseUrl = 'http://localhost:3901/playground'\nexport const maxTimeout = 30000\nexport const headless = true\nconsole.log(baseUrl, maxTimeout, headless)\n`)
  check('m1l1s4: приняты и const без аннотаций (типы выведены)', r.ok === true, (r.output || '').split('\n').slice(0, 3).join(' | '))
}
{
  const r = await run('m1l6s3', `export const first = <T>(arr: T[]): T | undefined => arr[0]
export const last = <T>(arr: T[]): T | undefined => arr[arr.length - 1]
export const unique = <T>(arr: T[]): T[] => [...new Set(arr)]
`)
  check('m1l6s3: дженерики приняты', r.ok === true)
}

console.log(failed === 0 ? '\nPOINT 2 VERIFIED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed ? 1 : 0)

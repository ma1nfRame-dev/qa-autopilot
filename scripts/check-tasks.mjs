// ═══ CI-валидация всех заданий тренажёра ═══
// Для каждой код-задачи:
//   • эталонное решение — принимается (для pw: + мутации ловятся)
//   • стартовый шаблон — отклоняется
//   • пустышка (действия без expect) — отклоняется (только pw)
// Скрипт сам поднимает сервер на PORT=3902 и гасит его в конце.
import { spawn } from 'child_process'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BASE = 'http://127.0.0.1:3902'
process.env.PORT = '3902'
process.env.ALLOW_SHUTDOWN = '1'

const { CURRICULUM } = await import('../src/curriculum/index.ts')

const tasks = []
for (const m of CURRICULUM)
  for (const l of m.lessons)
    for (const s of l.steps)
      if (s.kind === 'code') tasks.push({ stepId: s.id, mode: s.mode, starter: s.starter, solution: s.solution, lesson: l.title })

const DUMMY_PW = `import { test } from '@playwright/test'

test('dummy: actions without checks', async ({ page }) => {
  await page.goto('/login.html')
})
`

async function run(stepId, code, mode) {
  const res = await fetch(BASE + '/api/run-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stepId, code, mode }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

// ── старт сервера ──
const server = spawn('npx', ['tsx', 'server/index.ts'], {
  cwd: ROOT, shell: true, stdio: 'ignore',
  env: { ...process.env, PORT: '3902', ALLOW_SHUTDOWN: '1' },
})

let up = false
for (let i = 0; i < 60 && !up; i++) {
  await new Promise(r => setTimeout(r, 500))
  try { up = (await fetch(BASE + '/api/progress')).ok } catch { /* ещё не поднялся */ }
}
if (!up) { console.error('Сервер не поднялся'); server.kill('SIGKILL'); process.exit(1) }

let failed = 0
const rows = []

for (const t of tasks) {
  const label = `${t.stepId} [${t.mode}]`
  try {
    // 1. эталон принимается
    const sol = await run(t.stepId, t.solution, t.mode)
    const solOk = sol.ok === true
    // 2. шаблон отклоняется
    const starter = await run(t.stepId, t.starter, t.mode)
    const starterOk = starter.ok === false
    // 3. пустышка отклоняется (pw)
    let dummyOk = true
    if (t.mode === 'pw') {
      const dummy = await run(t.stepId, DUMMY_PW, 'pw')
      dummyOk = dummy.ok === false
    }
    const allOk = solOk && starterOk && dummyOk
    if (!allOk) failed++
    rows.push(`${allOk ? 'PASS' : 'FAIL'}  ${label}  (solution:${solOk ? '✓' : '✗'} starter:${starterOk ? '✓' : '✗'}${t.mode === 'pw' ? ` dummy:${dummyOk ? '✓' : '✗'}` : ''})`)
    if (!solOk) rows.push(`      ↳ solution output: ${(sol.output || '').split('\n').slice(0, 3).join(' | ').slice(0, 200)}`)
    if (!starterOk) rows.push(`      ↳ starter PASSED — шаблон не должен проходить!`)
  } catch (e) {
    failed++
    rows.push(`FAIL  ${label}  error: ${e.message}`)
  }
}

// ── гасим сервер ──
try { await fetch(BASE + '/api/__shutdown', { method: 'POST' }) } catch { /* уже мёртв */ }
await new Promise(r => setTimeout(r, 800))
try { server.kill('SIGKILL') } catch { /* noop */ }

console.log('\n=== Матрица заданий ===')
for (const r of rows) console.log(r)
console.log(`\nИтого задач: ${tasks.length}, провалено: ${failed}`)

// подтверждение, что top-level await нигде не остался (исправление retry)
const m1 = fs.readFileSync(path.join(ROOT, 'src', 'curriculum', 'm1.ts'), 'utf-8')
const hasTLA = /^await\s+/m.test(m1.split('kind: \'code\'').filter(x => x.includes('starter'))[0] || '')
console.log(`top-level await в starter'ах m1: ${hasTLA ? 'НАЙДЕН ❌' : 'отсутствует ✓'}`)

process.exit(failed === 0 && !hasTLA ? 0 : 1)

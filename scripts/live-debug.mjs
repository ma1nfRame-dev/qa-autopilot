// Отправляет один pw-запуск и показывает состояние арены до/после
import fs from 'fs'

const ARENA = 'E:\\new_pj\\aqa-trainer\\arena'
const list = () => fs.readdirSync(ARENA)

console.log('before:', list())

const code = `import { test, expect } from '@playwright/test'

test('api debug test', async ({ page }) => {
  await page.goto('/login.html')
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
})
`

const res = await fetch('http://localhost:3901/api/run-test', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ stepId: 'debug-live', code, mode: 'pw' }),
})
const r = await res.json()
console.log('after:', list())
console.log('ok:', r.ok, '| passed:', r.passed, '| failed:', r.failed, '|', r.durationMs + 'ms')
console.log('output:', (r.output || '').slice(0, 500))

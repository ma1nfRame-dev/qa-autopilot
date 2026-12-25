// Проверка пункта 10: вкладки, файлы, iframe — эталоны ловят мутации
const BASE = 'http://127.0.0.1:3901'

const tasks = {
  m4l3s3: `import { test, expect } from '@playwright/test'

test('new tab opens, original stays', async ({ page }) => {
  await page.goto('/tabs.html')
  const popupPromise = page.context().waitForEvent('page')
  await page.getByRole('link', { name: 'Открыть логин в новой вкладке' }).click()
  const popup = await popupPromise
  await expect(popup).toHaveURL(/login\\.html/)
  await expect(popup.getByRole('heading', { name: '🔐 Login' })).toBeVisible()
  await expect(page).toHaveURL(/tabs\\.html/)
})
`,
  m4l4s3: `import { test, expect } from '@playwright/test'
import fs from 'fs'

test('upload + download round trip', async ({ page }) => {
  await page.goto('/files.html')
  const filePath = 'arena/upload-me.txt'
  fs.writeFileSync(filePath, 'hello from autotest')
  await page.setInputFiles('input[type=file]', filePath)
  await expect(page.getByText('upload-me.txt')).toBeVisible()
  await expect(page.getByText('19 байт')).toBeVisible()

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('link', { name: /Скачать report\\.txt/ }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('report.txt')
  const savedPath = 'arena/' + download.suggestedFilename()
  await download.saveAs(savedPath)
  expect(fs.readFileSync(savedPath, 'utf-8')).toContain('QA Autopilot')
})
`,
  m4l5s3: `import { test, expect } from '@playwright/test'

test('iframe counter', async ({ page }) => {
  await page.goto('/iframe.html')
  const frame = page.frameLocator('#app-frame')
  const inc = frame.getByRole('button', { name: '+1' })
  await inc.click()
  await inc.click()
  await inc.click()
  await expect(frame.locator('#count')).toHaveText('3')
  await expect(frame.getByText('Разблокировано!')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Мини-счётчик внутри iframe' })).toBeVisible()
})
`,
}

let failed = 0
for (const [stepId, code] of Object.entries(tasks)) {
  const res = await fetch(BASE + '/api/run-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stepId, code, mode: 'pw' }),
  })
  const r = await res.json()
  const caught = (r.output.match(/баг пойман/g) || []).length
  const ok = r.ok === true && caught >= 2
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${stepId}  ok=${r.ok}, багов поймано: ${caught}`)
  if (!ok) console.log('  ', (r.output || '').split('\n').slice(0, 6).join(' | '))
}
console.log(failed === 0 ? '\nPOINT 10 VERIFIED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed ? 1 : 0)

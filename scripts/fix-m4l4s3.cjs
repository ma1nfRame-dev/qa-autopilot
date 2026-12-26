// Заменяет fs-версию starter/solution m4l4s3 на версию без fs (по заголовку starter без fs уже есть)
const fs = require('fs')
const FILE = 'src/curriculum/m4.ts'
let t = fs.readFileSync(FILE, 'utf-8')

const i = t.indexOf("id: 'm4l4s3'")
const solIdx = t.indexOf('solution: `', i)
const solEnd = t.indexOf('`,', solIdx)
const oldSol = t.slice(solIdx, solEnd + 2)

const newSol = 'solution: `' + [
  "import { test, expect } from '@playwright/test'",
  '',
  "test('upload + download round trip', async ({ page }) => {",
    "  await page.goto('/files.html')",
    '',
    "  await page.setInputFiles('input[type=file]', {",
    "    name: 'upload-me.txt',",
    "    mimeType: 'text/plain',",
    "    buffer: 'hello from autotest',",
    '  })',
    "  await expect(page.getByText('upload-me.txt')).toBeVisible()",
    "  await expect(page.getByText('17 байт')).toBeVisible()",
    '',
    "  const downloadPromise = page.waitForEvent('download')",
    "  await page.getByRole('link', { name: /Скачать report\\.txt/ }).click()",
    '  const download = await downloadPromise',
    "  expect(download.suggestedFilename()).toBe('report.txt')",
  '})',
].join('\n') + '`,'

if (oldSol.includes('fs from') || oldSol.includes('fs.')) {
  t = t.slice(0, solIdx) + newSol + t.slice(solEnd + 2)
  fs.writeFileSync(FILE, t, 'utf-8')
  console.log('solution m4l4s3 заменён на версию без fs')
} else {
  console.log('solution m4l4s3 уже без fs')
}
// проверка: в блоке m4l4s3 нет fs
const check = fs.readFileSync(FILE, 'utf-8')
const block = check.slice(check.indexOf("id: 'm4l4s3'"), check.indexOf('m4l5', check.indexOf("id: 'm4l4s3'")))
console.log('fs в блоке m4l4s3:', /import fs|\bfs\./.test(block) ? 'ЕСТЬ ❌' : 'нет ✅')

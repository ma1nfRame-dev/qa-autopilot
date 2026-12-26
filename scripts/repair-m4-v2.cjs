// Ремонт v3: чинит сломанные options по улучшенному поиску + m4l4s3 без fs
const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const FILE = path.join(__dirname, '..', 'src', 'curriculum', 'm4.ts')
const NEW_OPTIONS = {
  m4l1s2: ['check() выполняется быстрее обычного клика за счёт внутренних оптимизаций Playwright', 'check() гарантирует конечное состояние «отмечен» и не ломается, если уже отмечен', 'click() не работает с чекбоксами — нужен специальный метод', 'check() автоматически отправляет форму после переключения'],
  m4l2s2: ['page.getByText() — диалог это обычный элемент на странице', 'Через хендлер: page.on("dialog", d => d.message())', 'Никак, текст диалога недоступен из DOM', 'Через page.title() после клика'],
  m4l3s2: ['Событие случится при клике — поздняя подписка его пропустит', 'Так требует TypeScript: без подписки код не скомпилируется', 'После клика подписка работает, но с задержкой на тик', 'Разницы нет: это чисто вопрос стиля написания кода'],
  m4l5s2: ["page.locator('iframe #app-frame').getByRole('button', { name: '+1' })", "page.frameLocator('#app-frame').getByRole('button')", "page.getByRole('button').locator('#app-frame')", "page.frames('app-frame').getByRole('button')"],
}

let lines = fs.readFileSync(FILE, 'utf-8').split('\n')
let repaired = 0
for (const [qid, options] of Object.entries(NEW_OPTIONS)) {
  const i = lines.findIndex(l => l.includes(`id: '${qid}'`))
  if (i === -1) { console.log(qid, '— id не найден'); continue }
  let j = -1
  for (let k = i; k < Math.min(i + 10, lines.length); k++) {
    if (lines[k].includes('options: [')) { j = k; break }
  }
  if (j === -1) { console.log(qid, '— options: [ не найден'); continue }
  const open = lines[j].lastIndexOf('options: [')
  const close = lines[j].indexOf(']', open)
  if (close !== -1) { continue } // целый
  lines[j] = lines[j].slice(0, open) + 'options: [' + options.map(o => JSON.stringify(o)).join(', ') + '],'
  // удалить строки-обломки между j и correct:
  let k = j + 1
  while (k < lines.length && !lines[k].includes('correct:')) k++
  lines.splice(j + 1, k - (j + 1))
  repaired++
}
fs.writeFileSync(FILE, lines.join('\n'), 'utf-8')
console.log('options восстановлено:', repaired)

// ── m4l4s3: заменить fs-версию starter/solution на версию без fs ──
let text = fs.readFileSync(FILE, 'utf-8')
const stIdx = text.indexOf("starter: `import { test, expect } from '@playwright/test'\nimport fs from 'fs'")
if (stIdx === -1) {
  console.log('fs-версия starter не найдена (возможно уже исправлено)')
} else {
  const starterNoFs = [
    "import { test, expect } from '@playwright/test'",
    '',
    "test('upload + download round trip', async ({ page }) => {",
    '  await page.goto(\'/files.html\')',
    '',
    '  // 1. setInputFiles c виртуальным файлом { name, mimeType, buffer }',
    '  // 2. assert UI: имя и размер',
    '  // 3. waitForEvent(\'download\') → клик → suggestedFilename',
    '})',
  ].join('\n')
  const solutionNoFs = [
    "import { test, expect } from '@playwright/test'",
    '',
    "test('upload + download round trip', async ({ page }) => {",
    '  await page.goto(\'/files.html\')',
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
  ].join('\n')

  // границы блока starter → до hints: [ ... ],
  const hintsIdx = text.indexOf('hints: [', stIdx)
  const blockEnd = text.indexOf('],', hintsIdx) + 2
  const newBlock =
    'starter: `' + starterNoFs + '`' +
    ',\n          solution: `' + solutionNoFs + '`' +
    ',\n          hints: [\n' +
    '            \'setInputFiles принимает виртуальный файл: { name: "upload-me.txt", mimeType: "text/plain", buffer: "hello from autotest" }\',\n' +
    '            \'"hello from autotest" — 17 символов, UI покажет "17 байт"\',\n' +
    '            \'Скачивание: подписка waitForEvent("download") ДО клика; имя — download.suggestedFilename()\',\n' +
    '          ],'
  text = text.slice(0, stIdx) + newBlock + text.slice(blockEnd)
  fs.writeFileSync(FILE, text, 'utf-8')
  console.log('m4l4s3: starter/solution заменены на версии без fs')
}

// Ремонт m4.ts: чинит сломанные quiz options и m4l4s3 без fs
const fs = require('fs')
const path = require('path')

const full = path.join(__dirname, '..', 'src', 'curriculum', 'm4.ts')
const NEW_OPTIONS = {
  m4l1s2: ['check() выполняется быстрее обычного клика за счёт внутренних оптимизаций Playwright', 'check() гарантирует конечное состояние «отмечен» и не ломается, если уже отмечен', 'click() не работает с чекбоксами — нужен специальный метод', 'check() автоматически отправляет форму после переключения'],
  m4l2s2: ['page.getByText() — диалог это обычный элемент на странице', 'Через хендлер: page.on("dialog", d => d.message())', 'Никак, текст диалога недоступен из DOM', 'Через page.title() после клика'],
  m4l3s2: ['Событие случится при клике — поздняя подписка его пропустит', 'Так требует TypeScript: без подписки код не скомпилируется', 'После клика подписка работает, но с задержкой на тик', 'Разницы нет: это чисто вопрос стиля написания кода'],
  m4l5s2: ["page.locator('iframe #app-frame').getByRole('button', { name: '+1' })", "page.frameLocator('#app-frame').getByRole('button')", "page.getByRole('button').locator('#app-frame')", "page.frames('app-frame').getByRole('button')"],
}

let lines = fs.readFileSync(full, 'utf-8').split('\n')
let repaired = 0
for (const [qid, options] of Object.entries(NEW_OPTIONS)) {
  const i = lines.findIndex(l => l.includes(`id: '${qid}'`))
  if (i === -1) continue
  const open = lines[i].lastIndexOf('options: [')
  if (open === -1) continue
  const close = lines[i].indexOf(']', open)
  if (close !== -1) continue // целая
  lines[i] = lines[i].slice(0, open) + 'options: [' + options.map(o => JSON.stringify(o)).join(', ') + '],'
  // удалить строки-обломки между этой и correct:
  let j = i + 1
  while (j < lines.length && !lines[j].includes('correct:')) {
    if (!lines[j].includes('options: [')) { j++; continue }
    // это новый вставленный? нет — обломков быть не должно; удаляем пустые
    j++
  }
  repaired++
}
fs.writeFileSync(full, lines.join('\n'), 'utf-8')
console.log('repaired:', repaired)

// m4l4s3: решение и стартер без fs (fs-версия сломана балансом — вернуть из git и заменить)
const head = require('child_process').execSync('git show HEAD:src/curriculum/m4.ts', { cwd: path.join(__dirname, '..'), encoding: 'utf-8' })
const m = head.match(/starter: `([\s\S]*?)`,\n          solution: `([\s\S]*?)`,\n          hints: \[([\s\S]*?)\],\n        },\n      ],\n    },\n    \/\/ ─+\n    \/\/ ─ Урок 5/)
if (!m) { console.log('exam block not found — ручная вставка'); process.exit(0) }
let text = fs.readFileSync(full, 'utf-8')

const starterNoFs = `import { test, expect } from '@playwright/test'

test('upload + download round trip', async ({ page }) => {
  await page.goto('/files.html')

  // 1. setInputFiles c виртуальным файлом { name, mimeType, buffer }
  // 2. assert UI: имя и размер
  // 3. waitForEvent('download') → клик → suggestedFilename
})`
const solutionNoFs = `import { test, expect } from '@playwright/test'

test('upload + download round trip', async ({ page }) => {
  await page.goto('/files.html')

  await page.setInputFiles('input[type=file]', {
    name: 'upload-me.txt',
    mimeType: 'text/plain',
    buffer: 'hello from autotest',
  })
  await expect(page.getByText('upload-me.txt')).toBeVisible()
  await expect(page.getByText('17 байт')).toBeVisible()

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('link', { name: /Скачать report\\.txt/ }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('report.txt')
})`
const hintsNoFs = `            'setInputFiles принимает виртуальный файл: { name: "upload-me.txt", mimeType: "text/plain", buffer: "hello from autotest" }',
            '"hello from autotest" — 17 символов, UI покажет "17 байт"',
            'Скачивание: подписка waitForEvent("download") ДО клика; имя — download.suggestedFilename()',
          ],`

// заменяем текущий (сломанный) starter/solution m4l4s3 на версии без fs
const cur = text
const stIdx = cur.indexOf("starter: `import { test, expect } from '@playwright/test'\nimport fs from 'fs'")
if (stIdx === -1) { console.log('fs-версия starter не найдена — возможно уже без fs'); process.exit(0) }
const solStart = cur.indexOf('solution: `', stIdx)
const hintsStart = cur.indexOf('hints: [', solStart)
const blockEnd = cur.indexOf('],', hintsStart) + 2
const newBlock = `starter: ` + '`' + starterNoFs.slice(1) + '`' + `,\n          solution: ` + '`' + solutionNoFs + '`' + `,\n          hints: [\n` + hintsNoFs
text = cur.slice(0, stIdx) + newBlock + cur.slice(blockEnd)
fs.writeFileSync(full, text, 'utf-8')
console.log('m4l4s3 starter/solution заменены на версии без fs')

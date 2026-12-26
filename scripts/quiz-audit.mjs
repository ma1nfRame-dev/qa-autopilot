// Аудит квизов: длина вариантов. Верный ответ не должен быть самым длинным
// чаще, чем в 1/3 квизов (при шаффле позиции случайны — длина не должна выдавать ответ).
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { CURRICULUM } = await import('../src/curriculum/index.ts')

const quizzes = []
for (const m of CURRICULUM)
  for (const l of m.lessons)
    for (const s of l.steps)
      if (s.kind === 'quiz') quizzes.push({ id: s.id, correct: s.correct, options: s.options, module: m.id })

const clean = s => s.replace(/\s+/g, ' ').trim().length
const offenders = []
let longestCorrect = 0

for (const q of quizzes) {
  const lens = q.options.map(clean)
  const correctLen = lens[q.correct]
  const maxOther = Math.max(...lens.filter((_, i) => i !== q.correct))
  const isLongest = correctLen > maxOther
  if (isLongest) {
    longestCorrect++
    offenders.push(`${q.id} [${q.module}] корректный (${correctLen}) длиннее максимума среди неверных (${maxOther})`)
  }
}

console.log(`квизов: ${quizzes.length}`)
console.log(`верный ответ — самый длинный: ${longestCorrect} (${Math.round(longestCorrect / quizzes.length * 100)}%)`)
console.log(`допустимо: не более ${Math.floor(quizzes.length / 3)} (~33%)`)
if (offenders.length) {
  console.log('\nнарушители:')
  for (const o of offenders) console.log('  ' + o)
}
const pass = longestCorrect <= Math.floor(quizzes.length / 3)
console.log(pass ? `\nAUDIT PASS ✅` : `\nAUDIT FAIL ❌`)
process.exit(pass ? 0 : 1)

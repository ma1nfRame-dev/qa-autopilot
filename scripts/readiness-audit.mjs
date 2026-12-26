// Разовая проверка готовности: целостность программы, квизов, код-задач и эталонов.
// Запуск: npx tsx scripts/readiness-audit.mjs
const { CURRICULUM } = await import('../src/curriculum/index.ts')

const problems = []
const seenIds = new Map()
let stats = { theory: 0, quiz: 0, code: 0 }

const SANDBOX = [
  { re: /\bprocess\b/, name: 'process' },
  { re: /\btest\s*\.\s*info\b/, name: 'test.info' },
  { re: /\bfs\s*\./, name: 'fs usage' },
  { re: /\brequire\s*\(/, name: 'require()' },
  { re: /\bimport\s*\(\s*['"`]/, name: 'dynamic import' },
]

for (const m of CURRICULUM) {
  let lessonCount = 0
  for (const l of m.lessons) {
    lessonCount++
    if (!l.steps.length) problems.push(`${l.id}: пустой список шагов`)
    for (const s of l.steps) {
      if (seenIds.has(s.id)) problems.push(`ДУБЛИКАТ ID шага: ${s.id} (уже в ${seenIds.get(s.id)})`)
      else seenIds.set(s.id, l.id)

      if (s.kind === 'theory') {
        stats.theory++
        if (!s.html || s.html.trim().length < 50) problems.push(`${s.id}: теория пустая/короткая`)
      }
      if (s.kind === 'quiz') {
        stats.quiz++
        if (!Array.isArray(s.options) || s.options.length < 2) problems.push(`${s.id}: <2 вариантов`)
        if (typeof s.correct !== 'number' || s.correct < 0 || s.correct >= s.options.length)
          problems.push(`${s.id}: correct вне диапазона (${s.correct})`)
        if (!s.explain || !s.explain.trim()) problems.push(`${s.id}: нет объяснения`)
        if (new Set(s.options.map(o => o.trim())).size !== s.options.length) problems.push(`${s.id}: дубли вариантов`)
      }
      if (s.kind === 'code') {
        stats.code++
        if (!s.brief || !s.brief.trim()) problems.push(`${s.id}: нет brief`)
        if (!s.starter || !s.starter.trim()) problems.push(`${s.id}: нет starter`)
        if (!s.solution || s.solution.trim().length < 20) problems.push(`${s.id}: нет эталона`)
        if (!Array.isArray(s.hints) || s.hints.length === 0) problems.push(`${s.id}: нет подсказок`)
        if (!s.page) problems.push(`${s.id}: не задана страница полигона`)
        if (s.mode !== 'pw' && s.mode !== 'ts') problems.push(`${s.id}: mode=${s.mode}`)
        // запреты песочницы в эталоне
        for (const c of SANDBOX)
          if (c.re.test(s.solution)) problems.push(`${s.id}: эталон нарушает песочницу — ${c.name}`)
        const imports = [...s.solution.matchAll(/(?:from|import)\s+['"]([^'"]+)['"]/g)].map(x => x[1])
        for (const imp of imports)
          if (imp !== '@playwright/test' && imp !== 'node:child_process')
            problems.push(`${s.id}: эталон импортирует "${imp}"`)
      }
    }
  }
  console.log(`${m.id.padEnd(4)} ${String(lessonCount).padStart(2)} ур.  ${String(m.lessons.reduce((a, l) => a + l.steps.length, 0)).padStart(3)} шагов  | ${m.title.slice(0, 48)}`)
}

console.log(`\nшагов: theory=${stats.theory} quiz=${stats.quiz} code=${stats.code} (всего ${stats.theory + stats.quiz + stats.code})`)
console.log(`уникальных id: ${seenIds.size}`)
if (problems.length) {
  console.log(`\nПРОБЛЕМЫ (${problems.length}):`)
  for (const p of problems) console.log('  ' + p)
} else {
  console.log('\nСТРУКТУРА ПРОГРАММЫ ЦЕЛАЯ ✅  (эталоны чистые, квизы валидны, id уникальны)')
}
process.exit(problems.length ? 1 : 0)

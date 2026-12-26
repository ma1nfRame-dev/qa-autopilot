// Аудит эталонных решений на нарушений запретов песочницы
const fs = require('fs')
const path = require('path')

const dir = path.join(__dirname, '..', 'src', 'curriculum')
const files = fs.readdirSync(dir).filter(f => /^m\d+\.ts$/.test(f))
const joined = files.map(f => fs.readFileSync(path.join(dir, f), 'utf-8')).join('\n')

const solutions = [...joined.matchAll(/solution: `([\s\S]*?)`,\n\s*hints:/g)].map(m => m[1])
console.log('решений найдено:', solutions.length)

const checks = [
  { re: /\bprocess\b/, name: 'process' },
  { re: /\btest\s*\.\s*info\b/, name: 'test.info' },
  { re: /\bfs\s*\./, name: 'fs usage' },
  { re: /\brequire\s*\(/, name: 'require()' },
  { re: /\bimport\s*\(\s*['"`]/, name: 'dynamic import' },
]
let bad = 0
solutions.forEach((code, i) => {
  for (const c of checks) {
    if (c.re.test(code)) {
      bad++
      console.log(`FAIL решение #${i + 1}: ${c.name} найден`)
    }
  }
  // чужие импорты (не @playwright/test)
  const imports = [...code.matchAll(/(?:from|import)\s+['"]([^'"]+)['"]/g)].map(m => m[1])
  for (const imp of imports) {
    if (imp !== '@playwright/test') {
      bad++
      console.log(`FAIL решение #${i + 1}: импорт "${imp}"`)
    }
  }
})
console.log(bad === 0 ? 'ВСЕ РЕШЕНИЯ ЧИСТЫЕ ✅' : `нарушений: ${bad}`)

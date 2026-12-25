// Диагностика эталона экзамена
const fs = await import('fs')
const src = fs.readFileSync('src/curriculum/m10.ts', 'utf-8')
const m = src.match(/solution: `([\s\S]*?)`,\n          hints:/)
console.log('extracted length:', m ? m[1].length : 'NO MATCH')
const solution = m[1]

const res = await fetch('http://127.0.0.1:3901/api/run-test', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ stepId: 'm10l1s1', code: solution, mode: 'pw' }),
})
console.log('HTTP', res.status)
const r = await res.json()
console.log(JSON.stringify(r, null, 2).slice(0, 1500))

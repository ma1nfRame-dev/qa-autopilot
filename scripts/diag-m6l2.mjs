// Диагностика m6l2s1
const fs = await import('fs')
const src = fs.readFileSync('src/curriculum/m6.ts', 'utf-8')
const m = src.match(/solution: `([\s\S]*?)`,\n          hints:/)
console.log('extracted:', m ? m[1].length : 'NO MATCH')
console.log('── solution ──')
console.log(m[1])

const res = await fetch('http://127.0.0.1:3901/api/run-test', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ stepId: 'm6l2s1', code: m[1], mode: 'pw' }),
})
console.log('HTTP', res.status)
const r = await res.json()
console.log('ok:', r.ok, '| passed:', r.passed, '| failed:', r.failed)
console.log('── output ──')
console.log(r.output)

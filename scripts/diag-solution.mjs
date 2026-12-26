import fs from 'fs'
const t = fs.readFileSync('src/curriculum/m1.ts', 'utf-8')
const idx = t.indexOf("id: 'm1l1s4'")
const sIdx = t.indexOf('solution: `', idx)
const solEnd = t.indexOf('`,', sIdx)
const solution = t.slice(sIdx + 'solution: `'.length, solEnd)
console.log('── solution ──')
console.log(solution)

const r = await (await fetch('http://127.0.0.1:3901/api/run-test', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ stepId: 'm1l1s4', code: solution, mode: 'ts' }),
})).json()
console.log('── result ──')
console.log('ok:', r.ok)
console.log(r.output)

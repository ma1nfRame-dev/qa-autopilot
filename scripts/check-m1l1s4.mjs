import fs from 'fs'
const t = fs.readFileSync('src/curriculum/m1.ts', 'utf-8')
const i = t.indexOf("id: 'm1l1s4'")
const sIdx = t.indexOf('solution: `', i)
const solEnd = t.indexOf('`,', sIdx)
const code = t.slice(sIdx + 'solution: `'.length, solEnd)
const r = await (await fetch('http://127.0.0.1:3901/api/run-test', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ stepId: 'm1l1s4', code, mode: 'ts' }),
})).json()
console.log('m1l1s4 ok:', r.ok, '|', (r.output || '').split('\n')[0])

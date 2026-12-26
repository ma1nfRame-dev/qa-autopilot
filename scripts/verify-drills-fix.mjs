// Верификация «проблемных» дрилов после правок полигона
import fs from 'fs'

const drills = fs.readFileSync('src/curriculum/drills.ts', 'utf-8')
const getDrill = (stepId) => {
  const i = drills.indexOf(`id: '${stepId}'`)
  const sIdx = drills.indexOf('solution: `', i)
  const solEnd = drills.indexOf('`,', sIdx)
  return drills.slice(sIdx + 'solution: `'.length, solEnd)
}

async function run(stepId, code, mode) {
  return (await fetch('http://127.0.0.1:3901/api/run-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stepId, code, mode }),
  })).json()
}

let failed = 0
const check = (name, cond, extra) => {
  if (!cond) failed++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`)
  if (extra) console.log('   ' + String(extra).replace(/\n/g, ' | ').slice(0, 220))
}

for (const stepId of ['m2l1d1', 'm2l4d1', 'm2l5d1', 'm3l1d1']) {
  const code = getDrill(stepId)
  const r = await run(stepId, code, 'pw')
  const caught = (r.output.match(/баг пойман/g) || []).length
  check(stepId + ' ok + все баги пойманы', r.ok === true && caught >= 2,
    (r.output || '').split('\n').filter(l => l.includes('баг')).join(' | ').slice(0, 220))
}
// m2l4s3 родитель после смены полигона (toBeHidden)
{
  const t = fs.readFileSync('src/curriculum/m2.ts', 'utf-8')
  const i = t.indexOf("id: 'm2l4s3'")
  const sIdx = t.indexOf('solution: `', i)
  const solEnd = t.indexOf('`,', sIdx)
  const code = t.slice(sIdx + 'solution: `'.length, solEnd)
  const r = await run('m2l4s3', code, 'pw')
  check('m2l4s3 родитель ok (toBeHidden)', r.ok === true, (r.output || '').split('\n').filter(l => l.includes('❌') || l.includes('✅')).join(' | ').slice(0, 200))
}

console.log(failed === 0 ? '\nRE-VERIFIED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed ? 1 : 0)

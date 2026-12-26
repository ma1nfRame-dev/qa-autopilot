// Финальная проверка фиксов: m4l4s3 (Buffer.from) и m5l2s1 (expect(this.page...))
const BASE = 'http://127.0.0.1:3901'

const fs = await import('fs')
const extract = (file, stepId) => {
  const t = fs.readFileSync(file, 'utf-8')
  const i = t.indexOf(`id: '${stepId}'`)
  const sIdx = t.indexOf('solution: `', i)
  const solEnd = t.indexOf('`,', sIdx)
  return t.slice(sIdx + 'solution: `'.length, solEnd)
}

async function run(stepId, code) {
  return (await fetch(BASE + '/api/run-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stepId, code, mode: 'pw' }),
  })).json()
}

let failed = 0
const check = (name, cond, extra) => {
  if (!cond) failed++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`)
  if (extra) console.log('   ' + String(extra).replace(/\n/g, ' | ').slice(0, 240))
}

{
  const sol = extract('src/curriculum/m4.ts', 'm4l4s3')
  const r = await run('m4l4s3', sol)
  const caught = (r.output.match(/баг пойман/g) || []).length
  check('m4l4s3 (Buffer.from) принят + оба бага', r.ok === true && caught === 2, (r.output || '').split('\n').filter(l => l.includes('баг')).join(' | ').slice(0, 200))
}
{
  const sol = extract('src/curriculum/m5.ts', 'm5l2s1')
  const r = await run('m5l2s1', sol)
  const caught = (r.output.match(/баг пойман/g) || []).length
  check('m5l2s1 (expect(this.page...)) принят + оба бага', r.ok === true && caught === 2, (r.output || '').split('\n').filter(l => l.includes('баг')).join(' | ').slice(0, 200))
}

console.log(failed === 0 ? '\nFIXES VERIFIED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed ? 1 : 0)

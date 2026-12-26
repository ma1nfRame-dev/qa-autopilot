// Верификация дрилов: ok = принято + стабильно 3/3; мутации — только где заведены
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

const cases = [
  ['m1l1d1', 'ts'], ['m1l2d1', 'ts'], ['m1l3d1', 'ts'], ['m1l4d1', 'ts'], ['m1l6d1', 'ts'],
  ['m2l1d1', 'pw'], ['m2l2d1', 'pw'], ['m2l3d1', 'pw'], ['m2l4d1', 'pw'], ['m2l5d1', 'pw'],
  ['m3l1d1', 'pw'], ['m3l2d1', 'pw'], ['m8l1d1', 'pw'],
]
// у этих дрилов заведены мутации — дополнительно требуем их ловить
const WITH_MUTATIONS = new Set(['m2l1d1', 'm2l4d1', 'm8l1d1'])

for (const [stepId, mode] of cases) {
  const code = getDrill(stepId)
  const r = await run(stepId, code, mode)
  const caught = (r.output.match(/баг пойман/g) || []).length
  const stability = /3\/3 прогонов/.test(r.output || '')
  const ok = r.ok === true && (mode === 'ts' || stability) && (WITH_MUTATIONS.has(stepId) ? caught >= 2 : true)
  check(stepId + ' [' + mode + ']', ok,
    'ok=' + r.ok + ', багов: ' + caught + (r.output && !r.ok ? ' | ' + r.output.split('\n')[0] : ''))
}

console.log(failed === 0 ? '\nALL DRILLS VERIFIED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed ? 1 : 0)

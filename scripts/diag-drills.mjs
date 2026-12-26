import fs from 'fs'

const drills = fs.readFileSync('src/curriculum/drills.ts', 'utf-8')
const getDrill = (stepId) => {
  const i = drills.indexOf(`id: '${stepId}'`)
  const sIdx = drills.indexOf('solution: `', i)
  const solEnd = drills.indexOf('`,', sIdx)
  return drills.slice(sIdx + 'solution: `'.length, solEnd)
}

for (const [stepId, mode] of [['m1l2d1', 'ts'], ['m1l3d1', 'ts'], ['m1l1d1', 'ts'], ['m2l1d1', 'pw'], ['m2l2d1', 'pw']]) {
  const code = getDrill(stepId)
  const r = await (await fetch('http://127.0.0.1:3901/api/run-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stepId, code, mode }),
  })).json()
  console.log('====', stepId, 'ok:', r.ok)
  console.log(r.output)
  console.log()
}

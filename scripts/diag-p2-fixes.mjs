import fs from 'fs'

async function run(stepId, file) {
  const t = fs.readFileSync('src/curriculum/' + file, 'utf-8')
  const i = t.indexOf("id: '" + stepId + "'")
  const sIdx = t.indexOf('solution: `', i)
  const solEnd = t.indexOf('`,', sIdx)
  const code = t.slice(sIdx + 'solution: `'.length, solEnd)
  const r = await (await fetch('http://127.0.0.1:3901/api/run-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stepId, code, mode: 'pw' }),
  })).json()
  console.log('===', stepId, 'ok:', r.ok, 'passed:', r.passed, 'failed:', r.failed)
  console.log(r.output)
  console.log()
}

await run('m4l4s3', 'm4.ts')
await run('m5l2s1', 'm5.ts')

// Проверка пункта 5: успех → следующий интервал (1→3→7), ошибка → заново, удаление после 3-го успеха
const BASE = 'http://127.0.0.1:3901'

const post = (path, body) => fetch(BASE + path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
}).then(r => r.json())

const mistake = () => post('/api/progress/mistake', { stepId: 'p5-verify', kind: 'quiz' }).then(r => r.progress.mistakes['p5-verify'])
const success = () => post('/api/progress/repeat-success', { stepId: 'p5-verify' }).then(r => r.progress.mistakes['p5-verify'])

let failed = 0
const check = (name, cond) => { if (!cond) failed++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`) }

let rec = await mistake()
check('ошибка → stage 0 (интервал 1 день)', rec && rec.stage === 0)

rec = await success()
check('успех 1 → stage 1 (интервал 3 дня)', rec && rec.stage === 1)
rec = await success()
check('успех 2 → stage 2 (интервал 7 дней)', rec && rec.stage === 2)
rec = await success()
check('успех 3 → запись удалена', rec === undefined)

rec = await mistake()
check('новая ошибка → заново stage 0', rec && rec.stage === 0)
rec = await mistake()
check('повторная ошибка → stage остаётся 0', rec && rec.stage === 0)
await post('/api/progress/mistake-clear', { stepId: 'p5-verify' })

console.log(failed === 0 ? '\nPOINT 5 VERIFIED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed ? 1 : 0)

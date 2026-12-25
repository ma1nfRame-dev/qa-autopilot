// Проверка пункта 6: XP честно вычитается при unstep, накрутить нельзя
const BASE = 'http://127.0.0.1:3901'
const xp = async () => (await (await fetch(BASE + '/api/progress')).json()).xp
const step = (xp) => fetch(BASE + '/api/progress/step', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stepId: 'p6-verify', kind: 'theory', xp }) }).then(r => r.json())
const unstep = () => fetch(BASE + '/api/progress/unstep', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stepId: 'p6-verify' }) }).then(r => r.json())

let failed = 0
const check = (name, cond) => { if (!cond) failed++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`) }

const x0 = await xp()
await step(40)
const x1 = await xp()
check(`step +40 (${x0} → ${x1})`, x1 === x0 + 40)

await unstep()
const x2 = await xp()
check(`unstep вычел 40 (${x1} → ${x2})`, x2 === x0)

await step(40)
const x3 = await xp()
check('повторное завершение снова +40', x3 === x0 + 40)

await step(40) // накрутка: тот же шаг второй раз
const x4 = await xp()
check('двойной step не накручивает XP', x4 === x0 + 40)

await unstep()
const x5 = await xp()
check('финальный unstep вернул всё', x5 === x0)

console.log(failed === 0 ? '\nPOINT 6 VERIFIED ✅' : `\n${failed} FAILED ❌`)
process.exit(failed ? 1 : 0)

const t = require('fs').readFileSync('server/checks.ts', 'utf-8')
for (const id of ['m1l1d1', 'm1l2d1', 'm1l3d1', 'm1l4d1', 'm1l6d1']) {
  console.log(id, t.includes("'" + id + "'") ? 'зарегистрирован' : 'НЕТ в checks.ts')
}

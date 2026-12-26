// Подключение дрилл-уроков (учёт CRLF/LF)
const fs = require('fs')
const files = {
  'm1.ts': 'm1',
  'm2.ts': 'm2',
  'm3.ts': 'm3',
}
for (const [file, mid] of Object.entries(files)) {
  const p = 'src/curriculum/' + file
  let t = fs.readFileSync(p, 'utf-8')
  if (t.includes('drillsFor')) { console.log(file, '— уже подключён'); continue }
  t = t.replace("import { Module } from './types'", "import { Module } from './types'\nimport { drillsFor } from './drills'")
  const closeIdx = t.lastIndexOf('  ],')
  if (closeIdx === -1) { console.log(file, '— якорь не найден'); continue }
  const eol = t.includes('\r\n') ? '\r\n' : '\n'
  const insert = '    drillsFor(\'' + mid + '\')!,' + eol
  t = t.slice(0, closeIdx) + insert + t.slice(closeIdx)
  fs.writeFileSync(p, t, 'utf-8')
  console.log(file, '— подключён')
}

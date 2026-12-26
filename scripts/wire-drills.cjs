// Подключение дрилл-уроков к модулям m1/m2/m3/m8
const fs = require('fs')
const files = {
  'm1.ts': 'm1',
  'm2.ts': 'm2',
  'm3.ts': 'm3',
  'm8.ts': 'm8',
}
for (const [file, mid] of Object.entries(files)) {
  const p = 'src/curriculum/' + file
  let t = fs.readFileSync(p, 'utf-8')
  if (t.includes('DRILL_LESSONS') || t.includes('drillsFor')) {
    console.log(file, '— уже подключён')
    continue
  }
  t = t.replace("import { Module } from './types'", "import { Module } from './types'\nimport { drillsFor } from './drills'")
  const anchor = '    },\n  ],'
  const lessonsClose = t.lastIndexOf(anchor)
  if (lessonsClose === -1) { console.log(file, '— закрытие lessons не найдено'); continue }
  const insertAt = lessonsClose + '    },\n'.length
  const insert = '    drillsFor(\'' + mid + '\')!,\n'
  t = t.slice(0, insertAt) + insert + t.slice(insertAt)
  fs.writeFileSync(p, t, 'utf-8')
  console.log(file, '— дрилл-урок подключён')
}

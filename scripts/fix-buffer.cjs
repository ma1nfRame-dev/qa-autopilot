// Финальные правки m4l4s3: Buffer.from в solution/hints
const fs = require('fs')
const FILE = 'src/curriculum/m4.ts'
let t = fs.readFileSync(FILE, 'utf-8')

const i = t.indexOf("id: 'm4l4s3'")
const solIdx = t.indexOf('solution: `', i)
const solEnd = t.indexOf('`,', solIdx)
let sol = t.slice(solIdx + 'solution: `'.length, solEnd)
sol = sol.replace("buffer: 'hello from autotest',", "buffer: Buffer.from('hello from autotest'),")
t = t.slice(0, solIdx) + 'solution: `' + sol + '`,' + t.slice(solEnd + 2)

// hints
t = t.replace(
  "setInputFiles принимает виртуальный файл: { name: \"upload-me.txt\", mimeType: \"text/plain\", buffer: \"hello from autotest\" }",
  'setInputFiles принимает виртуальный файл: { name: "upload-me.txt", mimeType: "text/plain", buffer: Buffer.from("hello from autotest") }'
)

fs.writeFileSync(FILE, t, 'utf-8')
console.log('Buffer.from применён в m4l4s3 (solution + hints)')

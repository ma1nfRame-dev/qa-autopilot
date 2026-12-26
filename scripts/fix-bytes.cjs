// 17 → 19 байт в m4l4s3 (длина 'hello from autotest' = 19)
const fs = require('fs')
const FILE = 'src/curriculum/m4.ts'
let t = fs.readFileSync(FILE, 'utf-8')
const i = t.indexOf("id: 'm4l4s3'")
const end = t.indexOf('m4l5', i)
let block = t.slice(i, end)
const before = (block.match(/17 байт/g) || []).length
block = block.split('17 байт').join('19 байт')
t = t.slice(0, i) + block + t.slice(end)
fs.writeFileSync(FILE, t, 'utf-8')
console.log('замен "17 байт" → "19 байт":', before)

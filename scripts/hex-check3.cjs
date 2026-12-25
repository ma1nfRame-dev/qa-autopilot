// сырой dump строки m7l2 из mutations.ts
const fs = require('fs')
const mut = fs.readFileSync('server/mutations.ts', 'utf-8')
const line = mut.split('\n').find(l => l.includes('m7l2') && l.includes('цена'))
const line2 = mut.split('\n').find(l => l.includes("toLocaleString"))
console.log('line:', line ? JSON.stringify(line) : 'not found')
console.log('line2:', line2 ? JSON.stringify(line2) : 'not found')
if (line2) dump(line2)
function dump(s) {
  console.log(JSON.stringify([...s].map(c => (c.codePointAt(0) > 127 ? 'U+' + c.codePointAt(0).toString(16) : c)).join('')))
}

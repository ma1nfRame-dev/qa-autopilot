// Диагностика байтов строки цены в shop.html
const fs = require('fs')
const src = fs.readFileSync('playground/shop.html', 'utf-8')
const line = src.split('\n').find(l => l.includes('toLocaleString'))
console.log('line:', JSON.stringify(line))
const idx = line.indexOf('toLocaleString')
const slice = line.slice(idx, idx + 45)
console.log('chars:', [...slice].map(c => (c.codePointAt(0) > 127 ? 'U+' + c.codePointAt(0).toString(16) : c)).join(''))
const find = "toLocaleString('ru') + ' ₽</td>'"
console.log('find match:', src.includes(find))
const patched = src.replace(find, "toLocaleString('ru') + '₽</td>'")
console.log('patched differs:', patched !== src)
console.log('patched line:', JSON.stringify(patched.split('\n').find(l => l.includes('toLocaleString'))))

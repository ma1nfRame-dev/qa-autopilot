// Сравнение байтов: find из mutations.ts vs реальный текст shop.html
const fs = require('fs')
const mut = fs.readFileSync('server/mutations.ts', 'utf-8')
const src = fs.readFileSync('playground/shop.html', 'utf-8')

const dump = (label, s) => console.log(label, JSON.stringify([...s].map(c => (c.codePointAt(0) > 127 ? 'U+' + c.codePointAt(0).toString(16) : c)).join('')))

// вытащить все find-строки с '₽' из mutations.ts
const re = /find:\s*"([^"]*₽[^"]*)"/g
let m
while ((m = re.exec(mut)) !== null) {
  dump('MUT find:', m[1])
  dump('   in shop.html?', src.includes(m[1]))
}
dump('SHOP real :', "toLocaleString('ru') + ' ₽</td>'")

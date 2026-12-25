// Прямая проверка: что в MUTATIONS на самом деле и матчится ли в shop.html
const fs = require('fs')
const mut = fs.readFileSync('server/mutations.ts', 'utf-8')
const src = fs.readFileSync('playground/shop.html', 'utf-8')

// сколько записей с 'цена без пробела'
const all = mut.split('\n').filter(l => l.includes('цена без пробела'))
console.log('строк с "цена без пробела":', all.length)
all.forEach((l, i) => console.log(`  [${i}]`, JSON.stringify(l.trim())))

// точная find-строка первой записи
const m = all[0].match(/\"(toLocaleString[^\"]*)\"/)
if (m) {
  const find = m[1]
  console.log('\nfind:', JSON.stringify(find))
  console.log('find === shop substring:', src.includes(find))
  const realIdx = src.indexOf("toLocaleString('ru')")
  console.log('\nshop real  :', JSON.stringify(src.slice(realIdx, realIdx + 40)))
  console.log('find sliced:', JSON.stringify(find.slice(0, 40)))
  // побайтово сравним участки ' ₽'
  const a = find.slice(find.indexOf("' ₽"), find.indexOf("' ₽") + 4)
  const b = src.slice(src.indexOf("' ₽"), src.indexOf("' ₽") + 4)
  console.log('\ntail find:', JSON.stringify([...a].map(c => (c.codePointAt(0) > 127 ? 'U+' + c.codePointAt(0).toString(16) : c)).join('')))
  console.log('tail shop:', JSON.stringify([...b].map(c => (c.codePointAt(0) > 127 ? 'U+' + c.codePointAt(0).toString(16) : c)).join('')))
}

// Побайтовое сравнение: где именно расходятся find и shop.html
const fs = require('fs')
const mut = fs.readFileSync('server/mutations.ts', 'utf-8')
const src = fs.readFileSync('playground/shop.html', 'utf-8')

const find = mut.split('\n').filter(l => l.includes('цена без пробела'))[0].match(/\"(toLocaleString[^\"]*)\"/)[1]
const idx = src.indexOf("toLocaleString('ru')")
const real = src.slice(idx, idx + find.length + 10)

console.log('find  :', JSON.stringify(find))
console.log('real  :', JSON.stringify(real.slice(0, find.length)))
console.log('real+ :', JSON.stringify(real))

const fa = [...find], ra = [...real]
for (let i = 0; i < Math.max(fa.length, ra.length); i++) {
  const fc = fa[i], rc = ra[i]
  if (fc !== rc) {
    console.log(`\nпервое расхождение на позиции ${i}:`)
    console.log('  find:', fc ? `U+${fc.codePointAt(0).toString(16)} (${JSON.stringify(fc)})` : 'конец')
    console.log('  real:', rc ? `U+${rc.codePointAt(0).toString(16)} (${JSON.stringify(rc)})` : 'конец')
    console.log('  контекст find:', JSON.stringify(fa.slice(Math.max(0, i - 8), i + 8).join('')))
    console.log('  контекст real:', JSON.stringify(ra.slice(Math.max(0, i - 8), i + 8).join('')))
    break
  }
}

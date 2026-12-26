// Точечные правки: form-result скрытый изначально; проверки toBeHidden; мутация m2l1d1
const fs = require('fs')

// 1. form.html
let f = fs.readFileSync('playground/form.html', 'utf-8')
f = f.replace('<div id="form-result" class="msg ok"></div>', '<div id="form-result" class="msg"></div>')
fs.writeFileSync('playground/form.html', f, 'utf-8')
console.log('form.html: form-result изначально class="msg"')

// 2. m2.ts: m2l4s3 success toHaveCount(0) -> toBeHidden()
let m2 = fs.readFileSync('src/curriculum/m2.ts', 'utf-8')
const m2old = "await expect(page.getByText('Успешный вход!')).toHaveCount(0)"
if (m2.includes(m2old)) {
  m2 = m2.split(m2old).join("await expect(page.getByText('Успешный вход!')).toBeHidden()")
  fs.writeFileSync('src/curriculum/m2.ts', m2, 'utf-8')
  console.log('m2l4s3: toBeHidden применён')
} else console.log('m2l4s3: старая проверка не найдена (уже ок?)')

// 3. drills.ts: m2l4d1 toHaveCount(0) -> toBeHidden()
let d = fs.readFileSync('src/curriculum/drills.ts', 'utf-8')
const dOld = "await expect(page.locator('#form-result')).toHaveCount(0)"
if (d.includes(dOld)) {
  d = d.split(dOld).join("await expect(page.locator('#form-result')).toBeHidden()")
  fs.writeFileSync('src/curriculum/drills.ts', d, 'utf-8')
  console.log('m2l4d1: toBeHidden применён')
} else console.log('m2l4d1: toHaveCount(0) не найден')

// 4. mutations.ts: m2l1d1 баг1 → перенос id счётчика
let m = fs.readFileSync('server/mutations.ts', 'utf-8')
const oldFind = "M('m2l1d1', 'todo.html', 'счётчик всегда показывает 0', \"document.getElementById('counter').textContent = tasks.filter(t => !t.done).length;\", \"document.getElementById('counter').textContent = '0';\"),"
const newFind = "M('m2l1d1', 'todo.html', 'счётчик переехал на другой id', '<b id=\"counter\">', '<b id=\"counter-old\">'),"
if (m.includes(oldFind)) {
  m = m.split(oldFind).join(newFind)
  fs.writeFileSync('server/mutations.ts', m, 'utf-8')
  console.log('m2l1d1: мутация заменена на перенос id')
} else console.log('m2l1d1: старая find-строка не найдена')

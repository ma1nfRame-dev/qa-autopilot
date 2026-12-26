// Фикс двойного бэкслеша в regex решения m4l4s3
const fs = require('fs')
const FILE = 'src/curriculum/m4.ts'
let t = fs.readFileSync(FILE, 'utf-8')
const before = (t.match(/report\\\\\.txt/g) || []).length
t = t.split('report\\\\.txt').join('report\\.txt')
fs.writeFileSync(FILE, t, 'utf-8')
console.log('исправлено двойных бэкслешей:', before)
console.log('проверка:', (t.match(/report\\\.txt/g) || []).length, 'вхождений report\\.txt')

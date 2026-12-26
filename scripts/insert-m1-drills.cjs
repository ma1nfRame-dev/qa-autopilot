// Вставка дриллов в конец уроков m1 (v2, чистый контент)
const fs = require('fs')
const path = require('path')
const FILE = path.join(__dirname, '..', 'src', 'curriculum', 'm1.ts')

const DRILLS = {
  m1l2d1: {
    after: "id: 'm1l2s3'",
    code: `
        {
          kind: 'code',
          id: 'm1l2d1',
          title: '🔁 Дрилл: функции-помощники',
          mode: 'ts',
          page: 'ts',
          brief: 'Однотипное повторение. Создай и export: 1) greet(name, greeting = "Привет") — возвращает строку "greeting, name!" (например "Привет, Anna!"); 2) clamp(n, min, max) — число n, зажатое в диапазон от min до max.',
          starter: ` + '`' + `export const greet = (name: string, greeting = 'Привет'): string => {
  return ''
}

export const clamp = (n: number, min: number, max: number): number => {
  return 0
}
` + '`' + `,
          solution: ` + '`' + `export const greet = (name: string, greeting = 'Привет'): string =>
  \`\${greeting}, \${name}!\`

export const clamp = (n: number, min: number, max: number): number => {
  if (n < min) return min
  if (n > max) return max
  return n
}` + '`' + `,
          hints: [
            'greet: шаблонная строка с двумя подстановками через ${...}',
            'clamp: три проверки — меньше min, больше max, иначе вернуть n',
          ],
        },
`,
  },
  m1l3d1: {
    after: "id: 'm1l3s4'",
    code: `
        {
          kind: 'code',
          id: 'm1l3d1',
          title: '🔁 Дрилл: данные сотрудников',
          mode: 'ts',
          page: 'ts',
          brief: 'Однотипное повторение. Дан массив people (в проверках сервера). Реализуй: 1) countActive(list) — сколько активных; 2) richest(list) — сотрудник с максимальной зарплатой (объект или undefined); 3) qaNames(list) — имена сотрудников dept === "QA".',
          starter: ` + '`' + `interface Person {
  id: number
  name: string
  dept: string
  salary: number
  active: boolean
}

export const countActive = (list: Person[]): number => {
  return 0
}

export const richest = (list: Person[]): Person | undefined => {
  return undefined
}

export const qaNames = (list: Person[]): string[] => {
  return []
}
` + '`' + `,
          solution: ` + '`' + `interface Person {
  id: number
  name: string
  dept: string
  salary: number
  active: boolean
}

export const countActive = (list: Person[]): number =>
  list.filter(p => p.active).length

export const richest = (list: Person[]): Person | undefined =>
  list.reduce((best, p) => (!best || p.salary > best.salary ? p : best), undefined)

export const qaNames = (list: Person[]): string[] =>
  list.filter(p => p.dept === 'QA').map(p => p.name)` + '`' + `,
          hints: [
            'countActive: filter(p => p.active).length',
            'richest: reduce — держи лучшего на каждом шаге',
            'qaNames: filter(dept === QA).map(name)',
          ],
        },
`,
  },
  m1l4d1: {
    after: "id: 'm1l4s3'",
    code: `
        {
          kind: 'code',
          id: 'm1l4d1',
          title: '🔁 Дрилл: последовательное выполнение',
          mode: 'ts',
          page: 'ts',
          brief: 'Однотипное повторение. Реализуй runSequentially(ops) — выполняет операции строго по порядку и собирает результаты в массив строк.',
          starter: ` + '`' + `export const runSequentially = (
  ops: Array<() => Promise<string>>
): Promise<string[]> => {
  return Promise.resolve([])
}
` + '`' + `,
          solution: ` + '`' + `export const runSequentially = async (
  ops: Array<() => Promise<string>>
): Promise<string[]> => {
  const results: string[] = []
  for (const op of ops) {
    results.push(await op())
  }
  return results
}` + '`' + `,
          hints: [
            'for-of по ops, await op() внутри цикла — порядок сохранится',
            'push результат в results',
          ],
        },
`,
  },
  m1l6d1: {
    after: "id: 'm1l6s3'",
    code: `
        {
          kind: 'code',
          id: 'm1l6d1',
          title: '🔁 Дрилл: compact и pluck',
          mode: 'ts',
          page: 'ts',
          brief: 'Однотипное повторение. Реализуй: 1) compact(arr) — убирает null/undefined из массива; 2) pluck(arr, key) — вынимает поле key из каждого объекта. Оба — дженерики.',
          starter: ` + '`' + `export const compact = <T>(arr: Array<T | null | undefined>): T[] => {
  return []
}

export const pluck = <T, K extends keyof T>(arr: T[], key: K): T[K][] => {
  return []
}
` + '`' + `,
          solution: ` + '`' + `export const compact = <T>(arr: Array<T | null | undefined>): T[] =>
  arr.filter((x): x is T => x !== null && x !== undefined)

export const pluck = <T, K extends keyof T>(arr: T[], key: K): T[K][] =>
  arr.map(item => item[key])` + '`' + `,
          hints: [
            'compact: filter с проверкой !== null && !== undefined (type guard x is T)',
            'pluck: arr.map(item => item[key])',
          ],
        },
`,
  },
}

let t = fs.readFileSync(FILE, 'utf-8')
let inserted = 0
for (const [qid, drill] of Object.entries(DRILLS)) {
  const anchorIdx = t.indexOf(`id: '${qid}'`)
  if (anchorIdx === -1) { console.log(qid, '— якорь не найден'); continue }
  const from = t.indexOf('\n    },', anchorIdx)
  if (from === -1) { console.log(qid, '— конец урока не найден'); continue }
  const insertPos = from + 1
  t = t.slice(0, insertPos) + drill + t.slice(insertPos)
  inserted++
}
fs.writeFileSync(FILE, t, 'utf-8')
console.log('дрилов вставлено:', inserted)

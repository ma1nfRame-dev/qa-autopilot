import { Lesson, Step } from './types'

// ═══ Дриллы: однотипные повторения задач уроков ═══
// У каждого дрилла те же навыки, что у родительской задачи, но другие данные/страница.
// Проверки: ts — server/checks.ts; pw — мутации родителя через MUTATION_ALIASES.

const D = {
  theoryGate: (what: string): Step => ({
    kind: 'theory',
    id: 'gate',
    title: what,
    html: '<p>Повторение того же навыка на других данных. Решай без подсказок.</p>',
  }),
}

// ─────────── Модуль 1: TS-дриллы ───────────

const m1Drills: Lesson = {
  id: 'm1-drills',
  title: '🔁 Дриллы: типы, функции, массивы',
  icon: '🔁',
  steps: [
    {
      kind: 'code',
      id: 'm1l1d1',
      title: '🔁 Дрилл: конфиг тренажёра',
      mode: 'ts',
      page: 'ts',
      brief: 'Однотипное повторение — закрепи типы на других данных. Создай и export: 1) appTitle — строка "QA Autopilot"; 2) retries — число 5; 3) debug — false. Выведи каждую через console.log().',
      starter: `// export const appTitle — строка 'QA Autopilot'
// export const retries — число 5
// export const debug — false
// Выведи каждую через console.log()
`,
      solution: `export const appTitle: string = 'QA Autopilot'
export const retries: number = 5
export const debug: boolean = false

console.log(appTitle)
console.log(retries)
console.log(debug)`,
      hints: [
        'Схема та же: export const имя: тип = значение',
        'false и true — без кавычек (boolean)',
        'Строка — в кавычках, число — без',
      ],
    },
    {
      kind: 'code',
      id: 'm1l2d1',
      title: '🔁 Дрилл: функции-помощники',
      mode: 'ts',
      page: 'ts',
      brief: 'Однотипное повторение. Создай и export: 1) greet(name, greeting = "Привет") — возвращает строку "greeting, name!" (например "Привет, Anna!"); 2) clamp(n, min, max) — число n, зажатое в диапазон от min до max.',
      starter: `export const greet = (name: string, greeting = 'Привет'): string => {
  return ''
}

export const clamp = (n: number, min: number, max: number): number => {
  return 0
}
`,
      solution: `export const greet = (name: string, greeting = 'Привет'): string =>
  greeting + ', ' + name + '!'

export const clamp = (n: number, min: number, max: number): number => {
  if (n < min) return min
  if (n > max) return max
  return n
}`,
      hints: [
        'greet: конкатенация greeting + ", " + name + "!"',
        'clamp: три проверки — меньше min, больше max, иначе вернуть n',
      ],
    },
    {
      kind: 'code',
      id: 'm1l3d1',
      title: '🔁 Дрилл: данные сотрудников',
      mode: 'ts',
      page: 'ts',
      brief: 'Однотипное повторение. Дан массив people в проверках сервера. Реализуй и export: 1) countActive(list) — сколько активных; 2) richest(list) — сотрудник с максимальной зарплатой (объект или undefined); 3) qaNames(list) — имена сотрудников dept === "QA".',
      starter: `interface Person {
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
`,
      solution: `interface Person {
  id: number
  name: string
  dept: string
  salary: number
  active: boolean
}

export const countActive = (list: Person[]): number =>
  list.filter(p => p.active).length

export const richest = (list: Person[]): Person | undefined =>
  list.reduce<Person | undefined>((best, p) => (best === undefined || p.salary > best.salary ? p : best), undefined)

export const qaNames = (list: Person[]): string[] =>
  list.filter(p => p.dept === 'QA').map(p => p.name)`,
      hints: [
        'countActive: filter(p => p.active).length',
        'richest: reduce — держи лучшего на каждом шаге',
        'qaNames: filter(dept === QA).map(name)',
      ],
    },
    {
      kind: 'code',
      id: 'm1l4d1',
      title: '🔁 Дрилл: последовательное выполнение',
      mode: 'ts',
      page: 'ts',
      brief: 'Однотипное повторение. Реализуй и export runSequentially(ops) — выполняет операции строго по порядку и собирает результаты в массив строк.',
      starter: `export const runSequentially = (
  ops: Array<() => Promise<string>>
): Promise<string[]> => {
  return Promise.resolve([])
}
`,
      solution: `export const runSequentially = async (
  ops: Array<() => Promise<string>>
): Promise<string[]> => {
  const results: string[] = []
  for (const op of ops) {
    results.push(await op())
  }
  return results
}`,
      hints: [
        'for-of по ops, await op() внутри цикла — порядок сохранится',
        'push результат в results',
      ],
    },
    {
      kind: 'code',
      id: 'm1l6d1',
      title: '🔁 Дрилл: compact и pluck',
      mode: 'ts',
      page: 'ts',
      brief: 'Однотипное повторение. Реализуй и export: 1) compact(arr) — убирает null/undefined из массива; 2) pluck(arr, key) — вынимает поле key из каждого объекта. Оба — дженерики.',
      starter: `export const compact = <T>(arr: Array<T | null | undefined>): T[] => {
  return []
}

export const pluck = <T, K extends keyof T>(arr: T[], key: K): T[K][] => {
  return []
}
`,
      solution: `export const compact = <T>(arr: Array<T | null | undefined>): T[] =>
  arr.filter((x): x is T => x !== null && x !== undefined)

export const pluck = <T, K extends keyof T>(arr: T[], key: K): T[K][] =>
  arr.map(item => item[key])`,
      hints: [
        'compact: filter с проверкой !== null && !== undefined',
        'pluck: arr.map(item => item[key])',
      ],
    },
  ],
}

// ─────────── Модуль 2: Playwright-дриллы ───────────

const m2Drills: Lesson = {
  id: 'm2-drills',
  title: '🔁 Дриллы: тесты на полигоне',
  icon: '🔁',
  steps: [
    {
      kind: 'code',
      id: 'm2l1d1',
      title: '🔁 Дрилл: вход в Todo-приложение',
      mode: 'pw',
      page: '/todo.html',
      brief: 'Однотипное повторение. Открой /todo.html и проверь: 1) заголовок страницы — "QA Playground — Todo"; 2) кнопка Add видима; 3) счётчик #counter показывает "0".',
      starter: `import { test, expect } from '@playwright/test'

test('todo page loads', async ({ page }) => {
  await page.goto('/todo.html')
  // 1. title, 2. кнопка Add видима, 3. #counter === '0'
})
`,
      solution: `import { test, expect } from '@playwright/test'

test('todo page loads', async ({ page }) => {
  await page.goto('/todo.html')
  await expect(page).toHaveTitle('QA Playground — Todo')
  await expect(page.getByRole('button', { name: 'Add' })).toBeVisible()
  await expect(page.locator('#counter')).toHaveText('0')
})
`,
      hints: [
        'Заголовок: await expect(page).toHaveTitle("QA Playground — Todo")',
        'Счётчик: page.locator("#counter") → toHaveText("0")',
      ],
    },
    {
      kind: 'code',
      id: 'm2l2d1',
      title: '🔁 Дрилл: локаторы Todo',
      mode: 'pw',
      page: '/todo.html',
      brief: 'Однотипное повторение. Проверь, что ключевые элементы Todo-приложения находятся ровно один раз: поле ввода (getByPlaceholder "Новая задача..."), кнопка Add, счётчик #counter.',
      starter: `import { test, expect } from '@playwright/test'

test('todo locators are unique', async ({ page }) => {
  await page.goto('/todo.html')
  // toHaveCount(1) для каждого из трёх элементов
})
`,
      solution: `import { test, expect } from '@playwright/test'

test('todo locators are unique', async ({ page }) => {
  await page.goto('/todo.html')
  await expect(page.getByPlaceholder('Новая задача...')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Add' })).toHaveCount(1)
  await expect(page.locator('#counter')).toHaveCount(1)
})
`,
      hints: [
        'Формула: await expect(locator).toHaveCount(1)',
        'Поле: getByPlaceholder("Новая задача...")',
      ],
    },
    {
      kind: 'code',
      id: 'm2l3d1',
      title: '🔁 Дрилл: добавить две задачи',
      mode: 'pw',
      page: '/todo.html',
      brief: 'Однотипное повторение. Добавь две задачи: "Buy milk" и "Learn Playwright". Проверь: в списке две строки, счётчик показывает "2", обе задачи видны.',
      starter: `import { test, expect } from '@playwright/test'

test('add two tasks', async ({ page }) => {
  await page.goto('/todo.html')
  // fill → Add → fill → Add → проверки
})
`,
      solution: `import { test, expect } from '@playwright/test'

test('add two tasks', async ({ page }) => {
  await page.goto('/todo.html')
  const input = page.getByPlaceholder('Новая задача...')
  const add = page.getByRole('button', { name: 'Add' })

  await input.fill('Buy milk')
  await add.click()
  await input.fill('Learn Playwright')
  await add.click()

  await expect(page.locator('#task-list li')).toHaveCount(2)
  await expect(page.locator('#counter')).toHaveText('2')
  await expect(page.getByText('Buy milk')).toBeVisible()
  await expect(page.getByText('Learn Playwright')).toBeVisible()
})
`,
      hints: [
        'Ввод: page.getByPlaceholder("Новая задача...")',
        'Счётчик: page.locator("#counter") → toHaveText("2")',
      ],
    },
    {
      kind: 'code',
      id: 'm2l4d1',
      title: '🔁 Дрилл: негативная отправка формы',
      mode: 'pw',
      page: '/form.html',
      brief: 'Однотипное повторение. Открой /form.html, заполни имя и email (страну НЕ выбирай) и отправь. Проверь: сообщение об ошибке "Заполни имя, email и выбери страну" видимо, а сообщение об успехе отсутствует (toHaveCount(0)).',
      starter: `import { test, expect } from '@playwright/test'

test('form requires country', async ({ page }) => {
  await page.goto('/form.html')
  // fill имя и email, отправить без страны → ошибка видна, успеха нет
})
`,
      solution: `import { test, expect } from '@playwright/test'

test('form requires country', async ({ page }) => {
  await page.goto('/form.html')
  await page.getByLabel('Полное имя').fill('Ivan Testov')
  await page.getByLabel('Email').fill('ivan@test.ru')
  await page.getByRole('button', { name: 'Отправить' }).click()

  await expect(page.locator('#form-error')).toBeVisible()
  await expect(page.locator('#form-result')).toBeHidden()
})
`,
      hints: [
        'Имя: getByLabel("Полное имя"), email: getByLabel("Email")',
        'Ошибка: #form-error видима; успех: #form-result toHaveCount(0)',
      ],
    },
    {
      kind: 'code',
      id: 'm2l5d1',
      title: '🔁 Дрилл: модалка и toast',
      mode: 'pw',
      page: '/dynamic.html',
      brief: 'Однотипное повторение. На /dynamic.html: 1) открой модалку, проверь видимость текста "Подтверждение", нажми "Продолжить", проверь сообщение "Подтверждено!"; 2) покажи toast и проверь видимость "Сохранено!".',
      starter: `import { test, expect } from '@playwright/test'

test('modal and toast', async ({ page }) => {
  await page.goto('/dynamic.html')
  // модалка: открыть → текст виден → Продолжить → 'Подтверждено!'
  // toast: 'Сохранено!' виден
})
`,
      solution: `import { test, expect } from '@playwright/test'

test('modal and toast', async ({ page }) => {
  await page.goto('/dynamic.html')

  await page.getByRole('button', { name: 'Открыть модалку' }).click()
  await expect(page.getByText('Подтверждение')).toBeVisible()
  await page.getByRole('button', { name: 'Продолжить' }).click()
  await expect(page.getByText('Подтверждено!')).toBeVisible()

  await page.getByRole('button', { name: 'Показать toast' }).click()
  await expect(page.getByText('Сохранено!')).toBeVisible()
})
`,
      hints: [
        'Модалка: открыть → getByText("Подтверждение") виден → "Продолжить"',
        'Toast: getByText("Сохранено!") — проверяй сразу после клика',
      ],
    },
  ],
}

// ─────────── Модуль 3: дриллы локаторов ───────────

const m3Drills: Lesson = {
  id: 'm3-drills',
  title: '🔁 Дриллы: строка магазина и поиск',
  icon: '🔁',
  steps: [
    {
      kind: 'code',
      id: 'm3l1d1',
      title: '🔁 Дрилл: TS Sticker Pack в корзину',
      mode: 'pw',
      page: '/shop.html',
      brief: 'Однотипное повторение. Добавь в корзину товар "TS Sticker Pack": счётчик корзины "1", цена в строке — "350 ₽", остаток — "11".',
      starter: `import { test, expect } from '@playwright/test'

test('add TS Sticker Pack', async ({ page }) => {
  await page.goto('/shop.html')
  // строка с товаром → клик "В корзину" → счётчик/цена/остаток
})
`,
      solution: `import { test, expect } from '@playwright/test'

test('add TS Sticker Pack', async ({ page }) => {
  await page.goto('/shop.html')
  const row = page.locator('tr', { hasText: 'TS Sticker Pack' })
  await row.getByRole('button', { name: 'В корзину' }).click()

  await expect(page.locator('#cart-count')).toHaveText('1')
  await expect(row).toContainText('350 ₽')
  await expect(row.locator('.stock')).toHaveText('11')
})
`,
      hints: [
        'Строка: page.locator("tr", { hasText: "TS Sticker Pack" })',
        'Цена в строке: toContainText("350 ₽")',
      ],
    },
    {
      kind: 'code',
      id: 'm3l2d1',
      title: '🔁 Дрилл: три задачи и порядок',
      mode: 'pw',
      page: '/todo.html',
      brief: 'Однотипное повторение. Добавь задачи "A", "B", "C" по порядку и проверь: счётчик "3", полный порядок строк toHaveText(["A","B","C"]), после удаления первой — счётчик "2".',
      starter: `import { test, expect } from '@playwright/test'

test('three tasks in order', async ({ page }) => {
  await page.goto('/todo.html')
  // добавить A, B, C → проверки → удалить первую → счётчик 2
})
`,
      solution: `import { test, expect } from '@playwright/test'

test('three tasks in order', async ({ page }) => {
  await page.goto('/todo.html')
  const input = page.getByPlaceholder('Новая задача...')
  const add = page.getByRole('button', { name: 'Add' })
  for (const text of ['A', 'B', 'C']) {
    await input.fill(text)
    await add.click()
  }
  await expect(page.locator('#task-list li')).toHaveCount(3)
  await expect(page.locator('#counter')).toHaveText('3')

  await page.getByRole('button', { name: 'Delete' }).first().click()
  await expect(page.locator('#counter')).toHaveText('2')
})
`,
      hints: [
        'Полный порядок: toHaveText(["A", "B", "C"]) по #task-list li',
        'Удаление: getByRole("button", { name: "Delete" }).first()',
      ],
    },
  ],
}

// ─────────── Модуль 8: дрилл параметризации ───────────

const m8Drills: Lesson = {
  id: 'm8-drills',
  title: '🔁 Дрилл: матрица данных для формы',
  icon: '🔁',
  steps: [
    {
      kind: 'code',
      id: 'm8l1d1',
      title: '🔁 Дрилл: data-driven форма',
      mode: 'pw',
      page: '/form.html',
      brief: 'Однотипное повторение. Три набора данных для формы регистрации (имя, email, страна обязательны): 1) Ivan / ivan@test.ru / Россия → успех; 2) (пустое имя) / ivan@test.ru / Россия → ошибка; 3) Ivan / ivan@test.ru / (страна не выбрана) → ошибка. Один цикл, ожидаемый результат — часть данных.',
      starter: `import { test, expect } from '@playwright/test'

const cases = [
  // { name, email, country, shouldSucceed }
]

for (const c of cases) {
  test('form: ' + c.name + ' / ' + c.country, async ({ page }) => {
    await page.goto('/form.html')
    // заполни то, что есть в наборе → отправь → проверь результат
  })
}
`,
      solution: `import { test, expect } from '@playwright/test'

const cases = [
  { name: 'Ivan', email: 'ivan@test.ru', country: 'Россия', shouldSucceed: true },
  { name: '', email: 'ivan@test.ru', country: 'Россия', shouldSucceed: false },
  { name: 'Ivan', email: 'ivan@test.ru', country: '', shouldSucceed: false },
]

for (const c of cases) {
  test('form: ' + (c.name || '(no name)') + ' / ' + (c.country || '(no country)'), async ({ page }) => {
    await page.goto('/form.html')
    if (c.name) await page.getByLabel('Полное имя').fill(c.name)
    if (c.email) await page.getByLabel('Email').fill(c.email)
    if (c.country) await page.getByLabel('Страна').selectOption({ label: c.country })
    await page.getByRole('button', { name: 'Отправить' }).click()

    if (c.shouldSucceed) {
      await expect(page.locator('#form-result')).toBeVisible()
    } else {
      await expect(page.locator('#form-error')).toBeVisible()
    }
  })
}`,
      hints: [
        'Заполняй поля только если значение в наборе непустое (if c.name ...)',
        'Ожидание: if (c.shouldSucceed) успех, иначе ошибка',
        'Имя теста собери из данных — чтобы в отчёте было видно, какой набор упал',
      ],
    },
  ],
}

// ─────────── Реестр:moduleId → дрилл-урок ───────────

export const DRILL_LESSONS: Record<string, Lesson> = {
  m1: m1Drills,
  m2: m2Drills,
  m3: m3Drills,
  m8: m8Drills,
}

export function drillsFor(moduleId: string): Lesson | undefined {
  const lesson = DRILL_LESSONS[moduleId]
  return lesson
}

// заглушка, чтобы тип Step был использован (импорт для типизации констант выше)
export type DrillStep = Step

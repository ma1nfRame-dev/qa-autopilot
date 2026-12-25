import { Module } from './types'

// ═══════════════════════════════════════════════════════════════
//  МОДУЛЬ 1 — TypeScript для тех, кто знал C
// ═══════════════════════════════════════════════════════════════

export const m1: Module = {
  id: 'm1',
  title: 'TypeScript: фундамент',
  subtitle: 'От «знаю C» до уверенного чтения и написания TS-кода',
  icon: '🌲',
  rank: 'novice',
  lessons: [
    // ─────────────────────────── Урок 1
    {
      id: 'm1l1',
      title: 'Переменные и типы',
      icon: '📦',
      steps: [
        {
          kind: 'theory',
          id: 'm1l1s1',
          title: 'Переменные: как в C, но без боли',
          html: `
<p>Ты писал на C — значит, уже понимаешь типы, память и компиляцию. Хорошая новость: в TypeScript всё это стало <b>проще и дружелюбнее</b>.</p>

<h3>Объявление переменных</h3>
<pre><code class="language-ts">// В C:  int age = 25;
// В TS: тип выводится автоматически:
let age = 25            // TypeScript сам понял, что это number

// Аннотация типа — если хочешь быть явным:
let name: string = 'Anna'
let isActive: boolean = true

// const — как в C, значение нельзя переприсвоить:
const MAX_RETRIES = 3</code></pre>

<div class="callout">🔑 <b>Ключевое отличие от C:</b> типы в TS — это не про память, а про <b>подсказки компилятору</b>. TypeScript проверяет их <i>до</i> запуска кода (compile time), а в рантайме типов уже нет. В C ты ловил ошибки в Segfault — в TS компилятор просто не даст собрать проект.</div>

<h3>Примитивные типы</h3>
<pre><code class="language-ts">let num: number = 42        // и целые, и дробные — int и float merged
let str: string = 'hello'   // одинарные, двойные или backtick-кавычки
let flag: boolean = false
let nothing: null = null
let undef: undefined = undefined</code></pre>

<h3>Строковые шаблоны (template literals)</h3>
<pre><code class="language-ts">const user = 'Anna'
const retries = 3
console.log(\`User \${user} has \${retries} retries left\`)
// В C это был sprintf("%s has %d...") — здесь проще</code></pre>

<div class="callout warn">⚠️ В отличие от C, в JS/TS <b>нет ручного управления памятью</b> — ни malloc, ни free. Сборщик мусора делает это за тебя.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm1l1s2',
          question: 'Что выведет этот код?\n\nconst x = 5\nlet y = x\ny = 10\nconsole.log(x)',
          options: ['10', '5', 'Ошибка компиляции', 'undefined'],
          correct: 1,
          explain: 'const запрещает переприсваивание только самой константы (x = ...). Копия значения в y — это отдельная переменная, её менять можно. Ответ: 5.',
        },
        {
          kind: 'quiz',
          id: 'm1l1s3',
          question: 'В чём ключевая разница между типами в C и в TypeScript?',
          options: [
            'В TS типы существуют только в рантайме',
            'В TS типы проверяются при компиляции и «стираются» перед запуском',
            'В TS нет примитивных типов',
            'В C типы нельзя указывать явно',
          ],
          correct: 1,
          explain: 'TypeScript — это «надстройка»: типы нужны компилятору, чтобы поймать ошибки заранее. После компиляции в JS аннотаций типов уже нет.',
        },
        {
          kind: 'code',
          id: 'm1l1s4',
          title: 'Задача: типизируй креды',
          mode: 'ts',
          page: 'ts',
          brief: `
Создай переменные с правильными типами и выведи их в консоли.

Требования:
1. <code>baseUrl</code> — строка <code>'http://localhost:3901/playground'</code>
2. <code>maxTimeout</code> — число <code>30000</code>
3. <code>headless</code> — логическое <code>true</code>
4. Выведи все три переменные через <code>console.log</code> — по одной на строку

Внизу файла уже есть проверки — не удаляй их. Запусти — если всё верно, увидишь ✅.`,
          starter: `// 1. Объяви переменную baseUrl со значением 'http://localhost:3901/playground'
// 2. Объяви maxTimeout = 30000
// 3. Объяви headless = true
// 4. Выведи каждую через console.log()


// ─── Проверки (не менять) ───
if (typeof baseUrl !== 'string') throw new Error('baseUrl должен быть string')
if (baseUrl !== 'http://localhost:3901/playground') throw new Error('Неверное значение baseUrl')
if (maxTimeout !== 30000) throw new Error('Неверный maxTimeout')
if (headless !== true) throw new Error('headless должен быть true')
console.log('CHECKS_PASSED')`,
          solution: `const baseUrl: string = 'http://localhost:3901/playground'
let maxTimeout: number = 30000
const headless: boolean = true

console.log(baseUrl)
console.log(maxTimeout)
console.log(headless)

// ─── Проверки (не менять) ───
if (typeof baseUrl !== 'string') throw new Error('baseUrl должен быть string')
if (baseUrl !== 'http://localhost:3901/playground') throw new Error('Неверное значение baseUrl')
if (maxTimeout !== 30000) throw new Error('Неверный maxTimeout')
if (headless !== true) throw new Error('headless должен быть true')
console.log('CHECKS_PASSED')`,
          hints: [
            'Аннотация типа пишется через двоеточие: let name: string',
            'Для строк используй одинарные или двойные кавычки',
            'Не забудь console.log для каждой переменной',
          ],
        },
      ],
    },
    // ─────────────────────────── Урок 2
    {
      id: 'm1l2',
      title: 'Функции',
      icon: '🔧',
      steps: [
        {
          kind: 'theory',
          id: 'm1l2s1',
          title: 'Функции: типы у аргументов и возврата',
          html: `
<p>В C ты объявлял прототипы функций: <code>int sum(int a, int b);</code>. В TypeScript — то же самое, только синтаксис другой:</p>

<pre><code class="language-ts">// Классическое объявление:
function sum(a: number, b: number): number {
  return a + b
}

// Функция-стрелка (используется ВЕЗДЕ в современном коде):
const sum = (a: number, b: number): number => a + b

// Если функция ничего не возвращает — тип void (как void в C):
function log(msg: string): void {
  console.log(msg)
}</code></pre>

<h3>Параметры по умолчанию и опциональные</h3>
<pre><code class="language-ts">// Параметр со значением по умолчанию:
const greet = (name: string, greeting = 'Hello'): string =>
  \`\${greeting}, \${name}!\`

greet('Anna')            // "Hello, Anna!"
greet('Anna', 'Hi')      // "Hi, Anna!"

// Опциональный параметр — знак ? (аналог NULL-проверки в C):
const createUser = (name: string, age?: number): string =>
  age !== undefined ? \`\${name} (\${age})\` : \`\${name} (age unknown)\`</code></pre>

<h3>Union-типы: одна переменная — несколько вариантов</h3>
<pre><code class="language-ts">// В C пришлось бы использовать enum или int-коды. В TS — просто:
let status: 'idle' | 'running' | 'done' = 'idle'

let id: string | number = 42
id = 'user-1'   // тоже можно</code></pre>

<div class="callout">💡 В автоматизации тестов union-типы встречаются постоянно: статусы, окружения, браузеры. <code>'chromium' | 'firefox' | 'webkit'</code> — и компилятор не даст опечататься.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm1l2s2',
          question: 'Что вернёт вызов calc(5)?\n\nconst calc = (x: number, y = 10): number => x + y',
          options: ['5', '15', '10', 'Ошибка: мало аргументов'],
          correct: 1,
          explain: 'y имеет значение по умолчанию = 10. Если аргумент не передан, используется оно: 5 + 10 = 15.',
        },
        {
          kind: 'code',
          id: 'm1l2s3',
          title: 'Задача: функции-помощники',
          mode: 'ts',
          page: 'ts',
          brief: `
Напиши две функции, которые пригодятся в любом тест-фреймворке:

1. <code>formatPrice(price: number): string</code> — возвращает строку вида <code>'1200.00 ₽'</code> (цена + 2 знака после точки + ₽)
2. <code>isAdult(age: number): boolean</code> — возвращает <code>true</code>, если возраст ≥ 18

Подсказка: у чисел есть метод <code>.toFixed(2)</code> — превращает число в строку с фиксированной точностью.

Проверки внизу файла подтвердят корректность.`,
          starter: `// 1. formatPrice: принимает number, возвращает string вида '1200.00 ₽'
export const formatPrice = (price: number): string => {
  // реализуй меня
  return ''
}

// 2. isAdult: true если age >= 18
export const isAdult = (age: number): boolean => {
  // реализуй меня
  return false
}

// ─── Проверки (не менять) ───
if (formatPrice(1200) !== '1200.00 ₽') throw new Error('formatPrice(1200) → ' + formatPrice(1200))
if (formatPrice(99.5) !== '99.50 ₽') throw new Error('formatPrice(99.5) → ' + formatPrice(99.5))
if (isAdult(17) !== false) throw new Error('isAdult(17) должен быть false')
if (isAdult(18) !== true) throw new Error('isAdult(18) должен быть true')
if (isAdult(25) !== true) throw new Error('isAdult(25) должен быть true')
console.log('CHECKS_PASSED')`,
          solution: `export const formatPrice = (price: number): string => {
  return price.toFixed(2) + ' ₽'
}

export const isAdult = (age: number): boolean => {
  return age >= 18
}

// ─── Проверки (не менять) ───
if (formatPrice(1200) !== '1200.00 ₽') throw new Error('formatPrice(1200) → ' + formatPrice(1200))
if (formatPrice(99.5) !== '99.50 ₽') throw new Error('formatPrice(99.5) → ' + formatPrice(99.5))
if (isAdult(17) !== false) throw new Error('isAdult(17) должен быть false')
if (isAdult(18) !== true) throw new Error('isAdult(18) должен быть true')
if (isAdult(25) !== true) throw new Error('isAdult(25) должен быть true')
console.log('CHECKS_PASSED')`,
          hints: [
            'price.toFixed(2) вернёт строку "1200.00" — останется прибавить " ₽"',
            'Сравнение: age >= 18 уже возвращает boolean — можно вернуть сразу',
            'Не забудь про пробел перед ₽',
          ],
        },
      ],
    },
    // ─────────────────────────── Урок 3
    {
      id: 'm1l3',
      title: 'Массивы и объекты',
      icon: '🗂️',
      steps: [
        {
          kind: 'theory',
          id: 'm1l3s1',
          title: 'Массивы, интерфейсы, map/filter/find',
          html: `
<p>Это <b>самый важный урок</b> для тест-автоматизации: данные в тестах — это всегда массивы объектов (списки товаров, юзеров, результатов API).</p>

<h3>Интерфейсы: описание формы объекта</h3>
<pre><code class="language-ts">// struct из C == interface из TS
interface User {
  id: number
  name: string
  active: boolean
  email?: string        // опциональное поле — может отсутствовать
}

const anna: User = { id: 1, name: 'Anna', active: true }</code></pre>

<h3>Массивы типизированных объектов</h3>
<pre><code class="language-ts">const users: User[] = [
  { id: 1, name: 'Anna', active: true },
  { id: 2, name: 'Boris', active: false },
  { id: 3, name: 'Vera', active: true },
]</code></pre>

<h3>Три метода, которые ты будешь использовать каждый день</h3>
<pre><code class="language-ts">// find — найти ПЕРВЫЙ элемент по условию (или undefined):
const boris = users.find(u => u.name === 'Boris')

// filter — отфильтровать ВСЕ подходящие (новый массив):
const activeUsers = users.filter(u => u.active)   // [Anna, Vera]

// map — преобразовать каждый элемент (новый массив):
const names = users.map(u => u.name)              // ['Anna', 'Boris', 'Vera']</code></pre>

<div class="callout">💡 Стрелочная функция <code>u => u.name</code> — это короткая запись <code>(u) => { return u.name }</code>. Ты будешь видеть её постоянно.</div>

<h3>Полезные плюшки</h3>
<pre><code class="language-ts">users.length                    // длина массива
users.includes(anna)            // содержит ли (сравнение по ссылке)
users.some(u => u.id === 2)     // есть ли хоть один подходящий
users.every(u => u.active)      // все ли подходят
const [first, second] = users   // деструктуризация — распаковка в переменные</code></pre>
`,
        },
        {
          kind: 'quiz',
          id: 'm1l3s2',
          question: 'users = [{id:1, active:true}, {id:2, active:false}, {id:3, active:true}]\n\nЧто вернёт users.filter(u => u.active).length?',
          options: ['1', '2', '3', 'undefined'],
          correct: 1,
          explain: 'filter вернёт новый массив только из элементов с active === true: [{id:1},{id:3}]. Их длина — 2.',
        },
        {
          kind: 'quiz',
          id: 'm1l3s3',
          question: 'Чем find отличается от filter?',
          options: [
            'Ничем, это синонимы',
            'find возвращает первый подходящий элемент, filter — массив всех подходящих',
            'find возвращает массив, filter — один элемент',
            'find работает только с числами',
          ],
          correct: 1,
          explain: 'find → один элемент или undefined. filter → новый массив из всех подходящих. В тестах find часто ищут конкретный товар/строку, filter — проверяют списки.',
        },
        {
          kind: 'code',
          id: 'm1l3s4',
          title: 'Задача: работа с данными сотрудников',
          mode: 'ts',
          page: 'ts',
          brief: `
Дан массив сотрудников (как настоящие данные из HR-системы). Реализуй три функции:

1. <code>findByName(people, name)</code> — вернуть сотрудника по имени (или <code>undefined</code>)
2. <code>totalSalary(people)</code> — суммарная зарплата всех
3. <code>activeNames(people)</code> — имена активных сотрудников в массиве

Используй <code>find</code>, <code>reduce</code> (или <code>map</code>) и <code>filter</code> — как настоящие AQA.`,
          starter: `interface Person {
  id: number
  name: string
  dept: string
  salary: number
  active: boolean
}

const people: Person[] = [
  { id: 1, name: 'Anna',  dept: 'QA',     salary: 120000, active: true },
  { id: 2, name: 'Boris', dept: 'Dev',    salary: 180000, active: false },
  { id: 3, name: 'Vera',  dept: 'Design', salary: 95000,  active: true },
  { id: 4, name: 'Gleb',  dept: 'QA',     salary: 140000, active: true },
]

// 1. Найти сотрудника по имени
export const findByName = (list: Person[], name: string): Person | undefined => {
  // реализуй
  return undefined
}

// 2. Суммарная зарплата всех (подсказка: reduce)
export const totalSalary = (list: Person[]): number => {
  // реализуй
  return 0
}

// 3. Массив имён активных
export const activeNames = (list: Person[]): string[] => {
  // реализуй
  return []
}

// ─── Проверки (не менять) ───
if (findByName(people, 'Boris')?.id !== 2) throw new Error('findByName сломан')
if (findByName(people, 'Хacker') !== undefined) throw new Error('findByName должен вернуть undefined для неизвестного')
if (totalSalary(people) !== 535000) throw new Error('totalSalary: ' + totalSalary(people))
if (JSON.stringify(activeNames(people)) !== JSON.stringify(['Anna', 'Vera', 'Gleb']))
  throw new Error('activeNames: ' + JSON.stringify(activeNames(people)))
console.log('CHECKS_PASSED')`,
          solution: `interface Person {
  id: number
  name: string
  dept: string
  salary: number
  active: boolean
}

const people: Person[] = [
  { id: 1, name: 'Anna',  dept: 'QA',     salary: 120000, active: true },
  { id: 2, name: 'Boris', dept: 'Dev',    salary: 180000, active: false },
  { id: 3, name: 'Vera',  dept: 'Design', salary: 95000,  active: true },
  { id: 4, name: 'Gleb',  dept: 'QA',     salary: 140000, active: true },
]

export const findByName = (list: Person[], name: string): Person | undefined => {
  return list.find(p => p.name === name)
}

export const totalSalary = (list: Person[]): number => {
  return list.reduce((sum, p) => sum + p.salary, 0)
}

export const activeNames = (list: Person[]): string[] => {
  return list.filter(p => p.active).map(p => p.name)
}

// ─── Проверки (не менять) ───
if (findByName(people, 'Boris')?.id !== 2) throw new Error('findByName сломан')
if (findByName(people, 'Хacker') !== undefined) throw new Error('findByName должен вернуть undefined для неизвестного')
if (totalSalary(people) !== 535000) throw new Error('totalSalary: ' + totalSalary(people))
if (JSON.stringify(activeNames(people)) !== JSON.stringify(['Anna', 'Vera', 'Gleb']))
  throw new Error('activeNames: ' + JSON.stringify(activeNames(people)))
console.log('CHECKS_PASSED')`,
          hints: [
            'find: list.find(p => p.name === name)',
            'reduce: list.reduce((sum, p) => sum + p.salary, 0) — 0 это начальное значение аккумулятора',
            'Цепочки работают так: filter(...).map(...)',
          ],
        },
      ],
    },
    // ─────────────────────────── Урок 4
    {
      id: 'm1l4',
      title: 'Асинхронность: async/await',
      icon: '⏳',
      steps: [
        {
          kind: 'theory',
          id: 'm1l4s1',
          title: 'Асинхронность — сердце автоматизации',
          html: `
<p>Браузер работает медленнее кода: страница грузится, кнопки появляются с задержкой. Поэтому <b>всё в Playwright асинхронно</b>. Без понимания async/await в автоматизации делать нечего.</p>

<h3>Promise — «обещание» результата</h3>
<p>В C вызов функции блокирует поток до возврата. В JS долгие операции (запрос к серверу, клик по странице) возвращают <b>Promise</b> — объект-обещание, что результат будет «потом».</p>

<pre><code class="language-ts">// Promise как корзина в магазине: заказали (вызвали) — получим позже
const response = fetch('/api/users')   // это Promise, НЕ данные!</code></pre>

<h3>await — «подожди и распакуй»</h3>
<pre><code class="language-ts">// await = дождаться результата обещания
const data = await fetchData()

// await работает только внутри async-функций:
async function loadPage(): Promise&lt;void&gt; {
  await page.goto('/login')       // открыли страницу
  await page.fill('#username', 'student')  // заполнили поле
  await page.click('#login-btn')  // кликнули
}</code></pre>

<div class="callout">🔑 <b>Главное отличие от C:</b> поток НЕ блокируется на время ожидания. Пока тест ждёт загрузку страницы, движок может делать другое. Но логика кода при этом остаётся «читаемой сверху вниз» — в этом магия async/await.</div>

<h3>Где ждут в тестах</h3>
<pre><code class="language-ts">await page.goto('/login')              // переход
await expect(title).toBeVisible()      // ожидание условия (тоже async!)
const text = await title.textContent() // получение значения</code></pre>

<div class="callout warn">⚠️ Классическая ошибка новичка — забыть <code>await</code>. Тест тогда «уходит вперёд» раньше времени и падает в непредсказуемом месте. Если тест падает странно — первым делом проверь, все ли await на месте.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm1l4s2',
          question: 'Что произойдёт, если забыть await перед page.click(...) в тесте?',
          options: [
            'Ошибки компиляции не будет, но тест может упасть непредсказуемо',
            'Код не скомпилируется',
            'Клик выполнится дважды',
            'Ничего страшного, await опционален',
          ],
          correct: 0,
          explain: 'Без await тест продолжит выполняться, не дождавшись клика. Локаторы начнут искать элементы «в случайный момент» — отсюда флейки (нестабильные падения). Это ошибка №1 у новичков.',
        },
        {
          kind: 'code',
          id: 'm1l4s3',
          title: 'Задача: async-функция с retry',
          mode: 'ts',
          page: 'ts',
          brief: `
Реализуй <code>retry</code> — функцию, которая повторяет попытку, если операция упала (это реальный паттерн из тест-автоматизации!).

Сигнатура: <code>retry(operation: () => Promise&lt;string&gt;, attempts: number): Promise&lt;string&gt;</code>

Логика:
1. Вызови <code>operation()</code> в try/catch
2. Если успех — верни результат
3. Если ошибка и попытки ещё остались — подожди 100ms (<code>await delay(100)</code>, delay уже написан) и попробуй снова
4. Если попытки кончились — выбрось последнюю ошибку (<code>throw</code>)`,
          starter: `const delay = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms))

// Повторяет операцию до attempts раз. Если все попытки провалились — бросает ошибку.
export const retry = async (
  operation: () => Promise<string>,
  attempts: number
): Promise<string> => {
  // реализуй: for-цикл, try/catch, await delay(100) между попытками
  return ''
}

// ─── Проверки (не менять) ───
const run = async () => {
  // Успех с первой попытки
  const r1 = await retry(async () => 'ok', 3)
  if (r1 !== 'ok') throw new Error('retry должен вернуть результат')

  // Успех с 3-й попытки
  let calls = 0
  const r2 = await retry(async () => {
    calls++
    if (calls < 3) throw new Error('fail')
    return 'finally'
  }, 5)
  if (r2 !== 'finally' || calls !== 3) throw new Error('retry не перепробовал попытки: calls=' + calls)

  // Все попытки провалились
  let thrown = false
  try {
    await retry(async () => { throw new Error('always fails') }, 2)
  } catch (e) {
    thrown = true
  }
  if (!thrown) throw new Error('retry должен бросить ошибку после неудач')
}
await run()
console.log('CHECKS_PASSED')`,
          solution: `const delay = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms))

export const retry = async (
  operation: () => Promise<string>,
  attempts: number
): Promise<string> => {
  let lastError: unknown
  for (let i = 0; i < attempts; i++) {
    try {
      return await operation()
    } catch (e) {
      lastError = e
      await delay(100)
    }
  }
  throw lastError
}

// ─── Проверки (не менять) ───
const run = async () => {
  const r1 = await retry(async () => 'ok', 3)
  if (r1 !== 'ok') throw new Error('retry должен вернуть результат')

  let calls = 0
  const r2 = await retry(async () => {
    calls++
    if (calls < 3) throw new Error('fail')
    return 'finally'
  }, 5)
  if (r2 !== 'finally' || calls !== 3) throw new Error('retry не перепробовал попытки: calls=' + calls)

  let thrown = false
  try {
    await retry(async () => { throw new Error('always fails') }, 2)
  } catch (e) {
    thrown = true
  }
  if (!thrown) throw new Error('retry должен бросить ошибку после неудач')
}
await run()
console.log('CHECKS_PASSED')`,
          hints: [
            'for (let i = 0; i < attempts; i++) — цикл по попыткам',
            'try { return await operation() } catch (e) { ... } — сохраняй ошибку',
            'После цикла — throw lastError (не забудь сохранить ошибку в переменную)',
          ],
        },
      ],
    },
    // ─────────────────────────── Урок 5
    {
      id: 'm1l5',
      title: 'Модули и импорты',
      icon: '🧩',
      steps: [
        {
          kind: 'theory',
          id: 'm1l5s1',
          title: 'import/export: как собираются проекты',
          html: `
<p>В C были <code>#include</code>. В TS — <code>import/export</code>. Каждый файл — отдельный модуль.</p>

<h3>Экспорт: что файл отдаёт наружу</h3>
<pre><code class="language-ts">// helpers/math.ts
export const sum = (a: number, b: number): number => a + b

export function log(msg: string): void {
  console.log('[LOG]', msg)
}

// Экспорт по умолчанию — один на файл (обычно класс):
export default class LoginPage { ... }</code></pre>

<h3>Импорт: как другие файлы это используют</h3>
<pre><code class="language-ts">// tests/login.spec.ts
import { sum, log } from '../helpers/math'      // именованные
import LoginPage from '../pages/LoginPage'       // дефолтный

import { test, expect } from '@playwright/test'  // так выглядит импорт Playwright!</code></pre>

<div class="callout">🔑 Пути считаются от текущего файла: <code>./</code> — та же папка, <code>../</code> — на уровень выше. Никаких include path из C.</div>

<h3>Как выглядит реальный тест-файл</h3>
<pre><code class="language-ts">import { test, expect } from '@playwright/test'
import { LoginPage } from '../pages/LoginPage'

test('user can log in', async ({ page }) => {
  const loginPage = new LoginPage(page)
  await loginPage.open()
  await loginPage.login('student', 'qwerty123')
  await expect(page.getByText('Welcome')).toBeVisible()
})</code></pre>

<p>Импорты из <code>'@playwright/test'</code>, свои хелперы, свои Page Object'ы — ты только что понял скелет любого AQA-проекта. 🎉</p>
`,
        },
        {
          kind: 'quiz',
          id: 'm1l5s2',
          question: 'Файл tests/auth.spec.ts импортирует из pages/LoginPage.ts. Какой путь правильный?',
          options: [
            "import { LoginPage } from './LoginPage'",
            "import { LoginPage } from '../pages/LoginPage'",
            "import { LoginPage } from 'pages/LoginPage'",
            "import { LoginPage } from '~/LoginPage'",
          ],
          correct: 1,
          explain: 'Из папки tests нужно подняться на уровень вверх (..) и зайти в pages: ../pages/LoginPage',
        },
        {
          kind: 'quiz',
          id: 'm1l5s3',
          question: 'Что даёт строка import { test, expect } from \'@playwright/test\'?',
          options: [
            'Подключает браузер Chrome к системе',
            'Даёт функции test и expect — основу любого теста',
            'Скачивает Playwright с интернета',
            'Запускает тест-раннер',
          ],
          correct: 1,
          explain: 'test — объявление теста, expect — проверки (assertions). Это два главных инструмента, которыми ты будешь пользоваться постоянно.',
        },
      ],
    },
    // ─────────────────────────── Урок 6
    {
      id: 'm1l6',
      title: 'Дженерики',
      icon: '🧬',
      steps: [
        {
          kind: 'theory',
          id: 'm1l6s1',
          title: 'Дженерики: функции для любого типа',
          html: `
<p>Дженерик — это <b>«заглушка для типа»</b>. Пишешь логику один раз, TypeScript подставляет конкретный тип в месте вызова.</p>

<h3>Проблема, которую решают дженерики</h3>
<pre><code class="language-ts">// Без дженерика — придётся писать для каждого типа:
const firstNumber = (arr: number[]): number | undefined => arr[0]
const firstString = (arr: string[]): string | undefined => arr[0]

// any потеряет проверку типов (запрещено в наших правилах):
const firstAny = (arr: any[]): any => arr[0]   // ❌ компилятор слепой

// Дженерик T — «какой-то тип, узнаем при вызове»:
const first = &lt;T&gt;(arr: T[]): T | undefined =&gt; arr[0]

const a = first([1, 2, 3])       // a: number | undefined
const b = first(['x', 'y'])      // b: string | undefined</code></pre>

<div class="callout">🔑 <code>T</code> — просто имя переменной для типа (можно <code>Item</code>, <code>TResponse</code>). Компилятор <b>выводит</b> его из аргумента: передал <code>number[]</code> — значит <code>T = number</code>. Потеря типобезопасности невозможна.</div>

<h3>Массивы — уже дженерики</h3>
<pre><code class="language-ts">// User[] — это сахар от Array&lt;User&gt;:
const users: Array&lt;User&gt; = []

// Promise тоже дженерик — Promise&lt;string&gt; обещает строку:
async function getToken(): Promise&lt;string&gt; { ... }</code></pre>

<h3>Где дженерики встречаются в автоматизации</h3>
<pre><code class="language-ts">// 1. Типизированная обёртка над API:
async function getJson&lt;T&gt;(url: string): Promise&lt;T&gt; {
  const res = await request.get(url)
  return (await res.json()) as T
}

const data = await getJson&lt;ProductsResponse&gt;('/api/products')
data.products[0].price   // компилятор ЗНАЕТ структуру ответа

// 2. Кастомные фикстуры Playwright:
const test = base.extend&lt;{ authedPage: Page }&gt;({ ... })

// 3. Утилиты типа unique/first/last — твой первый дженерик уже в задаче ниже</code></pre>

<h3>Ограничения (constraints) — коротко</h3>
<pre><code class="language-ts">// T должен уметь то-то: например, быть ключом объекта:
function pluck&lt;T, K extends keyof T&gt;(items: T[], key: K): T[K][] {
  return items.map(item =&gt; item[key])
}

pluck(users, 'name')   // string[] — компилятор проверил, что 'name' существует у User</code></pre>

<div class="callout">💡 Для Middle достаточно уверенно <b>читать</b> дженерики и писать простые (<code>first</code>, <code>getJson&lt;T&gt;</code>). Сложные constraint-цепочки встретишь в чужом коде — теперь ты сможешь их расшифровать.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm1l6s2',
          question: 'Что вернёт вызов first([\'a\', \'b\']) для функции first = <T>(arr: T[]): T | undefined?',
          options: ["'a', и тип результата string | undefined", "'a', и тип результата string", "undefined", "Ошибка компиляции: T не определён"],
          correct: 0,
          explain: "T выводится как string (массив строк), результат — первый элемент 'a'. Тип T | undefined защищает от пустого массива: если элементов нет, вернётся undefined.",
        },
        {
          kind: 'code',
          id: 'm1l6s3',
          title: 'Задача: три дженерик-хелпера',
          mode: 'ts',
          page: 'ts',
          brief: `
Напиши три утилиты, которые пригодятся в любом тест-фреймворке:

1. <code>first&lt;T&gt;(arr: T[]): T | undefined</code> — первый элемент или undefined
2. <code>last&lt;T&gt;(arr: T[]): T | undefined</code> — последний элемент или undefined
3. <code>unique&lt;T&gt;(arr: T[]): T[]</code> — убрать дубликаты, сохранив порядок первого вхождения

Проверки гоняют функции на числах и строках — дженерики обязаны работать для обоих типов.`,
          starter: `// 1. first — первый элемент
export const first = <T>(arr: T[]): T | undefined => {
  // реализуй
  return undefined
}

// 2. last — последний элемент
export const last = <T>(arr: T[]): T | undefined => {
  // реализуй
  return undefined
}

// 3. unique — без дубликатов, порядок первого вхождения
export const unique = <T>(arr: T[]): T[] => {
  // реализуй
  return []
}

// ─── Проверки (не менять) ───
if (first([1, 2, 3]) !== 1) throw new Error('first([1,2,3]) должен вернуть 1')
if (first([]) !== undefined) throw new Error('first([]) должен вернуть undefined')
if (last([1, 2, 3]) !== 3) throw new Error('last([1,2,3]) должен вернуть 3')
if (last([]) !== undefined) throw new Error('last([]) должен вернуть undefined')
if (JSON.stringify(unique([1, 2, 1, 3, 2])) !== JSON.stringify([1, 2, 3]))
  throw new Error('unique на числах сломан')
if (JSON.stringify(unique(['a', 'b', 'a'])) !== JSON.stringify(['a', 'b']))
  throw new Error('unique на строках сломан')
console.log('CHECKS_PASSED')`,
          solution: `export const first = <T>(arr: T[]): T | undefined => arr[0]

export const last = <T>(arr: T[]): T | undefined => arr[arr.length - 1]

export const unique = <T>(arr: T[]): T[] => {
  const seen = new Set<T>()
  const result: T[] = []
  for (const item of arr) {
    if (!seen.has(item)) {
      seen.add(item)
      result.push(item)
    }
  }
  return result
}

// ─── Проверки (не менять) ───
if (first([1, 2, 3]) !== 1) throw new Error('first([1,2,3]) должен вернуть 1')
if (first([]) !== undefined) throw new Error('first([]) должен вернуть undefined')
if (last([1, 2, 3]) !== 3) throw new Error('last([1,2,3]) должен вернуть 3')
if (last([]) !== undefined) throw new Error('last([]) должен вернуть undefined')
if (JSON.stringify(unique([1, 2, 1, 3, 2])) !== JSON.stringify([1, 2, 3]))
  throw new Error('unique на числах сломан')
if (JSON.stringify(unique(['a', 'b', 'a'])) !== JSON.stringify(['a', 'b']))
  throw new Error('unique на строках сломан')
console.log('CHECKS_PASSED')`,
          hints: [
            'first: arr[0] уже возвращает T | undefined — можно вернуть сразу',
            'last: индекс arr.length - 1',
            'unique: Set запоминает виденные элементы — if (!seen.has(item)) push',
          ],
        },
      ],
    },
  ],
}

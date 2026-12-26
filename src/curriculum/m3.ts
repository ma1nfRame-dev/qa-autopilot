import { Module } from './types'
import { drillsFor } from './drills'

// ═══════════════════════════════════════════════════════════════
//  МОДУЛЬ 3 — Локаторы: глубокое погружение
// ═══════════════════════════════════════════════════════════════

export const m3: Module = {
  id: 'm3',
  title: 'Локаторы: продвинуто',
  subtitle: 'CSS, фильтры, цепочки, strict mode — арсенал опытного AQA',
  icon: '🎯',
  rank: 'junior',
  lessons: [
    {
      id: 'm3l1',
      title: 'CSS-селекторы: когда они нужны',
      icon: '🔎',
      steps: [
        {
          kind: 'theory',
          id: 'm3l1s1',
          title: 'CSS как запасной инструмент',
          html: `
<p>getByRole покрывает всё «человеческое», но иногда нужен CSS: у элемента нет роли/имени, или тестируешь структуру. Ты знал CSS? Отлично, вот шпаргалка:</p>

<pre><code class="language-ts">page.locator('#username')            // по id
page.locator('.task-text')           // по классу
page.locator('form button')          // вложенность: кнопка внутри form
page.locator('input[type=checkbox]') // по атрибуту
page.locator('li.task-item:first-child')  // псевдоклассы</code></pre>

<h3>Комбинирование: CSS + роль</h3>
<pre><code class="language-ts">// Локатор можно сузить другим локатором:
page.locator('.card').getByRole('button', { name: 'В корзину' })
// «кнопка В корзину внутри карточки» — точно и читаемо</code></pre>

<h3>Strict mode — защита от неоднозначности</h3>
<p>Если локатор находит несколько элементов и ты делаешь действие — Playwright <b>бросит ошибку</b> (strict mode). Это фича: молча кликнуть «первый попавшийся» нельзя, как в Selenium.</p>

<pre><code class="language-ts">// Упало: на странице 4 кнопки "В корзину"
await page.getByRole('button', { name: 'В корзину' }).click()
// Error: strict mode violation

// Решение — сузь область поиска:
await page.locator('.product-row', { hasText: 'QA Hoodie' })
  .getByRole('button', { name: 'В корзину' }).click()</code></pre>

<div class="callout">💡 <code>{ hasText: '...' }</code> — фильтр по содержимому текста. Есть и <code>{ has: locator }</code> — фильтр по вложенному локатору.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm3l1s2',
          question: 'Playwright бросил "strict mode violation". Что это значит?',
          options: ["Тест выполнялся дольше отведённого лимита и был прерван", "Локатор нашёл несколько элементов вместо одного", "Страница не загрузилась за отведённое время", "В коде теста найдена синтаксическая ошибка TypeScript"], 
          correct: 1,
          explain: 'Strict mode защищает от случайного взаимодействия «не с тем» элементом. Решение: сузить локатор через hasText, has или вложенный getBy*.',
        },
        {
          kind: 'code',
          id: 'm3l1s3',
          title: 'Задача: клик в нужной строке',
          mode: 'pw',
          page: '/shop.html',
          brief: `
В магазине несколько кнопок «В корзину» — прямым локатором кликнуть нельзя (strict mode violation!).

1. Открой <code>/shop.html</code>
2. Добавь в корзину <b>только</b> товар <code>QA Hoodie</code> (один клик)
3. Проверь, что счётчик корзины показывает <code>1</code>
4. Проверь, что остаток у QA Hoodie стал <code>2</code> (было 3)

Используй: <code>page.locator('tr', { hasText: 'QA Hoodie' }).getByRole('button', ...)</code>`,
          starter: `import { test, expect } from '@playwright/test'

test('add QA Hoodie to cart', async ({ page }) => {
  await page.goto('/shop.html')

  // найди строку tr с текстом "QA Hoodie", в ней кликни "В корзину"
  // проверь #cart-count == 1
  // проверь остаток (class="stock") в строке QA Hoodie == 2
})`,
          solution: `import { test, expect } from '@playwright/test'

test('add QA Hoodie to cart', async ({ page }) => {
  await page.goto('/shop.html')

  const hoodieRow = page.locator('tr', { hasText: 'QA Hoodie' })
  await hoodieRow.getByRole('button', { name: 'В корзину' }).click()

  await expect(page.locator('#cart-count')).toHaveText('1')
  await expect(hoodieRow.locator('.stock')).toHaveText('2')
})`,
          hints: [
            'page.locator("tr", { hasText: "QA Hoodie" }) — строка таблицы с товаром',
            'Внутри строки: .getByRole("button", { name: "В корзину" }).click()',
            'Счётчик: page.locator("#cart-count") → toHaveText("1")',
            'Остаток: hoodieRow.locator(".stock") → toHaveText("2")',
          ],
        },
      ],
    },
    {
      id: 'm3l2',
      title: 'Фильтры и списки',
      icon: '🧲',
      steps: [
        {
          kind: 'theory',
          id: 'm3l2s1',
          title: 'filter(), nth(), первый/последний',
          html: `
<h3>Фильтрация списка локаторов</h3>
<pre><code class="language-ts">// Все выполненные задачи:
page.locator('.row').filter({ hasText: '...' })

// По вложенному элементу (чекбокс отмечен):
page.locator('li').filter({ has: page.locator('input:checked') })

// Позиционные:
page.getByRole('listitem').first()
page.getByRole('listitem').last()
page.getByRole('listitem').nth(2)   // третий по счёту (0-based)</code></pre>

<h3>Проверки на коллекции</h3>
<pre><code class="language-ts">const tasks = page.locator('#task-list li')

await expect(tasks).toHaveCount(3)                       // количество
await expect(tasks).toHaveText(['Buy milk', 'Study TS']) // все тексты по порядку
await expect(tasks.first()).toContainText('milk')        // первый содержит</code></pre>

<div class="callout">💡 <code>toHaveText([...])</code> сверяет <b>весь список целиком</b> с массивом — сильная проверка порядка и содержимого. Мощнее, чем проверять по одному.</div>

<h3>Каждый()/count()</h3>
<pre><code class="language-ts">// count() — синхронное получение числа (не ожидание):
const n = await page.getByRole('listitem').count()

// all() — массив локаторов для цикла:
for (const item of await page.getByRole('listitem').all()) {
  console.log(await item.textContent())
}</code></pre>
`,
        },
        {
          kind: 'theory',
          id: 'm3l2s1b',
          title: 'Паттерны: таблицы, пустые состояния, N элементов',
          html: `
<p>Списки и таблицы — 70% UI-тестов. Вот три паттерна, которые решают почти всё.</p>

<h3>Паттерн 1: «строка как объект»</h3>
<p>Работай со строкой таблицы как с самостоятельной сущностью — сузил локатор до строки и дальше живёшь внутри неё:</p>

<pre><code class="language-ts">const row = page.locator('tr', { hasText: 'Anna' })

await expect(row).toContainText('QA')
await expect(row.locator('.stock')).toHaveText('7')
await row.getByRole('button', { name: 'Delete' }).click()</code></pre>

<h3>Паттерн 2: сортировка через массив текстов</h3>
<p>Не проверяй порядок по одному элементу — забери весь столбец и сравни целиком:</p>

<pre><code class="language-ts">await page.getByRole('button', { name: 'Сортировать' }).click()

const names = await page.locator('tbody td:first-child').allTextContents()
// сам решаешь: возрастание?
expect([...names].sort()).toEqual(names)</code></pre>

<div class="callout">💡 <code>allTextContents()</code> возвращает <b>массив строк</b> сразу (без ретрая) — вызывай после того, как данные точно загрузились (например, после expect-проверки счётчика).</div>

<h3>Паттерн 3: пустое состояние</h3>
<p>Тесты «список пуст» забывают всегда, а багов там живёт больше всего. Три состояния любого списка:</p>
<ul>
  <li><b>0 элементов</b> — заглушка «Нет задач» видна, кнопки не ломаются</li>
  <li><b>1 элемент</b> — подписи (единственное число), счётчики</li>
  <li><b>N элементов</b> — порядок, счётчик, пагинация</li>
</ul>

<pre><code class="language-ts">// Пустое состояние на todo.html:
await page.getByRole('button', { name: 'Delete' }).first().click()
await expect(page.locator('#task-list li')).toHaveCount(0)
await expect(page.locator('#counter')).toHaveText('0')</code></pre>

<h3>0, 1, N — и ни один не забыт</h3>
<div class="callout">🔑 <b>Тест-дизайн внутри кода:</b> всегда спрашивай себя «а что при 0? при 1? при многих?» — и добавляй проверку на каждый вариант. Это тот самый тест-дизайн, который отличает Middle.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm3l2s2',
          question: 'Чем expect(tasks).toHaveCount(3) отличается от await tasks.count() === 3?',
          options: ["Ничем не отличаются, это полные синонимы API с тем же поведением", "find — первый подходящий, filter — массив всех подходящих", "find возвращает массив подходящих, filter — первый подходящий", "find работает только с числовыми значениями"], 
          correct: 1,
          explain: 'count() — мгновенный снапшот (может упасть, если элементы ещё не отрендерились). toHaveCount — авто-ретрай до 5 сек. В тестах почти всегда нужен toHaveCount.',
        },
        {
          kind: 'code',
          id: 'm3l2s3',
          title: 'Задача: todo-контроль',
          mode: 'pw',
          page: '/todo.html',
          brief: `
Полный CRUD-цикл на todo-листе:

1. Открой <code>/todo.html</code>
2. Добавь две задачи: <code>Buy milk</code> и <code>Study Playwright</code> (поле + кнопка Add)
3. Проверь <code>toHaveCount(2)</code> у списка задач и счётчик <code>#counter</code> = 2
4. Отметь чекбокс у <code>Buy milk</code> (фильтруй строку по hasText)
5. Проверь: счётчик стал <code>1</code>, а текст задачи перечёркнут (css: line-through — проверь через toHaveClass? Нет — используй toHaveCSS('text-decoration-line', 'line-through'))

Кнопка Add: <code>getByRole('button', { name: 'Add' })</code>`,
          starter: `import { test, expect } from '@playwright/test'

test('todo CRUD flow', async ({ page }) => {
  await page.goto('/todo.html')

  // add 2 tasks, verify count + counter
  // check first task checkbox, verify counter = 1
  // verify line-through on the done task
})`,
          solution: `import { test, expect } from '@playwright/test'

test('todo CRUD flow', async ({ page }) => {
  await page.goto('/todo.html')

  const input = page.getByPlaceholder('Новая задача...')
  const add = page.getByRole('button', { name: 'Add' })

  await input.fill('Buy milk')
  await add.click()
  await input.fill('Study Playwright')
  await add.click()

  const tasks = page.locator('#task-list li')
  await expect(tasks).toHaveCount(2)
  await expect(page.locator('#counter')).toHaveText('2')

  await page.locator('li', { hasText: 'Buy milk' }).locator('.task-check').check()
  await expect(page.locator('#counter')).toHaveText('1')
  await expect(page.locator('li', { hasText: 'Buy milk' }).locator('.task-text'))
    .toHaveCSS('text-decoration-line', 'line-through')
})`,
          hints: [
            'Ввод: page.getByPlaceholder("Новая задача...").fill("Buy milk") → Add.click()',
            'Строка задачи: page.locator("li", { hasText: "Buy milk" })',
            'Чекбокс внутри строки: .locator(".task-check").check()',
            'Перечёркивание: toHaveCSS("text-decoration-line", "line-through")',
          ],
        },
      ],
    },
    drillsFor('m3')!,
  ],
}

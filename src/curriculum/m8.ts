import { Module } from './types'
import { drillsFor } from './drills'

// ═══════════════════════════════════════════════════════════════
//  МОДУЛЬ 8 — Продвинутые техники
// ═══════════════════════════════════════════════════════════════

export const m8: Module = {
  id: 'm8',
  title: 'Продвинутые техники',
  subtitle: 'Параметризация, отладка, trace viewer — отличия Middle от Junior',
  icon: '🚀',
  rank: 'junior-plus',
  lessons: [
    {
      id: 'm8l1',
      title: 'Параметризация (data-driven)',
      icon: '🎲',
      steps: [
        {
          kind: 'theory',
          id: 'm8l1s1',
          title: 'Один тест — много данных',
          html: `
<p>Проверить 5 вариантов логина = 5 почти одинаковых тестов? Нет. Один тест + массив данных:</p>

<pre><code class="language-ts">const credentials = [
  { user: 'student', pass: 'qwerty123', shouldSucceed: true },
  { user: 'student', pass: 'wrong', shouldSucceed: false },
  { user: 'ghost', pass: 'qwerty123', shouldSucceed: false },
]

for (const { user, pass, shouldSucceed } of credentials) {
  test(\`login as \${user}/\${pass.slice(0, 3)}***\`, async ({ page }) => {
    await page.goto('/login.html')
    await page.getByRole('textbox', { name: 'Username' }).fill(user)
    await page.getByRole('textbox', { name: 'Password' }).fill(pass)
    await page.getByRole('button', { name: 'Sign in' }).click()

    if (shouldSucceed) {
      await expect(page.getByText('Успешный вход!')).toBeVisible()
    } else {
      await expect(page.getByText('Неверный логин')).toBeVisible()
    }
  })
}</code></pre>

<p>В отчёте появятся <b>три отдельных теста</b> — с именами из шаблонов. Падение видно конкретно: какой именно набор данных сломался.</p>

<h3>Свойства хороших data-driven тестов</h3>
<ul>
  <li>Имя теста содержит данные (не «test 1», а «login as ghost»)</li>
  <li>Данные — рядом с тестом или в отдельном файле, не магические строки в теле</li>
  <li>Ожидаемый результат — часть данных (<code>shouldSucceed</code>)</li>
</ul>

<div class="callout">💡 В больших проектах используют <code>test.each</code>-подобные хелперы или читают данные из JSON/CSV. Принцип один: <b>данные отдельно от логики</b>.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm8l1s2',
          question: 'Сколько тестов будет в отчёте после запуска цикла for с 3 наборами данных, где внутри цикла вызывается test()?',
          options: ['1', '3', '0 — так нельзя писать', 'Зависит от Playwright'],
          correct: 1,
          explain: 'test() внутри цикла регистрирует отдельный тест на каждую итерацию. Три набора — три теста в отчёте, каждый со своим именем.',
        },
        {
          kind: 'code',
          id: 'm8l1s3',
          title: 'Задача: data-driven логин',
          mode: 'pw',
          page: '/login.html',
          brief: `
<b>Тикет QA-4520:</b> «Покрыть логин матрицей данных. Ожидаемый результат — часть данных».

Три набора (массив объектов с полями <code>user, pass, shouldSucceed</code>):
1. student / qwerty123 → успех
2. student / wrongpass → ошибка
3. ghost / qwerty123 → ошибка

Один <code>for</code>-цикл, один <code>test()</code> внутри, имя теста содержит данные пользователя. Проверка результата — по <code>shouldSucceed</code> через if/else.`,
          starter: `import { test, expect } from '@playwright/test'

// массив данных → for → test внутри
const cases = [
  // заполни сам
]

for (const c of cases) {
  test(\`login: \${c.user}\`, async ({ page }) => {
    // единый тест для всех наборов
  })
}`,
          solution: `import { test, expect } from '@playwright/test'

const cases = [
  { user: 'student', pass: 'qwerty123', shouldSucceed: true },
  { user: 'student', pass: 'wrongpass', shouldSucceed: false },
  { user: 'ghost', pass: 'qwerty123', shouldSucceed: false },
]

for (const c of cases) {
  test(\`login: \${c.user} / \${c.pass}\`, async ({ page }) => {
    await page.goto('/login.html')
    await page.getByRole('textbox', { name: 'Username' }).fill(c.user)
    await page.getByRole('textbox', { name: 'Password' }).fill(c.pass)
    await page.getByRole('button', { name: 'Sign in' }).click()

    if (c.shouldSucceed) {
      await expect(page.getByText('Успешный вход!')).toBeVisible()
    } else {
      await expect(page.getByText('Неверный логин или пароль')).toBeVisible()
    }
  })
}`,
          hints: [
            'Данные: { user: "student", pass: "qwerty123", shouldSucceed: true }, ...',
            'Имя теста из данных: test(`login: ${c.user}`, ...)',
            'Ветвление по ожиданию: if (c.shouldSucceed) { success } else { error }',
          ],
        },
      ],
    },
    {
      id: 'm8l2',
      title: 'Отладка: trace viewer и тайм-тревел',
      icon: '🔬',
      steps: [
        {
          kind: 'theory',
          id: 'm8l2s1',
          title: 'Когда тест упал: смотрим кино',
          html: `
<p>Тест упал в CI, локально работает. Что делать? <b>Trace Viewer</b> — запись всего теста: каждый шаг, DOM-снапшоты, скриншоты, network, консоль.</p>

<h3>Включение trace</h3>
<pre><code class="language-ts">// playwright.config.ts — только на падениях (продакшн-практика):
use: {
  trace: 'retain-on-failure',
  // варианты: 'on' | 'off' | 'on-first-retry' | 'retain-on-failure'
}</code></pre>

<h3>Просмотр</h3>
<pre><code class="language-bash">npx playwright show-trace trace.zip</code></pre>
<p>Откроется интерфейс: таймлайн шагов, клик по шагу — вид страницы <b>в тот момент</b>, DOM и network. Ты видишь тест глазами браузера.</p>

<h3>Арсенал отладки</h3>
<pre><code class="language-ts">// 1. Headed mode — смотреть глаза́ми:
npx playwright test --headed

// 2. Внутри теста — пауза + инспектор (кликать по шагам, пробовать локаторы):
await page.pause()

// 3. VS Code extension — дебаг поинтами, как обычный код

// 4. Локатор в консоли браузера:
page.getByRole('button', { name: 'X' })  // Playwright покажет, что нашлось</code></pre>

<div class="callout">🔑 <b>Методология дебага:</b> 1) Падает стабильно или флакует? 2) Стабильно → локатор/логика: открой trace, смотри DOM на момент падения. 3) Флакует → ожидания: где нет expect-ретрая? 4) Только после этого чини. Никогда не «чинить» тест добавлением слипа — это откладывание бага.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm8l2s2',
          question: 'Тест флакует (падает иногда) в CI. Порядок действий опытного AQA?',
          options: [
            'Добавить retries: 3 и больше ничего не менять',
            'Вставить waitForTimeout(10000) в место падения и закоммитить',
            'Открыть trace падения, найти шаг, проверить ожидания на нём',
            'Удалить нестабильный тест из набора полностью',
          ],
          correct: 2,
          explain: 'Trace показывает точный момент падения и состояние страницы. Флейк в 90% случаев — проблема ожиданий или race в приложении. Retry скрывает проблему, слип — костыль, удаление — потеря покрытия.',
        },
      ],
    },
    // ─────────────────────────── Урок 3
    {
      id: 'm8l3',
      title: 'Моки: page.route',
      icon: '🔌',
      steps: [
        {
          kind: 'theory',
          id: 'm8l3s1',
          title: 'Перехват сети: тестируем то, чего нет',
          html: `
<p>Как протестировать, что UI показывает красивую ошибку, когда бэк вернул 500? Или как выглядит страница с 1000 товаров? Ждать, пока реальный бэк так сделает, нельзя. Ответ — <b>перехват и подмена сетевых ответов</b>: <code>page.route</code>.</p>

<h3>Механика: перехватить → подменить</h3>
<pre><code class="language-ts">// Регистрировать ДО перехода на страницу:
await page.route('/api/products', route => route.fulfill({
  status: 200,
  contentType: 'application/json',
  body: JSON.stringify({
    products: [{ id: 1, name: 'Mocked Item', price: 999, stock: 0, tags: [] }],
    total: 1,
  }),
}))

await page.goto('/shop.html')
// Витрина отрисовала МОИ данные — тестирую UI в крайнем состоянии</code></pre>

<h3>Три глагола route</h3>
<pre><code class="language-ts">route.fulfill({ status, body })   // ответить самому (мок)
route.abort()                     // сломать запрос (сеть отвалилась)
route.continue()                  // пропустить дальше (например, с задержкой)</code></pre>

<h3>Зачем это в тестах</h3>
<ul>
  <li><b>Ошибки сервера</b>: fulfill со статусом 500 → проверить, что UI не падает и показывает понятное сообщение</li>
  <li><b>Крайние данные</b>: пустой список, 1000 элементов, спецсимволы в названиях</li>
  <li><b>Скорость</b>: мгновенный ответ вместо реального бэка</li>
  <li><b>Независимость</b>: тест не зависит от состояния чужого окружения</li>
</ul>

<pre><code class="language-ts">// Иммутация обрыва сети:
await page.route('/api/**', route => route.abort())

// Отслеживание запроса (не подменяя его):
const respPromise = page.waitForResponse('/api/products')
await page.goto('/shop.html')
const resp = await respPromise
expect(resp.status()).toBe(200)</code></pre>

<div class="callout warn">⚠️ <b>Границы применения:</b> мок проверяет <b>UI-логику</b> при заданном ответе сервера. Он НЕ проверяет реальный бэк — для этого есть API-тесты. На собесе: «мокаем то, что не контролируем в UI-тесте; реальный контракт гоняем в API-тестах».</div>

<div class="callout">💡 Витрина полигона теперь грузит товары через <code>fetch('/api/products')</code> — реальная сетевая зависимость. В задаче перехватишь её и подменишь данные.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm8l3s2',
          question: 'UI должен показать страницу «Товар не найден», если API вернул 404. Бэкенд 404 на этот товар не отдаёт. Как тестировать?',
          options: [
            'Не тестировать — сценарий невозможен',
            'page.route → fulfill со статусом 404 → проверить UI-реакцию',
            'Сломать бэкенд руками перед прогоном',
            'Написать тест со sleep, вдруг однажды отдаст',
          ],
          correct: 1,
          explain: 'Это классический кейс для мока: перехватываем запрос и отвечаем 404 сами. Тестируем ровно то, за что отвечает UI — обработку ошибки. Реальный контракт 404 проверяется отдельно в API-тестах.',
        },
        {
          kind: 'code',
          id: 'm8l3s3',
          title: 'Задача: витрина на мок-данных',
          mode: 'pw',
          page: '/shop.html',
          brief: `
<b>Тикет QA-4540:</b> «Проверить отображение витрины при edge-кейсах каталога. Реальный бэк таких данных не отдаёт».

1. Зарегистрируй <code>page.route('/api/products', ...)</code>, который отвечает <code>200</code> и телом:
   <code>{ products: [{ id: 99, name: 'Mocked Item', price: 999, stock: 0, tags: [] }], total: 1 }</code>
2. Открой <code>/shop.html</code>
3. Проверь, что витрина показала <code>Mocked Item</code>
4. Проверь цену <code>999 ₽</code> в строке товара

Заметь: ты только что протестировал отображение данных, которых не существует в реальной системе. Это и есть сила моков.`,
          starter: `import { test, expect } from '@playwright/test'

test('shop renders mocked catalog', async ({ page }) => {
  // 1. route /api/products → fulfill с мок-данными (до goto!)
  // 2. goto /shop.html
  // 3. assert 'Mocked Item' виден, цена '999 ₽'
})`,
          solution: `import { test, expect } from '@playwright/test'

test('shop renders mocked catalog', async ({ page }) => {
  await page.route('/api/products', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      products: [{ id: 99, name: 'Mocked Item', price: 999, stock: 0, tags: [] }],
      total: 1,
    }),
  }))

  await page.goto('/shop.html')

  const row = page.locator('tr', { hasText: 'Mocked Item' })
  await expect(row).toBeVisible()
  await expect(row).toContainText('999 ₽')
})`,
          hints: [
            'route регистрируется ДО page.goto — иначе первый запрос уйдёт на сервер',
            'Формула: page.route("/api/products", route => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(...) }))',
            'Цена в витрине форматируется: 999 → "999 ₽". Проверяй строку с пробелом перед ₽',
          ],
        },
      ],
    },
    drillsFor('m8')!,
  ],
}

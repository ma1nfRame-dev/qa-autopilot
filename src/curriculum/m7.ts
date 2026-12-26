import { Module } from './types'

// ═══════════════════════════════════════════════════════════════
//  МОДУЛЬ 7 — API-тестирование
// ═══════════════════════════════════════════════════════════════

export const m7: Module = {
  id: 'm7',
  title: 'API-тесты',
  subtitle: 'request-фикстура: быстрее, стабильнее, без браузера',
  icon: '🌐',
  rank: 'junior-plus',
  lessons: [
    {
      id: 'm7l1',
      title: 'HTTP для тестировщика',
      icon: '📡',
      steps: [
        {
          kind: 'theory',
          id: 'm7l1s1',
          title: 'request: тесты без браузера',
          html: `
<p>UI-тесты медленные и хрупкие. API-тесты проверяют ту же логику в разы быстрее. В Playwright есть встроенный HTTP-клиент — фикстура <code>request</code>.</p>

<pre><code class="language-ts">import { test, expect } from '@playwright/test'

test('GET products returns list', async ({ request }) => {
  const res = await request.get('/api/products')   // baseURL уже подставлен

  expect(res.status()).toBe(200)                   // статус-код
  const body = await res.json()                    // распарсенный JSON

  expect(body.total).toBe(4)
  expect(body.products).toHaveLength(4)
  expect(body.products[0]).toMatchObject({ id: 1, name: 'Playwright Mug' })
})</code></pre>

<h3>POST с телом и заголовками</h3>
<pre><code class="language-ts">const res = await request.post('/api/login', {
  data: { username: 'student', password: 'qwerty123' },
})
expect(res.status()).toBe(200)
const { token } = await res.json()
expect(token).toBeTruthy()   // токен пришёл и не пустой</code></pre>

<h3>Полезные проверки</h3>
<pre><code class="language-ts">expect(res.status()).toBe(201)                 // статус
expect(res.ok()).toBeTruthy()                  // 2xx
expect(res.headers()['content-type']).toContain('application/json')
await expect(res).toBeOK()                     // API-assertion с ретраем</code></pre>

<h3>Минимальный API полигона</h3>
<ul>
  <li><code>GET /api/products</code> → список товаров</li>
  <li><code>GET /api/users/1</code> → юзер, <code>404</code> если нет</li>
  <li><code>POST /api/login</code> → 200 + token, или 401</li>
  <li><code>POST /api/cart</code> → 201 + total, или 400</li>
</ul>

<div class="callout">🔑 <b>Стратегия пирамиды тестов:</b> много быстрых API-тестов (бизнес-логика) + мало UI-тестов (критические сценарии). «Только UI» — признак слабого фреймворка, «только API» — упущенные интеграционные баги.</div>
`,
        },
        {
          kind: 'theory',
          id: 'm7l1s1b',
          title: 'HTTP-глубина: заголовки, авторизация, коды',
          html: `
<p>Раздел, который закрывает вопросы «расскажи про HTTP» на собесе — без него API-тесты пишутся вслепую.</p>

<h3>Запрос и ответ изнутри</h3>
<pre><code class="language-ts">// Запрос:
//   POST /api/login HTTP/1.1
//   Host: localhost:3901
//   Content-Type: application/json      ← формат тела
//   Authorization: Bearer eyJhbG...     ← кто я
//
//   {"username":"student","password":"qwerty123"}

// Ответ:
//   HTTP/1.1 200 OK
//   Content-Type: application/json; charset=utf-8
//
//   {"ok":true,"token":"..."}</code></pre>

<h3>Аутентификация: два главных механизма</h3>
<ul>
  <li><b>Bearer-токен</b> (stateless): сервер выдал токен при логине → клиент шлёт его в каждом запросе в заголовке. Так работают REST API</li>
  <li><b>Cookies + сессия</b> (stateful): сервер помнит сессию у себя, браузер носит cookie. Так работает классический веб (и наш полигон после логина)</li>
</ul>

<pre><code class="language-ts">// Токен из логина → в заголовки следующих запросов:
const login = await request.post('/api/login', {
  data: { username: 'student', password: 'qwerty123' },
})
const { token } = await login.json()

const res = await request.get('/api/orders', {
  headers: { Authorization: \`Bearer \${token}\` },
})</code></pre>

<h3>Коды статусов — карта смыслов</h3>
<ul>
  <li><b>2xx</b> успех: 200 OK (прочитал/изменил), 201 Created (создал — жди этот код после POST!), 204 No Content (удалил — тела нет)</li>
  <li><b>4xx</b> виноват клиент: 400 кривое тело, 401 не залогинен, 403 залогинен, но прав нет, 404 нет такого, 409 конфликт</li>
  <li><b>5xx</b> виноват сервер: 500 упал, 503 недоступен. UI обязан показывать понятную ошибку — тестируй через моки</li>
</ul>

<div class="callout">🔑 <b>Классика собеса:</b> «чем 401 отличается от 403?» — 401: «я тебя не знаю, залогинься». 403: «знаю, но доступа нет». И: «после создания сущности ждём 201, а не 200».</div>

<h3>Идемпотентность — почему DELETE безопасно гонять дважды</h3>
<ul>
  <li><b>Идемпотентные</b> методы: GET, PUT, DELETE — повторный вызов не меняет результат</li>
  <li><b>Не-идемпотентный</b>: POST — два вызова = два заказа. Отсюда правила тестов: создавать данные через POST и чистить после, иначе тесты начнут влиять друг на друга</li>
</ul>

<div class="callout">💡 <b>Валидация ответа:</b> Middle проверяет статус + структуру (поля есть, типы верные) + ключевые значения. Full-equality всего тела — хрупкий антипаттерн: тест упадёт от добавления нового поля.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm7l1s2',
          question: 'Почему тест-пиромиду советуют строить «API снизу, UI сверху»?',
          options: ["API-тесты не требуют поддержки после изменения интерфейса", "API-тесты быстрее, стабильнее и дешевле в поддержке", "UI-тесты запрещено запускать в CI-пайплайнах современных компаний", "Браузерные тесты физически не могут проверять бизнес-логику бэкенда"], 
          correct: 1,
          explain: 'UI-тесты идут через браузер: медленно, зависят от вёрстки. API — прямой вызов логики. Правильный баланс: куча API-тестов + десяток критических E2E через UI.',
        },
        {
          kind: 'code',
          id: 'm7l1s3',
          title: 'Задача: контракт API логина',
          mode: 'pw',
          page: 'api',
          brief: `
<b>Тикет QA-4515:</b> «Проверить контракт POST /api/login».

Один тест, четыре проверки:
1. <b>Валидные</b> учётные данные (student / qwerty123) → статус <code>200</code>, тело содержит <code>ok: true</code> и непустой <code>token</code>
2. <b>Невалидные</b> (student / wrong) → статус <code>401</code>, тело содержит <code>error: 'Invalid credentials'</code>

Всё в одном тесте, оба запроса через <code>request</code>. Заметь: без браузера — это лет на 10 быстрее.`,
          starter: `import { test, expect } from '@playwright/test'

test('login API contract', async ({ request }) => {
  // valid creds → 200, ok: true, token truthy
  // invalid creds → 401, error: 'Invalid credentials'
})`,
          solution: `import { test, expect } from '@playwright/test'

test('login API contract', async ({ request }) => {
  const okRes = await request.post('/api/login', {
    data: { username: 'student', password: 'qwerty123' },
  })
  expect(okRes.status()).toBe(200)
  const okBody = await okRes.json()
  expect(okBody.ok).toBe(true)
  expect(okBody.token).toBeTruthy()

  const badRes = await request.post('/api/login', {
    data: { username: 'student', password: 'wrong' },
  })
  expect(badRes.status()).toBe(401)
  const badBody = await badRes.json()
  expect(badBody.error).toBe('Invalid credentials')
})`,
          hints: [
            'POST с телом: request.post("/api/login", { data: {...} })',
            'Статус: res.status() === 200 → expect(...).toBe(200)',
            'Тело: const body = await res.json()',
            'Токен не пустой: expect(body.token).toBeTruthy()',
          ],
        },
      ],
    },
    {
      id: 'm7l2',
      title: 'BOSS: API × UI перекрёстная проверка',
      icon: '⚔️',
      steps: [
        {
          kind: 'code',
          id: 'm7l2s1',
          title: '⚔️ BOSS: API и UI показывают одно и то же',
          mode: 'pw',
          page: '/shop.html',
          brief: `
<b>Тикет QA-4516:</b> «Верифицировать, что витрина магазина отображает данные, идентичные API. Проверять все товары».

Напиши тест, который:
1. Через <code>request</code> получает <code>GET /api/products</code>
2. Открывает <code>/shop.html</code> (UI)
3. Для <b>каждого</b> товара из API проверяет в UI: имя в строке таблицы, цена с форматированием (<code>1 200 ₽</code> — с пробелом-разделителем тысяч), остаток

Цены в API — числа (<code>1200</code>), в UI — строки с разделителями (<code>1 200 ₽</code>). Форматирование: <code>price.toLocaleString('ru-RU')</code> + <code>' ₽'</code>.

Подумай сам: где цикл, где локатор строки, что проверять. Это последнее задание перед экзаменом — веди себя как Middle.`,
          starter: `import { test, expect } from '@playwright/test'

test('shop UI matches API data', async ({ request, page }) => {
  // 1. GET /api/products
  // 2. goto /shop.html
  // 3. for each product: assert name, price "1 200 ₽", stock in UI row
})`,
          solution: `import { test, expect } from '@playwright/test'

test('shop UI matches API data', async ({ request, page }) => {
  const res = await request.get('/api/products')
  expect(res.status()).toBe(200)
  const { products } = await res.json()

  await page.goto('/shop.html')

  for (const p of products) {
    const row = page.locator('tr', { hasText: p.name })
    await expect(row).toBeVisible()
    await expect(row).toContainText(p.price.toLocaleString('ru-RU') + ' ₽')
    await expect(row.locator('.stock')).toHaveText(String(p.stock))
  }
})`,
          hints: [
            'Массив из API: const { products } = await res.json()',
            'Цикл по товарам: for (const p of products) { ... }',
            'Строка товара: page.locator("tr", { hasText: p.name })',
            'Цена в UI: p.price.toLocaleString("ru-RU") + " ₽" → 1 200 ₽',
            'Остаток: row.locator(".stock") → toHaveText(String(p.stock))',
          ],
        },
      ],
    },
  ],
}

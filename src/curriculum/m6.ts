import { Module } from './types'

// ═══════════════════════════════════════════════════════════════
//  МОДУЛЬ 6 — Фикстуры и хуки
// ═══════════════════════════════════════════════════════════════

export const m6: Module = {
  id: 'm6',
  title: 'Хуки и фикстуры',
  subtitle: 'describe, beforeEach, кастомные фикстуры — организация набора тестов',
  icon: '🔗',
  rank: 'junior-plus',
  lessons: [
    {
      id: 'm6l1',
      title: 'Группы и хуки',
      icon: '🪝',
      steps: [
        {
          kind: 'theory',
          id: 'm6l1s1',
          title: 'describe и beforeEach',
          html: `
<p>Тесты живут в группах. Хуки выполняются до/после каждого теста (или группы).</p>

<pre><code class="language-ts">import { test, expect } from '@playwright/test'

// describe — логическая группа (в отчёте будет сворачиваться):
test.describe('Todo app', () => {

  // выполняется ПЕРЕД КАЖДЫМ тестом группы:
  test.beforeEach(async ({ page }) => {
    await page.goto('/todo.html')
    await page.getByPlaceholder('Новая задача...').fill('Seed task')
    await page.getByRole('button', { name: 'Add' }).click()
  })

  test('can complete a task', async ({ page }) => {
    // seed-данные уже подготовлены beforeEach
    await page.getByRole('checkbox').first().check()
    await expect(page.locator('#counter')).toHaveText('0')
  })

  test('can delete a task', async ({ page }) => {
    await page.getByRole('button', { name: 'Delete' }).first().click()
    await expect(page.locator('#task-list li')).toHaveCount(0)
  })
})</code></pre>

<h3>Виды хуков</h3>
<pre><code class="language-ts">test.beforeEach(...)   // перед каждым тестом
test.afterEach(...)    // после каждого (чистка, скриншоты)
test.beforeAll(...)    // один раз перед ВСЕЙ группой (тяжёлые фикстуры)
test.afterAll(...)     // один раз после группы</code></pre>

<div class="callout">🔑 <b>Главное правило:</b> каждый тест должен начинаться в <b>известном состоянии</b> и не зависеть от соседей. beforeEach создаёт своё состояние, тест его ломает — следующему тесту всё равно. Это называется <b>изоляция тестов</b>, и она спрашивается на собесах постоянно: «почему нельзя делить состояние между тестами?» — потому что порядок выполнения не гарантирован, и падение одного теста не должно валить остальные.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm6l1s2',
          question: 'Тесту нужны 3 подготовительных действия перед каждым тестом в группе. Куда их положить?',
          options: [
            'Скопировать в начало каждого теста',
            'test.beforeEach внутри test.describe',
            'test.beforeAll',
            'В конструктор LoginPage',
          ],
          correct: 1,
          explain: 'beforeEach выполняется перед каждым тестом — ровно то, что нужно. beforeAll выполняется один раз: состояние между тестами «протекает» — нарушается изоляция.',
        },
        {
          kind: 'code',
          id: 'm6l1s3',
          title: 'Задача: набор тестов с seed-данными',
          mode: 'pw',
          page: '/todo.html',
          brief: `
<b>Тикет QA-4511:</b> «Покрыть todo-лист тестами. Подготовка данных — через beforeEach, без копипасты».

Напиши <code>test.describe('Todo', ...)</code> с <code>beforeEach</code>: открывает <code>/todo.html</code> и добавляет задачу <code>Learn fixtures</code>.

Три теста в группе:
1. <code>'task is added'</code> — в списке есть <code>Learn fixtures</code>, счётчик = 1
2. <code>'task can be completed'</code> — отметить чекбокс → счётчик = 0
3. <code>'task can be deleted'</code> — удалить (Delete) → список пуст (toHaveCount(0))

Убедись, что хук один, а не три копипасты.`,
          starter: `import { test, expect } from '@playwright/test'

test.describe('Todo', () => {
  // beforeEach: goto /todo.html, add task "Learn fixtures"

  test('task is added', async ({ page }) => {
    // assert
  })

  test('task can be completed', async ({ page }) => {
    // check first checkbox → counter = 0
  })

  test('task can be deleted', async ({ page }) => {
    // click first Delete → list empty
  })
})`,
          solution: `import { test, expect } from '@playwright/test'

test.describe('Todo', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/todo.html')
    await page.getByPlaceholder('Новая задача...').fill('Learn fixtures')
    await page.getByRole('button', { name: 'Add' }).click()
  })

  test('task is added', async ({ page }) => {
    await expect(page.locator('#task-list li')).toHaveCount(1)
    await expect(page.getByText('Learn fixtures')).toBeVisible()
    await expect(page.locator('#counter')).toHaveText('1')
  })

  test('task can be completed', async ({ page }) => {
    await page.getByRole('checkbox').first().check()
    await expect(page.locator('#counter')).toHaveText('0')
  })

  test('task can be deleted', async ({ page }) => {
    await page.getByRole('button', { name: 'Delete' }).first().click()
    await expect(page.locator('#task-list li')).toHaveCount(0)
  })
})`,
          hints: [
            'beforeEach обязателен ДО объявления тестов в describe (технически можно после, но так читают все)',
            'Чекбокс первый: page.getByRole("checkbox").first().check()',
            'Пустой список: await expect(page.locator("#task-list li")).toHaveCount(0)',
          ],
        },
      ],
    },
    {
      id: 'm6l2',
      title: 'BOSS: почини флейкующий набор',
      icon: '🩹',
      steps: [
        {
          kind: 'code',
          id: 'm6l2s1',
          title: '🩹 BOSS: реакт на чужой код',
          mode: 'pw',
          page: '/login.html',
          brief: `
<b>Тикет QA-4512:</b> «Стажёр написал набор тестов логина. Набор флейкует и содержит анти-паттерны. Исправь, не меняя смысл тестов».

Что не так в коде ниже (найди ВСЕ проблемы и почини):
1. ❌ <code>waitForTimeout(800)</code> — сон вместо ожидания условия
2. ❌ Локаторы продублированы копипастой в каждом тесте (нет переиспользования)
3. ❌ Общий шаг (открытие страницы) повторяется
4. ❌ Названия тестов не по делу (<code>test1</code>, <code>test2</code>)

Требования: автоожидания вместо слипов, осмысленные имена, минимум дублей (хук или локальные константы — на твой вкус). Смысл проверок сохранить: валидный логин — успех; невалидный — ошибка.`,
          starter: `import { test, expect } from '@playwright/test'

// ❌ Сломано стажёром — почини всё
test('test1', async ({ page }) => {
  await page.goto('/login.html')
  await page.locator('#username').fill('student')
  await page.locator('#password').fill('qwerty123')
  await page.locator('#login-btn').click()
  await page.waitForTimeout(800)
  const success = page.locator('#success-msg')
  if (await success.isVisible()) {
    console.log('login works')
  }
})

test('test2', async ({ page }) => {
  await page.goto('/login.html')
  await page.locator('#username').fill('student')
  await page.locator('#password').fill('bad')
  await page.locator('#login-btn').click()
  await page.waitForTimeout(800)
  expect(await page.locator('#error-msg').innerText()).toContain('Неверный')
})

test('test3', async ({ page }) => {
  await page.goto('/login.html')
  await page.locator('#username').fill('student')
  await page.locator('#password').fill('qwerty123')
  await page.locator('#login-btn').click()
  await page.waitForTimeout(800)
  expect(await page.locator('#success-msg').innerText()).toContain('Успешный')
})`,
          solution: `import { test, expect, Page } from '@playwright/test'

const fillUsername = async (page: Page): Promise<void> => {
  await page.goto('/login.html')
  await page.getByRole('textbox', { name: 'Username' }).fill('student')
}

test('successful login shows welcome message', async ({ page }) => {
  await fillUsername(page)
  await page.getByRole('textbox', { name: 'Password' }).fill('qwerty123')
  await page.getByRole('button', { name: 'Sign in' }).click()

  await expect(page.locator('#success-msg')).toContainText('Успешный')
})

test('wrong password shows error message', async ({ page }) => {
  await fillUsername(page)
  await page.getByRole('textbox', { name: 'Password' }).fill('bad')
  await page.getByRole('button', { name: 'Sign in' }).click()

  await expect(page.locator('#error-msg')).toContainText('Неверный')
})

test('empty username does not log in', async ({ page }) => {
  await page.goto('/login.html')
  await page.getByRole('textbox', { name: 'Password' }).fill('qwerty123')
  await page.getByRole('button', { name: 'Sign in' }).click()

  await expect(page.locator('#success-msg')).toBeHidden()
})`,
          hints: [
            'waitForTimeout(800) → await expect(...).toContainText(...) — expect сам дождётся',
            'isVisible() + if — анти-паттерн: проверка без ретрая. Используй await expect(...).toBeVisible()',
            'innerText() без await тоже баг: expect(await ...) — но правильнее ожидания-утверждения',
            'Тест «test1» вообще не был тестом: console.log ничего не проверяет',
          ],
        },
      ],
    },
    // ─────────────────────────── Урок 3
    {
      id: 'm6l3',
      title: 'Авторизация: сессии и фикстуры',
      icon: '🔑',
      steps: [
        {
          kind: 'theory',
          id: 'm6l3s1',
          title: 'storageState: один логин на весь набор',
          html: `
<p>Каждый тест, который логинится через UI, тратит 3–5 секунд и хрупок. Правильное решение — <b>авторизоваться один раз и переиспользовать сессию</b>.</p>

<h3>Где живёт сессия</h3>
<p>После логина браузер хранит аутентификацию в <b>cookies</b> и <b>localStorage</b>. Playwright умеет сохранять их в JSON-файл — <code>storageState</code>:</p>

<pre><code class="language-ts">// 1. Залогиниться и сохранить состояние:
const state = await page.context().storageState()
fs.writeFileSync('auth.json', JSON.stringify(state))

// 2. Все следующие контексты стартуют УЖЕ залогиненными:
const ctx = await browser.newContext({ storageState: 'auth.json' })
const page = await ctx.newPage()
await page.goto('/dashboard.html')   // сразу кабинет, без логина!</code></pre>

<h3>Кастомная фикстура: authedPage</h3>
<p><code>test.extend</code> позволяет создать <b>свою фикстуру</b> — «страницу, которая уже залогинена». Тест просто запрашивает её:</p>

<pre><code class="language-ts">import { test as base, expect, Page } from '@playwright/test'

const test = base.extend&lt;{ authedPage: Page }&gt;({
  authedPage: async ({ browser }, use) =&gt; {
    const ctx = await browser.newContext()
    const page = await ctx.newPage()
    await page.goto('/login.html')
    await page.getByRole('textbox', { name: 'Username' }).fill('student')
    await page.getByRole('textbox', { name: 'Password' }).fill('qwerty123')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.getByText('Успешный вход!')).toBeVisible()

    await use(page)          // отдаём готовую страницу тесту

    await ctx.close()        // уборка после теста
  },
})

// Тесты читаются как одна строка:
test('dashboard shows user', async ({ authedPage }) =&gt; {
  await authedPage.goto('/dashboard.html')
  await expect(authedPage.getByText('Welcome, student')).toBeVisible()
})</code></pre>

<h3>fixture vs beforeEach</h3>
<ul>
  <li><b>Фикстура</b> — типизированная, ленивая (создаётся только если тест её запросил), имя говорит о смысле</li>
  <li><b>beforeEach</b> — выполняется для всех тестов группы, даже если половине не нужна авторизация</li>
  <li>В зрелых фреймворках 90% подготовки — фикстуры, и на собесах это правильный ответ на «как организовать логин»</li>
</ul>

<div class="callout">🔑 <b>Практика продакшена:</b> логин делают ОДИН раз в <code>worker-scope</code> фикстуре через API (быстрее UI), сохраняют <code>storageState</code> в файл, и все тесты стартуют из него. 20 тестов × 4 сек логина = 80 секунд экономии на каждый прогон.</div>

<p>Для практики: на полигоне после успешного логина создаётся сессия в <code>localStorage</code>, а <a href="/playground/dashboard.html" target="_blank">dashboard.html</a> показывает кабинет только залогиненным.</p>
`,
        },
        {
          kind: 'quiz',
          id: 'm6l3s2',
          question: 'Чем кастомная фикстура (test.extend) лучше beforeEach для авторизации?',
          options: [
            'Фикстура работает быстрее браузера',
            'Фикстура типизирована, создаётся лениво (только когда тест её запросил) и имеет осмысленное имя',
            'beforeEach нельзя использовать для логина',
            'Разницы нет, это синонимы',
          ],
          correct: 1,
          explain: 'Три плюса фикстуры: типизация (authedPage: Page), ленивость (тесты без авторизации её не создают) и читаемость (async ({ authedPage }) => ... говорит сама за себя).',
        },
        {
          kind: 'quiz',
          id: 'm6l3s3',
          question: 'Что содержит storageState?',
          options: [
            'Скриншоты страниц',
            'Cookies и localStorage — ровно то, чем браузер «помнит» аутентификацию',
            'Код тестов',
            'Скриншот + HTML страницы',
          ],
          correct: 1,
          explain: 'storageState — это JSON со storage (cookies + origins/localStorage). Новый контекст с этим файлом стартует в том же «состоянии входа».',
        },
        {
          kind: 'code',
          id: 'm6l3s4',
          title: 'Задача: фикстура authedPage',
          mode: 'pw',
          page: '/dashboard.html',
          brief: `
<b>Тикет QA-4530:</b> «Убрать повторяющиеся логины из тестов. Нужна фикстура authedPage».

Напиши кастомную фикстуру через <code>base.extend</code>:

1. Фикстура <code>authedPage</code> создаёт <b>новый контекст и страницу</b>, логинится (<code>student / qwerty123</code> на <code>/login.html</code>), дожидается успеха и отдаёт страницу в <code>use(page)</code>, после — закрывает контекст
2. Тест 1: <code>'dashboard shows user'</code> — через <code>authedPage</code> открыть <code>/dashboard.html</code>, проверить текст <code>Welcome, student</code>
3. Тест 2: <code>'anonymous user is redirected'</code> — обычной страницей (без логина!) открыть <code>/dashboard.html</code>, проверить, что нас вернуло на логин (URL содержит <code>login.html</code>)

Полигон: после логина создаётся сессия в localStorage, <a href="/playground/dashboard.html" target="_blank">dashboard.html</a> без неё редиректит на логин.`,
          starter: `import { test as base, expect, Page } from '@playwright/test'

// ═══ Твоя фикстура ═══
const test = base.extend<{ authedPage: Page }>({
  authedPage: async ({ browser }, use) => {
    // создать контекст + страницу, залогиниться, use(page), закрыть контекст
  },
})

test('dashboard shows user', async ({ authedPage }) => {
  // открыть /dashboard.html, ожидай 'Welcome, student'
})

test('anonymous user is redirected', async ({ page }) => {
  // БЕЗ логина открыть /dashboard.html — нас вернёт на логин
  // проверь: page.url() содержит 'login.html'
})`,
          solution: `import { test as base, expect, Page } from '@playwright/test'

const test = base.extend<{ authedPage: Page }>({
  authedPage: async ({ browser }, use) => {
    const ctx = await browser.newContext()
    const page = await ctx.newPage()
    await page.goto('/login.html')
    await page.getByRole('textbox', { name: 'Username' }).fill('student')
    await page.getByRole('textbox', { name: 'Password' }).fill('qwerty123')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.getByText('Успешный вход!')).toBeVisible()

    await use(page)
    await ctx.close()
  },
})

test('dashboard shows user', async ({ authedPage }) => {
  await authedPage.goto('/dashboard.html')
  await expect(authedPage.getByText('Welcome, student')).toBeVisible()
})

test('anonymous user is redirected', async ({ page }) => {
  await page.goto('/dashboard.html')
  await expect(page).toHaveURL(/login\\.html/)
})`,
          hints: [
            'Схема фикстуры: создать ctx и страницу → залогиниться → await use(page) → await ctx.close()',
            'Дождись сообщения об успехе ДО use(page) — иначе страница ещё не залогинена',
            'Анонимный кейс: обычная page без логина, goto dashboard → редирект; URL проверяется toHaveURL(/login\\.html/)',
          ],
        },
      ],
    },
  ],
}

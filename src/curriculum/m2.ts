import { Module } from './types'

// ═══════════════════════════════════════════════════════════════
//  МОДУЛЬ 2 — Playwright Starter
// ═══════════════════════════════════════════════════════════════

export const m2: Module = {
  id: 'm2',
  title: 'Playwright: первые тесты',
  subtitle: 'Структура теста, локаторы, действия, assertions, auto-waiting',
  icon: '🎭',
  rank: 'novice',
  lessons: [
    // ─────────────────────────── Урок 1
    {
      id: 'm2l1',
      title: 'Твой первый тест',
      icon: '🥇',
      steps: [
        {
          kind: 'theory',
          id: 'm2l1s1',
          title: 'Анатомия теста',
          html: `
<p>Playwright-тест — это функция <code>test()</code>, внутри которой ты управляешь браузером. Браузер будет открыт <b>автоматически</b> — не нужно ничего запускать руками (как ты делал в Selenium с WebDriver).</p>

<pre><code class="language-ts">import { test, expect } from '@playwright/test'

test('проверка заголовка страницы логина', async ({ page }) => {
  // page — готовый объект браузера, Playwright сам его создал

  await page.goto('/login.html')        // переход на страницу
  // baseURL из конфига уже подставлен — пишем только путь

  await expect(page).toHaveTitle('QA Playground — Login')
})</code></pre>

<h3>Из чего состоит любой тест</h3>
<ul>
  <li><code>test('название', async ({ page }) => {...})</code> — объявление</li>
  <li><code>page</code> — «руки» теста: открывает страницы, кликает, вводит текст</li>
  <li><code>expect()</code> — проверки (assertions). Если проверка провалена — тест красный</li>
  <li><code>await</code> — перед каждым действием: дождись результат</li>
</ul>

<h3>В твоём тренажёре</h3>
<p>Ты пишешь тест в редакторе справа. «Run» — код реально выполняется в Chromium против <b>учебного полигона</b> (мини-сайт: логин, todo-лист, формы, таблица, магазин). Ссылки на страницы полигона — в шапке урока, открывай и изучай, как живой пользователь.</p>

<div class="callout">💡 <b>baseURL</b>: в конфиге тренажёра уже прописан адрес полигона, поэтому везде пишем относительные пути: <code>page.goto('/login.html')</code>.</div>
`,
        },
        {
          kind: 'theory',
          id: 'm2l1s1b',
          title: 'Под капотом: браузеры, контексты и скорость',
          html: `
<p>Прежде чем писать дальше — важно понимать, <b>что именно происходит</b>, когда ты жмёшь Run. Это спросят на собесе почти наверняка.</p>

<h3>Как Playwright управляет браузером</h3>
<p>Playwright общается с Chromium напрямую по <b>CDP (Chrome DevTools Protocol)</b> — тому же протоколу, что использует DevTools, когда ты жмёшь F12. Никакого «посредника».</p>

<pre><code class="language-ts">// Selenium (старая школа):
// Тест → HTTP → chromedriver.exe → браузер   (медленно, хрупко)

// Playwright:
// Тест → CDP → браузер   (быстро, надёжно)</code></pre>

<h3>Иерархия: Browser → Context → Page</h3>
<pre><code class="language-ts">browser    // сам Chromium (процесс)
 └─ context   // «инкогнито-режим»: свои cookies, localStorage, кэш
     └─ page     // вкладка</code></pre>

<p>Каждый тест получает <b>свежий context</b> — это как открывать новое окно инкогнито. Cookies прошлых тестов не «протекают». Поэтому тесты изолированы бесплатно: за изоляцию, которую в Selenium добивались рестартами браузера, Playwright платит миллисекундами.</p>

<div class="callout">🔑 <b>На собесе:</b> «Почему тесты Playwright изолированы?» — «Каждый тест работает в собственном BrowserContext: отдельные cookies, localStorage и кэш. Полная изоляция без перезапуска браузера».</div>

<h3>Headless и не только</h3>
<ul>
  <li><b>headless</b> (по умолчанию в CI) — браузер без окна: быстрее, экономит память</li>
  <li><b>headed</b> (<code>--headed</code>) — с окном, для локальной отладки глазами</li>
  <li>Один и тот же тест идёт в обоих режимах — переключается конфигом</li>
</ul>

<h3>Почему тесты быстрые</h3>
<ul>
  <li>CDP напрямую вместо HTTP-посредника</li>
  <li>Автоожидания вместо тупых слипов — тест не «спит», а ждёт ровно столько, сколько нужно</li>
  <li>Параллельные workers: <code>npx playwright test</code> сам раскидает тесты по ядрам CPU</li>
</ul>

<p>На твоей машине (6 ядер) прогон 20 тестов займёт не 20 × 5 сек, а ~20 секунд — workers работают одновременно.</p>
`,
        },
        {
          kind: 'quiz',
          id: 'm2l1s2',
          question: 'Откуда берётся объект page в тесте?',
          options: [
            'Его нужно создать вручную через new Browser()',
            'Playwright передаёт его через фикстуру — аргумент колбэка test()',
            'Он глобальная переменная',
            'Его возвращает page.goto()',
          ],
          correct: 1,
          explain: 'page — встроенная фикстура Playwright. Раннер сам создаёт браузер + страницу и передаёт их в тест. Тебе не нужно управлять жизненным циклом браузера (это одна из главных болей Selenium).',
        },
        {
          kind: 'code',
          id: 'm2l1s3',
          title: 'Задача: открой страницу логина',
          mode: 'pw',
          page: '/login.html',
          brief: `
Напиши тест, который:

1. Открывает страницу <code>/login.html</code> полигона
2. Проверяет, что заголовок страницы (title) — <code>'QA Playground — Login'</code>
3. Проверяет, что кнопка <code>Sign in</code> видима на странице

Перед запуском открой полигон: <a href="/playground/login.html" target="_blank">🔗 login.html</a> — посмотри на кнопку и заголовок вкладки.`,
          starter: `import { test, expect } from '@playwright/test'

test('login page loads', async ({ page }) => {
  // 1. Открой страницу /login.html
  // 2. Проверь title через expect(page).toHaveTitle(...)
  // 3. Проверь, что кнопка Sign in видима: expect(locator).toBeVisible()
})`,
          solution: `import { test, expect } from '@playwright/test'

test('login page loads', async ({ page }) => {
  await page.goto('/login.html')
  await expect(page).toHaveTitle('QA Playground — Login')
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
})`,
          hints: [
            'page.goto("/login.html") — не забудь await',
            'Заголовок вкладки: await expect(page).toHaveTitle("QA Playground — Login")',
            'Кнопка: page.getByRole("button", { name: "Sign in" }) — проверь .toBeVisible()',
          ],
        },
      ],
    },
    // ─────────────────────────── Урок 2
    {
      id: 'm2l2',
      title: 'Локаторы: находим элементы',
      icon: '📍',
      steps: [
        {
          kind: 'theory',
          id: 'm2l2s1',
          title: 'getByRole — главный способ',
          html: `
<p>Локатор — это «адрес» элемента на странице. От него зависит стабильность тестов. Playwright предлагает <b>семейство getBy*</b> — они ищут так, как видит элемент человек.</p>

<h3>Иерархия: от лучшего к худшему</h3>
<pre><code class="language-ts">// 1. РОЛЬ + ИМЯ — золотой стандарт:
page.getByRole('button', { name: 'Sign in' })
page.getByRole('textbox', { name: 'Username' })
page.getByRole('link', { name: 'Todo' })
page.getByRole('checkbox', { name: 'Запомнить меня' })
page.getByRole('heading', { name: 'Вход в систему' })

// 2. LABEL / PLACEHOLDER — для полей ввода:
page.getByLabel('Полное имя')           // по <label for="...">
page.getByPlaceholder('Новая задача...')

// 3. ТЕКСТ — для любых элементов с текстом:
page.getByText('✅ Успешный вход!')

// 4. АЙДИ (тоже валидно, если id семантичный):
page.locator('#username')   // CSS-селектор

// ❌ ХУДШЕЕ: XPath и классы — хрупкие, ломаются от вёрстки:
page.locator('.btn.btn-primary.mt-4 > span')  // так НЕ надо</code></pre>

<h3>Почему getByRole лучше?</h3>
<ul>
  <li><b>Стабильность</b>: роли не меняются при смене CSS</li>
  <li><b>Доступность</b>: если getByRole находит — скринридеры тоже найдут. Тестируешь a11y бесплатно</li>
  <li><b>Читаемость</b>: тест читается как поведение пользователя</li>
</ul>

<div class="callout">💡 Проверь себя: открой <a href="/playground/login.html" target="_blank">login.html</a> и найди глазами: где кнопка Sign in? Где поле Username? Теперь представь, что ты описываешь их словами — это и есть локаторы.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm2l2s2',
          question: 'Какой локатор самый устойчивый к изменениям вёрстки?',
          options: [
            "page.locator('.btn-primary > span.text')",
            "page.getByRole('button', { name: 'Sign in' })",
            "page.locator('/html/body/div/div[2]/form/button')",
            "page.locator('#btn-submit-v2-final')",
          ],
          correct: 1,
          explain: 'CSS-классы и XPath ломаются от любого изменения вёрстки. Роли и доступные имена (accessibility name) стабильны — они привязаны к смыслу элемента, а не к стилям.',
        },
        {
          kind: 'code',
          id: 'm2l2s3',
          title: 'Задача: собери локаторы логина',
          mode: 'pw',
          page: '/login.html',
          brief: `
Собери локаторы всех элементов формы логина и проверь, что каждый находит ровно один элемент:

1. Поле <code>Username</code> (textbox)
2. Поле <code>Password</code> (textbox)
3. Кнопка <code>Sign in</code>
4. Чекбокс <code>Запомнить меня</code>

Проверка: <code>await expect(locator).toHaveCount(1)</code> — локатор находит ровно 1 элемент (не 0 и не несколько). Так тестируют качество самих локаторов.`,
          starter: `import { test, expect } from '@playwright/test'

test('login form locators are unique', async ({ page }) => {
  await page.goto('/login.html')

  const username = // собери локатор textbox "Username"
  const password = // собери локатор textbox "Password"
  const submit =   // собери локатор кнопки "Sign in"
  const remember = // собери локатор чекбокса "Запомнить меня"

  // Проверь: toHaveCount(1) для каждого
})`,
          solution: `import { test, expect } from '@playwright/test'

test('login form locators are unique', async ({ page }) => {
  await page.goto('/login.html')

  const username = page.getByRole('textbox', { name: 'Username' })
  const password = page.getByRole('textbox', { name: 'Password' })
  const submit = page.getByRole('button', { name: 'Sign in' })
  const remember = page.getByRole('checkbox', { name: 'Запомнить меня' })

  await expect(username).toHaveCount(1)
  await expect(password).toHaveCount(1)
  await expect(submit).toHaveCount(1)
  await expect(remember).toHaveCount(1)
})`,
          hints: [
            'Формула: page.getByRole("роль", { name: "имя" })',
            'Роль поля ввода — textbox, кнопки — button, чекбокса — checkbox',
            'Проверка единственности: await expect(locator).toHaveCount(1)',
          ],
        },
      ],
    },
    // ─────────────────────────── Урок 3
    {
      id: 'm2l3',
      title: 'Действия: fill, click',
      icon: '🖱️',
      steps: [
        {
          kind: 'theory',
          id: 'm2l3s1',
          title: 'Взаимодействие со страницей',
          html: `
<p>Пять действий покрывают 90% сценариев:</p>

<pre><code class="language-ts">// Ввод текста (очищает поле перед вводом):
await page.getByRole('textbox', { name: 'Username' }).fill('student')

// Клик:
await page.getByRole('button', { name: 'Sign in' }).click()

// Чекбокс / радио:
await page.getByRole('checkbox', { name: 'Запомнить меня' }).check()

// Выпадающий список:
await page.getByLabel('Страна').selectOption('ru')      // по value
await page.getByLabel('Страна').selectOption({ label: 'Россия' })  // по тексту

// Получение текста:
const msg = await page.getByRole('alert').textContent()</code></pre>

<h3>Цепочки: локатор → действие</h3>
<pre><code class="language-ts">// Читается как предложение: «заполни Username словом student»
await page.getByRole('textbox', { name: 'Username' }).fill('student')</code></pre>

<div class="callout">🔑 <b>Playwright сам ждёт элемент</b> перед действием: появится в DOM, станет видимым, стабильным, кликабельным. Никаких Thread.sleep из Selenium! Это называется <b>auto-waiting</b>.</div>

<h3>Задание на подумать</h3>
<p>Открой <a href="/playground/login.html" target="_blank">login.html</a>, залогинься руками: <code>student / qwerty123</code>. Обрати внимание: после клика показывается сообщение об успехе — его и будем проверять в задаче.</p>
`,
        },
        {
          kind: 'quiz',
          id: 'm2l3s2',
          question: 'Playwright кликает по кнопке, которая появляется через 3 секунды. Что будет?',
          options: [
            'Тест упадёт с TimeoutError — кнопки нет',
            'Playwright подождёт появления кнопки (по умолчанию до 30 сек) и кликнет',
            'Клик пропустится молча',
            'Нужно вручную написать sleep(3000)',
          ],
          correct: 1,
          explain: 'Auto-waiting: перед каждым действием Playwright ждёт, пока элемент появится и станет готовым. Слипы не нужны — это главное преимущество перед Selenium.',
        },
        {
          kind: 'code',
          id: 'm2l3s3',
          title: 'Задача: успешный логин',
          mode: 'pw',
          page: '/login.html',
          brief: `
Классический <b>positive scenario</b> — happy path логина:

1. Открой <code>/login.html</code>
2. Заполни Username: <code>student</code>
3. Заполни Password: <code>qwerty123</code>
4. Кликни <code>Sign in</code>
5. Проверь, что видимо сообщение <code>Успешный вход!</code> (текст начинается с ✅)

Кнопка на 800ms меняется на «Checking...» — Playwright сам дождётся результата, это и есть автоожидание в деле.`,
          starter: `import { test, expect } from '@playwright/test'

test('successful login', async ({ page }) => {
  await page.goto('/login.html')

  // fill username, fill password, click Sign in
  // then: expect success message to be visible
})`,
          solution: `import { test, expect } from '@playwright/test'

test('successful login', async ({ page }) => {
  await page.goto('/login.html')

  await page.getByRole('textbox', { name: 'Username' }).fill('student')
  await page.getByRole('textbox', { name: 'Password' }).fill('qwerty123')
  await page.getByRole('button', { name: 'Sign in' }).click()

  await expect(page.getByText('Успешный вход!')).toBeVisible()
})`,
          hints: [
            'await page.getByRole("textbox", { name: "Username" }).fill("student")',
            'Пароль: qwerty123',
            'Сообщение содержит текст "Успешный вход!" — getByText находит по подстроке',
            'Финал: await expect(page.getByText("Успешный вход!")).toBeVisible()',
          ],
        },
      ],
    },
    // ─────────────────────────── Урок 4
    {
      id: 'm2l4',
      title: 'Assertions: проверки',
      icon: '✅',
      steps: [
        {
          kind: 'theory',
          id: 'm2l4s1',
          title: 'expect: тест без проверок не тест',
          html: `
<p>Тест без assertions — это просто «покликать». Проверка превращает действия в <b>тест</b>.</p>

<h3>Проверки состояния элемента (Web-First Assertions)</h3>
<pre><code class="language-ts">const msg = page.getByText('Успешный вход!')

await expect(msg).toBeVisible()          // виден
await expect(msg).toBeHidden()           // скрыт
await expect(msg).toBeEnabled()          // активен (не disabled)
await expect(msg).toHaveText('Точный текст')       // точное совпадение
await expect(msg).toContainText('Успешный')        // содержит подстроку
await expect(msg).toHaveValue('student')           // для input
await expect(msg).toHaveCount(1)                   // сколько элементов нашлось</code></pre>

<h3>Проверки страницы</h3>
<pre><code class="language-ts">await expect(page).toHaveTitle('QA Playground — Login')
await expect(page).toHaveURL(/login/)     // regex тоже работает</code></pre>

<h3>Soft vs Hard</h3>
<pre><code class="language-ts">// Hard (по умолчанию): провалилась — тест сразу упал
await expect(msg).toBeVisible()

// Soft: зафиксирует провал, но тест продолжится (полезно собрать все ошибки сразу):
await expect.soft(msg).toBeVisible()</code></pre>

<div class="callout">🔑 <b>Все expect — с await.</b> Web-assertions не просто проверяют раз — они <b>ждут</b> выполнения условия (по умолчанию 5 сек). Элемент появляется через 2 сек после клика? expect сам подождёт. Это решает главную боль Selenium — race conditions.</div>
`,
        },
        {
          kind: 'theory',
          id: 'm2l4s1b',
          title: 'Стратегия проверок: что и сколько',
          html: `
<p>Написать тест — легко. Написать тест, который <b>ловит баги и не отваливается от ерунды</b> — навык. Вот система.</p>

<h3>Тест = одна логическая цель</h3>
<p>Хороший тест проверяет <b>один сценарий</b>: «валидный логин работает». Не «логин + тудушка + магазин» — когда упадёт, ты не поймёшь, что сломалось.</p>

<h3>Сколько проверок?</h3>
<ul>
  <li><b>3–7 assertions</b> на тест — здоровая норма</li>
  <li>Проверяй <b>результат для пользователя</b>, а не техническую внутренность: не «div изменил класс», а «появилось сообщение об успехе»</li>
  <li>Каждая проверка должна отвечать на вопрос: «что если это сломается — юзер заметит?» Если нет — выкинь проверку</li>
</ul>

<h3>Приоритет проверок</h3>
<pre><code class="language-ts">// 1. КРИТИЧНО — то, ради чего тест существует:
await expect(page.getByText('Успешный вход!')).toBeVisible()

// 2. ВАЖНО — побочные эффекты, видимые юзеру:
await expect(page).toHaveURL(/.*dashboard/)

// 3. МУСОР — хрупкая привязка к вёрстке (не пиши так):
await expect(page.locator('.btn-primary.mt-4')).toHaveCSS('margin-left', '12px')</code></pre>

<h3>Smoke vs Regression</h3>
<ul>
  <li><b>Smoke</b> (5–10 мин): «система вообще жива?» — логин, главная страница, ключевой флоу. Гоняется на каждый деплой</li>
  <li><b>Regression</b> (часы): всё приложение целиком. Гоняется перед релизом и ночью</li>
</ul>

<div class="callout">🔑 <b>Правило точки отказа:</b> тест должен упасть ровно там, где сломалась функциональность. Если тест падает из-за переименования CSS-класса, а фича работает — тест плохой, не фича.</div>

<div class="callout">💡 <b>Вопрос для самопроверки:</b> «если удалить мою проверку №3 — какие баги я перестану ловить?» Не можешь ответить — удаляй.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm2l4s2',
          question: 'Элемент с текстом появляется через 2 секунды после клика. Как проверить его появление надёжно?',
          options: [
            'await page.waitForTimeout(3000) затем toBeVisible()',
            'await expect(page.getByText("...")).toBeVisible() — он сам дождётся',
            'try/catch вокруг toBeVisible()',
            'Сделать элемент видимым через JS-инъекцию',
          ],
          correct: 1,
          explain: 'Web-first assertions ретраят проверку до 5 секунд по умолчанию. waitForTimeout — это анти-паттерн: лишние 3 сек в успешном сценарии и ненадёжно при медленной машине.',
        },
        {
          kind: 'code',
          id: 'm2l4s3',
          title: 'Задача: негативный логин',
          mode: 'pw',
          page: '/login.html',
          brief: `
<b>Negative scenario</b> — проверяем, что система отказывает в доступе:

1. Открой <code>/login.html</code>
2. Введи <code>student</code> / <code>wrongpass</code>
3. Кликни <code>Sign in</code>
4. Проверь:
   - сообщение об ошибке <b>видимо</b> (toContainText: 'Неверный логин или пароль')
   - сообщение об успехе <b>НЕ видимо</b> (toBeHidden или not.toBeNull → используй toHaveCount(0))

Так проверяются обе стороны медали: ошибка появилась, успех не появился.`,
          starter: `import { test, expect } from '@playwright/test'

test('wrong password shows error', async ({ page }) => {
  await page.goto('/login.html')

  // wrong creds → click → error visible AND success hidden
})`,
          solution: `import { test, expect } from '@playwright/test'

test('wrong password shows error', async ({ page }) => {
  await page.goto('/login.html')

  await page.getByRole('textbox', { name: 'Username' }).fill('student')
  await page.getByRole('textbox', { name: 'Password' }).fill('wrongpass')
  await page.getByRole('button', { name: 'Sign in' }).click()

  await expect(page.getByText('Неверный логин или пароль')).toBeVisible()
  await expect(page.getByText('Успешный вход!')).toHaveCount(0)
})`,
          hints: [
            'Пароль неправильный: wrongpass',
            'Ошибка: await expect(page.getByText("Неверный логин или пароль")).toBeVisible()',
            'Успех не должен появиться: toHaveCount(0) или toBeHidden()',
          ],
        },
      ],
    },
    // ─────────────────────────── Урок 5
    {
      id: 'm2l5',
      title: 'Автоожидание на практике',
      icon: '⏱️',
      steps: [
        {
          kind: 'theory',
          id: 'm2l5s1',
          title: 'Динамические элементы: когда ждать мало',
          html: `
<p>Автоожидание покрывает большинство случаев, но бывают трюки:</p>

<h3>1. Действие уже ждёт</h3>
<pre><code class="language-ts">// Кнопка появится через 3 секунды — click сам дождётся:
await page.getByRole('button', { name: 'Нажми меня быстро!' }).click()</code></pre>

<h3>2. Проверка тоже ждёт</h3>
<pre><code class="language-ts">await expect(page.getByText('Ты успел!')).toBeVisible()</code></pre>

<h3>3. Ручное ожидание — только если иначе никак</h3>
<pre><code class="language-ts">// Ждать, пока элемент исчезнет (например, спиннер загрузки):
await page.locator('.spinner').waitFor({ state: 'hidden' })

// Ждать URL после редиректа:
await page.waitForURL('/dashboard')</code></pre>

<div class="callout warn">🚫 <b>Анти-паттерны, за которые бьют по рукам на код-ревью:</b><br>
<code>page.waitForTimeout(5000)</code> — «поспать и надеяться». Ломается на медленной машине, тормозит на быстрой.<br>
Правило: жди <b>условие</b>, а не <b>время</b>.</div>

<h3>Полигон</h3>
<p>Открой <a href="/playground/dynamic.html" target="_blank">dynamic.html</a> — там кнопка появляется через 3 секунды после клика. Проверим, что Playwright справится сам.</p>
`,
        },
        {
          kind: 'quiz',
          id: 'm2l5s2',
          question: 'Тест нестабилен: иногда падает на проверке всплывающего сообщения. Что делать?',
          options: [
            'Добавить waitForTimeout(5000) перед проверкой',
            'Убедиться, что проверка — Web-first assertion (await expect...), и убрать слипы',
            'Переписать тест на ручное тестирование',
            'Увеличить глобальный timeout до 5 минут',
          ],
          correct: 1,
          explain: 'Флейки почти всегда лечатся правильными ожиданиями: expect-assertions с ретраями вместо слипов. Если после этого флейк остался — только тогда копать глубже (race в приложении, сеть).',
        },
        {
          kind: 'code',
          id: 'm2l5s3',
          title: 'Задача: кнопка-молния',
          mode: 'pw',
          page: '/dynamic.html',
          brief: `
Тренируем автоожидание на динамике:

1. Открой <code>/dynamic.html</code>
2. Кликни <code>Показать скрытую кнопку</code>
3. Кликни появившуюся кнопку <code>Нажми меня быстро!</code> (появится через 3 сек — Playwright подождёт сам, слипы запрещены!)
4. Проверь, что виден текст <code>Ты успел! Кнопка нажата.</code>

Твой тест должен пройти БЕЗ единого waitForTimeout.`,
          starter: `import { test, expect } from '@playwright/test'

test('late button auto-wait', async ({ page }) => {
  await page.goto('/dynamic.html')

  // click "Показать скрытую кнопку"
  // click the late button (появится через 3s — auto-wait справится)
  // assert message visible
})`,
          solution: `import { test, expect } from '@playwright/test'

test('late button auto-wait', async ({ page }) => {
  await page.goto('/dynamic.html')

  await page.getByRole('button', { name: 'Показать скрытую кнопку' }).click()
  await page.getByRole('button', { name: 'Нажми меня быстро!' }).click()

  await expect(page.getByText('Ты успел! Кнопка нажата.')).toBeVisible()
})`,
          hints: [
            'Просто кликни обе кнопки — Playwright дождётся вторую сам',
            'await page.getByRole("button", { name: "Нажми меня быстро!" }).click()',
            'Сообщение: getByText("Ты успел! Кнопка нажата.") + toBeVisible()',
          ],
        },
      ],
    },
  ],
}

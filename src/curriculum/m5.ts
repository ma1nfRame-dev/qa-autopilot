import { Module } from './types'

// ═══════════════════════════════════════════════════════════════
//  МОДУЛЬ 5 — Page Object Model
// ═══════════════════════════════════════════════════════════════

export const m5: Module = {
  id: 'm5',
  title: 'Page Object Model',
  subtitle: 'Архитектура фреймворка, о которой спросят на каждом собесе',
  icon: '🏛️',
  rank: 'junior-plus',
  lessons: [
    {
      id: 'm5l1',
      title: 'Зачем нужен POM',
      icon: '📐',
      steps: [
        {
          kind: 'theory',
          id: 'm5l1s1',
          title: 'Проблема: копипаста умножает боль',
          html: `
<p>Вот так выглядят тесты без архитектуры — узнаёшь свои первые тесты?</p>

<pre><code class="language-ts">test('login ok', async ({ page }) => {
  await page.goto('/login.html')
  await page.getByRole('textbox', { name: 'Username' }).fill('student')
  await page.getByRole('textbox', { name: 'Password' }).fill('qwerty123')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Успешный вход!')).toBeVisible()
})

test('login bad password', async ({ page }) => {
  await page.goto('/login.html')
  await page.getByRole('textbox', { name: 'Username' }).fill('student')
  await page.getByRole('textbox', { name: 'Password' }).fill('wrong')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Неверный логин')).toBeVisible()
})</code></pre>

<p>Теперь представь: разработчики переименовали placeholder у поля пароля. Ты правишь <b>каждый</b> тест вручную. 10 тестов — 10 правок. 200 тестов — проект мёртв.</p>

<h3>Решение: Page Object</h3>
<p>Каждая страница приложения описывается <b>одним классом</b>: локаторы и действия живут в нём, тесты только вызывают методы.</p>

<pre><code class="language-ts">// pages/LoginPage.ts
import { Page, expect } from '@playwright/test'

export class LoginPage {
  private page: Page

  // локаторы — приватные поля (детали страницы не торчат в тесты)
  private username = () => this.page.getByRole('textbox', { name: 'Username' })
  private password = () => this.page.getByRole('textbox', { name: 'Password' })
  private submit = () => this.page.getByRole('button', { name: 'Sign in' })

  constructor(page: Page) {
    this.page = page
  }

  // действия — глаголы, понятные бизнесу
  async open(): Promise<void> {
    await this.page.goto('/login.html')
  }

  async login(user: string, pass: string): Promise<void> {
    await this.username().fill(user)
    await this.password().fill(pass)
    await this.submit().click()
  }

  async expectSuccess(): Promise<void> {
    await expect(this.page.getByText('Успешный вход!')).toBeVisible()
  }
}</code></pre>

<pre><code class="language-ts">// tests/login.spec.ts — тест читается как сценарий:
import { test } from '@playwright/test'
import { LoginPage } from '../pages/LoginPage'

test('successful login', async ({ page }) => {
  const loginPage = new LoginPage(page)
  await loginPage.open()
  await loginPage.login('student', 'qwerty123')
  await loginPage.expectSuccess()
})</code></pre>

<h3>Правила хорошего POM</h3>
<ul>
  <li>Класс = страница (или компонент: шапка, футер, корзина)</li>
  <li>Методы = <b>действия пользователя</b>, а не «клик по div»</li>
  <li>Локаторы приватны — тест не должен знать вёрстку</li>
  <li>Assertions можно делать в POM (<code>expectSuccess</code>) или в тесте — в проектах бывает и так и так; главное — единообразие</li>
</ul>

<div class="callout">🔑 <b>Зачем это тебе:</b> на собесах в Middle-вакансии POM спрашивают почти всегда. «Как организован твой фреймворк?» — и тут ты спокойно рассказываешь про страницы, фикстуры и слои.</div>
`,
        },
        {
          kind: 'theory',
          id: 'm5l1s1b',
          title: 'Анти-паттерны POM: как испортить фреймворк',
          html: `
<p>Знать POM мало — собес всегда упирается в «а как НЕ надо». Пять способов испортить Page Object и как их ловить.</p>

<h3>1. God Object</h3>
<p>Одна страница на 800 строк и 40 методов. Признак: класс называется <code>HomePage</code>, но содержит методы корзины, профиля и чата. Лечится <b>компонентами</b>: <code>Header</code>, <code>CartWidget</code>, <code>Pagination</code> — страницы собираются из компонентов.</p>

<h3>2. Локаторы, торчащие в тесты</h3>
<pre><code class="language-ts">// ❌ Тест знает вёрстку:
await page.locator('#login-btn').click()

// ✅ Тест знает намерение:
await loginPage.submit()</code></pre>
<p>Если в spec-файле встретился <code>locator()</code> — остановись и вынеси в POM. Публичное API страницы — только методы-действия.</p>

<h3>3. Бизнес-логика внутри POM</h3>
<pre><code class="language-ts">// ❌ POM сам считает скидку (дублирует код приложения, повторит его баги):
async getDiscountedPrice(): number { return this.price * 0.8 }

// ✅ POM читает то, что показал UI:
async displayedPrice(): Promise&lt;string&gt; {
  return (await this.priceLocator.textContent()) ?? ''
}</code></pre>

<h3>4. Скрытые assertions в каждом методе</h3>
<p>Метод <code>clickSubmitAndExpectSuccess()</code> — два действия в одном. Разделяй: действие (<code>submit()</code>) и проверку (<code>expectSuccess()</code>). Тест тогда сам решает, что и когда проверять.</p>

<h3>5. Магические переходы</h3>
<pre><code class="language-ts">// ❌ Метод логина внезапно отправляет на /dashboard:
async login() { ...; await this.page.goto('/dashboard') }

// ✅ Навигация — отдельное действие или фикстура:
await page.goto('/dashboard')   // в тесте видно, куда ушёл тест</code></pre>

<div class="callout">🔑 <b>Правило ревью:</b> открывая PR с тестами, спроси: 1) тест читается как сценарий? 2) локаторы только в POM? 3) один тест = один сценарий? 4) нет слипов? Если на все «да» — принимай.</div>

<div class="callout">💡 <b>Спор про assertions:</b> часть команд кладёт проверки в POM (<code>expectSuccess()</code>), часть держит их только в тестах. Оба подхода рабочие. Главное — <b>единообразие</b> во всём фреймворке. Твой ответ на собесе: «у нас проверки в POM-методах expect*, а критические — прямо в тестах, но стиль один на весь проект».</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm5l1s2',
          question: 'Что НЕЛЬЗЯ делать в хорошем Page Object?',
          options: [
            'Хранить локаторы элементов страницы',
            'Методы-действия вроде login() и open()',
            'Писать внутри бизнес-логику приложения (например, самому вычислять скидки и подставлять результат)',
            'Принимать Page в конструкторе',
          ],
          correct: 2,
          explain: 'POM — это про взаимодействие с UI, а не про дублирование бизнес-логики. Если тест сам «вычисляет» ожидаемый результат по логике приложения, он повторяет баги кода. Ожидания берутся из требований/спеки.',
        },
        {
          kind: 'quiz',
          id: 'm5l1s3',
          question: 'Разработчики изменили текст кнопки «Sign in» на «Log in». Сколько файлов правит команда с хорошим POM?',
          options: ['Один — LoginPage.ts', 'Все тесты логина', 'Конфиг playwright', 'Ноль, тесты сломаются сами и самоисправятся'],
          correct: 0,
          explain: 'В этом смысл POM: локаторы живут в одном месте. Меняется UI — правишь один Page Object, все тесты снова зелёные.',
        },
      ],
    },
    {
      id: 'm5l2',
      title: 'BOSS: LoginPage с нуля',
      icon: '⚔️',
      steps: [
        {
          kind: 'code',
          id: 'm5l2s1',
          title: '⚔️ BOSS: напиши LoginPage сам',
          mode: 'pw',
          page: '/login.html',
          brief: `
<b>Тикет QA-4510:</b> «Необходимо автоматизировать страницу логина. Все локаторы и действия инкапсулировать в Page Object».

Требования (пиши ВЕСЬ код руками — от стартера только импорт):

1. Класс <code>LoginPage</code>, конструктор принимает <code>page: Page</code> и сохраняет в приватное поле
2. Метод <code>open()</code> — переходит на <code>/login.html</code>
3. Метод <code>login(username: string, password: string)</code> — заполняет оба поля и кликает Sign in
4. Метод <code>expectSuccess(name: string)</code> — ждёт сообщение об успешном входе (текст содержит <code>Успешный вход!</code>)
5. Метод <code>expectError()</code> — ждёт сообщение <code>Неверный логин или пароль</code>

В конце файла — 3 теста, использующих твой класс (они уже написаны, не меняй). Твои методы обязаны им подойти: это и есть контракт POM.`,
          starter: `import { test, expect, Page } from '@playwright/test'

// ═══ ТВОЙ PAGE OBJECT — напиши полностью сам ═══
export class LoginPage {
  // page: Page
  // локаторы
  // open(), login(), expectSuccess(), expectError()
}

// ═══ Тесты на твой класс (НЕ менять — они твой контракт) ═══
test('positive: valid credentials', async ({ page }) => {
  const lp = new LoginPage(page)
  await lp.open()
  await lp.login('student', 'qwerty123')
  await lp.expectSuccess('student')
})

test('negative: wrong password', async ({ page }) => {
  const lp = new LoginPage(page)
  await lp.open()
  await lp.login('student', 'wrongpass')
  await lp.expectError()
})

test('negative: unknown user', async ({ page }) => {
  const lp = new LoginPage(page)
  await lp.open()
  await lp.login('ghost', 'qwerty123')
  await lp.expectError()
})`,
          solution: `import { test, expect, Page } from '@playwright/test'

export class LoginPage {
  private page: Page

  private username = () => this.page.getByRole('textbox', { name: 'Username' })
  private password = () => this.page.getByRole('textbox', { name: 'Password' })
  private submit = () => this.page.getByRole('button', { name: 'Sign in' })

  constructor(page: Page) {
    this.page = page
  }

  async open(): Promise<void> {
    await this.page.goto('/login.html')
  }

  async login(username: string, password: string): Promise<void> {
    await this.username().fill(username)
    await this.password().fill(password)
    await this.submit().click()
  }

  async expectSuccess(name: string): Promise<void> {
    await expect(this.page.getByText('Успешный вход!')).toBeVisible()
    await expect(this.page.getByText('Welcome, ' + name)).toBeVisible()
  }

  async expectError(): Promise<void> {
    await expect(this.page.getByText('Неверный логин или пароль')).toBeVisible()
  }
}

test('positive: valid credentials', async ({ page }) => {
  const lp = new LoginPage(page)
  await lp.open()
  await lp.login('student', 'qwerty123')
  await lp.expectSuccess('student')
})

test('negative: wrong password', async ({ page }) => {
  const lp = new LoginPage(page)
  await lp.open()
  await lp.login('student', 'wrongpass')
  await lp.expectError()
})

test('negative: unknown user', async ({ page }) => {
  const lp = new LoginPage(page)
  await lp.open()
  await lp.login('ghost', 'qwerty123')
  await lp.expectError()
})`,
          hints: [
            'Схема класса: private page: Page → конструктор (page: Page) { this.page = page }',
            'Локаторы удобно держать в приватных методах-стрелках: private username = () => this.page.getByRole(...)',
            'expectSuccess может проверять и "Успешный вход!", и "Welcome, " + name — оба текста есть на странице',
            'Не забудь async/await во всех методах и тип Promise<void> у методов без возврата',
          ],
        },
      ],
    },
  ],
}

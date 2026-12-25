import { Module } from './types'

// ═══════════════════════════════════════════════════════════════
//  МОДУЛЬ 10 — Финальный босс
// ═══════════════════════════════════════════════════════════════

export const m10: Module = {
  id: 'm10',
  title: 'Экзамен: Middle-практика',
  subtitle: 'Комплексный E2E-фреймворк с нуля + карта роста',
  icon: '🎓',
  rank: 'middle',
  lessons: [
    {
      id: 'm10l1',
      title: 'ФИНАЛЬНЫЙ БОСС',
      icon: '👑',
      steps: [
        {
          kind: 'code',
          id: 'm10l1s1',
          title: '👑 ФИНАЛЬНЫЙ БОСС: E2E-сценарий целиком',
          mode: 'pw',
          page: '/shop.html',
          brief: `
<b>Тикет QA-5000 (срочный, прод-сценарий):</b> «Покрыть путь покупателя от логина до заказа. Фреймворк с POM. Это покажет заказчику на демо».

Сценарий (весь код руками):
1. Открой <code>/login.html</code>, проверь, что неверный пароль даёт ошибку (негативный шаг)
2. Залогинься <code>student / qwerty123</code>
3. Перейди в <code>/shop.html</code>
4. Добавь в корзину <b>Playwright Mug</b> и <b>TS Sticker Pack</b>
5. Проверь счётчик корзины = 2
6. Кликни <code>Checkout</code>
7. Проверь сообщение об успехе (<code>Заказ оформлен</code>) и что в нём сумма <code>1 550</code> (1200 + 350)

Структура обязательна:
- Класс <code>ShopPage</code> с методами <code>open()</code>, <code>add(name)</code>, <code>checkout()</code> — POM
- Локаторы внутри класса, тест их не знает
- Имя теста отражает сценарий: <code>buyer journey: login → add to cart → checkout</code>

Это уровень тестового задания на Middle-вакансию. Дерзай.`,
          starter: `import { test, expect, Page } from '@playwright/test'

// ═══ Напиши ShopPage сам ═══
export class ShopPage {
  // конструктор, локаторы, open(), add(name), checkout()
}

// ═══ Сценарий покупателя ═══
test('buyer journey: login → add to cart → checkout', async ({ page }) => {
  // 1. негативный логин → ошибка
  // 2. валидный логин
  // 3. shop: добавить Playwright Mug и TS Sticker Pack
  // 4. cart count = 2, checkout, success + сумма 1 550
})`,
          solution: `import { test, expect, Page } from '@playwright/test'

export class ShopPage {
  private page: Page

  constructor(page: Page) {
    this.page = page
  }

  async open(): Promise<void> {
    await this.page.goto('/shop.html')
  }

  async add(productName: string): Promise<void> {
    await this.page.locator('tr', { hasText: productName })
      .getByRole('button', { name: 'В корзину' }).click()
  }

  async checkout(): Promise<void> {
    await this.page.getByRole('button', { name: 'Checkout' }).click()
  }

  async expectOrderSuccess(total: string): Promise<void> {
    await expect(this.page.locator('#checkout-msg')).toContainText('Заказ оформлен')
    await expect(this.page.locator('#checkout-msg')).toContainText(total)
  }
}

test('buyer journey: login → add to cart → checkout', async ({ page }) => {
  // негативный логин
  await page.goto('/login.html')
  await page.getByRole('textbox', { name: 'Username' }).fill('student')
  await page.getByRole('textbox', { name: 'Password' }).fill('wrongpass')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Неверный логин или пароль')).toBeVisible()

  // валидный логин
  await page.getByRole('textbox', { name: 'Password' }).fill('qwerty123')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Успешный вход!')).toBeVisible()

  // шоппинг через POM
  const shop = new ShopPage(page)
  await shop.open()
  await shop.add('Playwright Mug')
  await shop.add('TS Sticker Pack')
  await expect(page.locator('#cart-count')).toHaveText('2')

  await shop.checkout()
  await shop.expectOrderSuccess('1 550')
})`,
          hints: [
            'add(name) — это page.locator("tr", { hasText: name }).getByRole("button", { name: "В корзину" }).click()',
            'Сумма в сообщении чекаута: 1 550 (с пробелом-разделителем, как toLocaleString)',
            'Проверку успеха можно вынести в метод expectOrderSuccess(total) — так делают Middle',
            'Не забудь негативный шаг в начале: логин с wrongpass → ожидание ошибки',
          ],
        },
      ],
    },
    {
      id: 'm10l2',
      title: 'Карта роста и что дальше',
      icon: '🗺️',
      steps: [
        {
          kind: 'theory',
          id: 'm10l2s1',
          title: 'Ты прошёл путь до Middle. Карта горизонта',
          html: `
<h3>Что ты теперь умеешь</h3>
<ul>
  <li>✅ TypeScript: типы, функции, async/await, массивы, модули</li>
  <li>✅ Playwright: локаторы, действия, assertions, auto-waiting</li>
  <li>✅ POM и архитектура фреймворка</li>
  <li>✅ Хуки, фикстуры, изоляция тестов</li>
  <li>✅ API-тестирование, перекрёстные проверки API×UI</li>
  <li>✅ Параметризация, отладка, trace viewer</li>
  <li>✅ Конфиг, проекты, CI-пайплайн</li>
</ul>

<h3>Чеклист для собеседования Middle AQA</h3>
<ul>
  <li><b>Расскажи про свой фреймворк</b> — у тебя есть реальный ответ: POM + фикстуры + config + CI</li>
  <li><b>Почему Playwright, а не Selenium?</b> — auto-waiting, strict mode, trace viewer, один процесс вместо WebDriver</li>
  <li><b>Как борешься с флейками?</b> — expect-ретраи, изоляция, trace-разбор, никаких слипов</li>
  <li><b>Пирамида тестов</b> — много API, мало UI, почему</li>
  <li><b>Что покажешь в портфолио?</b> — этот тренажёр + собственный проект на GitHub с CI</li>
</ul>

<h3>Куда расти дальше (после Middle)</h3>
<ul>
  <li><b>Visual testing</b> — Playwright toHaveScreenshot(), регрессия вёрстки</li>
  <li><b>Contract testing</b> — Pact, контракты между сервисами</li>
  <li><b>Performance</b> — k6, JMeter: нагрузочные сценарии</li>
  <li><b>Mobile</b> — Playwright mobile-эмуляция, Appium</li>
  <li><b>DevOps-глубина</b> — Docker для тестового стенда, self-hosted runners</li>
</ul>

<div class="callout">🎯 <b>Совет:</b> возьми реальный сайт (не полигон) и напиши на него 10-15 тестов с POM и CI. Выложи на GitHub с README. Это готовый ответ на вопрос «есть ли у вас пет-проекты?» на каждом собесе.</div>

<div class="callout">🔥 Ты сделал это. Начинал с «TS/JS полный ноль» — закончил работающим E2E-фреймворком с POM. Теперь практика на реальных проектах закрепит базу. Удачи на собесах, Middle!</div>
`,
        },
      ],
    },
  ],
}

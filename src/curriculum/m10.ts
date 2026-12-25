import { Module } from './types'

// ═══════════════════════════════════════════════════════════════
//  МОДУЛЬ 10 — Экзамен: Middle-практика
// ═══════════════════════════════════════════════════════════════

export const m10: Module = {
  id: 'm10',
  title: 'Экзамен: Middle-практика',
  subtitle: 'Незнакомое приложение, скрытые проверки, сравнение со входным тестом',
  icon: '🎓',
  rank: 'middle',
  lessons: [
    {
      id: 'm10l1',
      title: 'ФИНАЛЬНЫЙ ЭКЗАМЕН',
      icon: '👑',
      steps: [
        {
          kind: 'code',
          id: 'm10l1s1',
          title: '👑 ЭКЗАМЕН: незнакомое приложение',
          mode: 'pw',
          page: '/library.html',
          brief: `
<b>Экзаменационное задание. Приложение тебе НЕЗНАКОМОЕ</b> — как на реальном проекте: <a href="/playground/library.html" target="_blank">/library.html</a> (библиотека «Книжный шкаф»).

<b>Шаг 1.</b> Открой приложение руками и исследуй: каталог, поиск, взятие/возврат книг, счётчики «На руках», блок «Мои книги».

<b>Шаг 2.</b> Напиши автотесты (весь код руками):

1. <code>'search filters catalog'</code> — поиск фильтрует каталог (подходящая книга видна, остальные скрыты) + пустое состояние для бессмысленного запроса
2. <code>'taking a book decreases copies'</code> — «Взять» на книге с остатком > 0: остаток уменьшился, книга в «Мои книги», тост подтверждения виден
3. <code>'return restores copies'</code> — «Вернуть»: остаток восстановлен, из «Мои книги» исчезла

<b>Скрытые серверные проверки</b> сообщат, если тестов мало, проверок мало или ты тестируешь не то приложение. Ранги: Middle ставится <b>только</b> за сданный экзамен. Удачи!`,
          starter: `import { test, expect } from '@playwright/test'

// Приложение /library.html. Исследуй руками, потом автоматизируй.
// Минимум 3 теста: search filters catalog / taking decreases copies / return restores

test('search filters catalog', async ({ page }) => {
})

test('taking a book decreases copies', async ({ page }) => {
})

test('return restores copies', async ({ page }) => {
})
`,
          solution: `import { test, expect } from '@playwright/test'

const BOOK = 'Чистый код'

test('search filters catalog', async ({ page }) => {
  await page.goto('/library.html')
  await expect(page.locator('#catalog .book')).toHaveCount(5)

  await page.getByPlaceholder('Поиск по названию или автору...').fill(BOOK)
  await expect(page.locator('#catalog .book')).toHaveCount(1)
  await expect(page.locator('#catalog .title')).toContainText(BOOK)

  await page.getByPlaceholder('Поиск по названию или автору...').fill('zzz-ничего')
  await expect(page.locator('#catalog .empty')).toBeVisible()
})

test('taking a book decreases copies', async ({ page }) => {
  await page.goto('/library.html')
  const row = page.locator('#catalog .book', { hasText: BOOK })
  await expect(row.locator('.copies')).toContainText('На руках: 1')

  await row.getByRole('button', { name: 'Взять' }).click()
  await expect(row.locator('.copies')).toContainText('На руках: 0')
  await expect(page.locator('#mine')).toContainText(BOOK)
  await expect(page.locator('#toast')).toContainText('Взята: ' + BOOK)
})

test('return restores copies', async ({ page }) => {
  await page.goto('/library.html')
  const row = page.locator('#catalog .book', { hasText: BOOK })
  await row.getByRole('button', { name: 'Взять' }).click()
  await expect(row.locator('.copies')).toContainText('На руках: 0')

  await row.getByRole('button', { name: 'Вернуть' }).click()
  await expect(row.locator('.copies')).toContainText('На руках: 1')
  await expect(page.locator('#toast')).toContainText('Возвращена')
})`,
          hints: [
            'Поиск: page.getByPlaceholder("Поиск по названию или автору...") — fill + проверка .book count',
            'Строка книги: page.locator(".book", { hasText: "Чистый код" }) — остаток внутри .copies',
            'Тост: page.locator("#toast") — появляется после Взять/Вернуть; expect содержит toContainText',
            'Пустой поиск: .empty становится видимым',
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
  <li>✅ TypeScript: типы, дженерики, async/await, массивы, классы, модули</li>
  <li>✅ Playwright: локаторы, действия, assertions, auto-waiting, вкладки, файлы, iframe</li>
  <li>✅ POM, фикстуры, авторизация через storageState</li>
  <li>✅ API-тесты и перекрёстные проверки API×UI</li>
  <li>✅ Параметризация, моки page.route, отладка по trace</li>
  <li>✅ Конфиг как код, CI-пайплайн</li>
</ul>

<h3>Чеклист для собеседования Middle AQA</h3>
<ul>
  <li><b>Расскажи про свой фреймворк</b> — POM + фикстуры + config + CI, всё написано тобой</li>
  <li><b>Почему Playwright, а не Selenium?</b> — auto-waiting, strict mode, trace viewer, один процесс</li>
  <li><b>Как борешься с флейками?</b> — expect-ретраи, изоляция, trace-разбор, никаких слипов</li>
  <li><b>Пирамида тестов</b> — много API, мало UI, почему</li>
  <li><b>Мутационное мышление</b> — «а упадёт ли мой тест, если сломать фичу?» — ты проверял это каждый раз в тренажёре</li>
</ul>

<h3>Куда расти дальше</h3>
<ul>
  <li><b>Visual testing</b> — toHaveScreenshot(), регрессия вёрстки</li>
  <li><b>Contract testing</b> — Pact, контракты между сервисами</li>
  <li><b>Performance</b> — k6, JMeter: нагрузочные сценарии</li>
  <li><b>Mobile</b> — Playwright mobile-эмуляция, Appium</li>
  <li><b>DevOps-глубина</b> — Docker для тестового стенда, self-hosted runners</li>
</ul>

<div class="callout">🎯 <b>Совет:</b> возьми реальный сайт (не полигон) и напиши на него 10-15 тестов с POM и CI. Выложи на GitHub с README. Это готовый ответ на вопрос «есть ли у вас пет-проекты?» на каждом собесе.</div>

<div class="callout">🔥 Экзамен сдан — сравни себя со входным тестом в треке. Начинал с «TS/JS полный ноль» — закончил работающим E2E-фреймворком. Middle заслужен.</div>
`,
        },
      ],
    },
  ],
}

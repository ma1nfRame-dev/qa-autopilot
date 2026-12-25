import { Module } from './types'

// ═══════════════════════════════════════════════════════════════
//  МОДУЛЬ 9 — Конфиг и CI
// ═══════════════════════════════════════════════════════════════

export const m9: Module = {
  id: 'm9',
  title: 'Конфиг и CI',
  subtitle: 'playwright.config.ts изнутри и запуск тестов в пайплайне',
  icon: '⚙️',
  rank: 'middle',
  lessons: [
    {
      id: 'm9l1',
      title: 'Анатомия playwright.config.ts',
      icon: '🛠️',
      steps: [
        {
          kind: 'theory',
          id: 'm9l1s1',
          title: 'Файл, который управляет всем',
          html: `
<p>Кстати: твой тренажёр запускает твои тесты через настоящий <code>arena.playwright.config.ts</code> — можешь открыть его и посмотреть вживую. Вот полная карта настроек:</p>

<pre><code class="language-ts">import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  // Где искать тесты:
  testDir: './tests',
  testMatch: '**/*.spec.ts',        // паттерн имён

  // Таймауты (миллисекунды):
  timeout: 30_000,                  // на один тест
  expect: { timeout: 5_000 },       // на одну assertion

  // Не собирать мусор:
  fullyParallel: true,              // тесты в параллель
  retries: process.env.CI ? 2 : 0,  // в CI — 2 ретрая, локально — 0

  // Отчёты:
  reporter: [
    ['html'],                        // интерактивный отчёт
    ['json', { outputFile: 'results.json' }],  // для пайплайна
  ],

  // Контекст браузера:
  use: {
    baseURL: 'http://localhost:3000',  // откуда page.goto('/')
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    viewport: { width: 1280, height: 720 },
  },

  // Проекты = матрица браузеров:
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'mobile', use: { ...devices['iPhone 13'] } },
  ],

  // Автозапуск приложения перед тестами (замена ручного «подними сервер»):
  webServer: {
    command: 'npm run start',
    port: 3000,
    reuseExistingServer: !process.env.CI,
  },
})</code></pre>

<h3>Проекты — самое мощное</h3>
<p>Один набор тестов автоматически гоняется на всех браузерах и вьюпортах. <code>npx playwright test --project=chromium</code> — если нужен только один.</p>

<div class="callout">🔑 Вопрос с собеса: «Как тесты попадают в CI?» — Ответ начинается с config: репортеры под пайплайн, retries на нестабильной инфраструктуре, webServer для автоподъёма приложения, projects для матрицы браузеров.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm9l1s2',
          question: 'Что делает строка retries: process.env.CI ? 2 : 0?',
          options: [
            'Тесты запускаются дважды локально',
            'В CI каждый упавший тест перезапустится до 2 раз, локально — без ретраев',
            'Отключает ретраи в CI',
            'Запускает 2 браузера',
          ],
          correct: 1,
          explain: 'Ретраи маскируют флейки инфраструктуры CI, но скрывать ими реальные баги локально вредно — поэтому стандарт: локально 0, в CI 1-2.',
        },
        {
          kind: 'quiz',
          id: 'm9l1s3',
          question: 'В config добавлен projects с chromium, firefox и mobile (iPhone). Сколько прогонов будет у одного теста?',
          options: ['1', '2', '3', '9'],
          correct: 2,
          explain: 'Каждый тест выполняется отдельно для каждого проекта: chromium + firefox + mobile = 3 прогона. Так получают кросс-браузерное покрытие без изменения самих тестов.',
        },
      ],
    },
    {
      id: 'm9l2',
      title: 'GitHub Actions: тесты в пайплайне',
      icon: '🐙',
      steps: [
        {
          kind: 'theory',
          id: 'm9l2s1',
          title: 'CI-пайплайн для e2e',
          html: `
<p>Тесты, которые никто не запускает автоматически, быстро умирают. CI запускает их на каждый пуш разработчиков.</p>

<pre><code class="language-yaml"># .github/workflows/e2e.yml
name: E2E Tests

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install --with-deps chromium

      - name: Run tests
        run: npx playwright test

      - name: Upload report on failure
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7</code></pre>

<h3>Читаем по шагам</h3>
<ul>
  <li><code>on: push/pull_request</code> — когда запускать</li>
  <li><code>npm ci</code> — чистая установка по package-lock</li>
  <li><code>playwright install --with-deps</code> — браузеры + системные библиотеки</li>
  <li><code>if: failure()</code> — артефакт (отчёт, трейсы) только при падении</li>
</ul>

<div class="callout">🔑 На собесе Middle спросят: «Что делает твой e2e-пайплайн?» Хорошая структура ответа: триггеры → подготовка окружения → прогон → артефакты при падении. Добавь: «у нас retries: 2 в CI и trace retain-on-failure, поэтому падения разбираются по trace прямо из артефакта» — и это уровень уверенного Middle.</div>
`,
        },
        {
          kind: 'theory',
          id: 'm9l2s1b',
          title: 'CI-зрелость: окружения, секреты, шардирование',
          html: `
<p>«Есть workflow-файл» — это начальный уровень. Middle отличает понимание того, как пайплайн <b>живёт и масштабируется</b>.</p>

<h3>Окружения через переменные</h3>
<p>Один и тот же набор тестов гоняется на dev и на stage — меняется только адрес. Адрес не хардкодят в тестах, а приносят через переменные:</p>

<pre><code class="language-ts">// playwright.config.ts:
const baseURL = process.env.BASE_URL ?? 'http://localhost:3901'

use: { baseURL }</code></pre>

<pre><code class="language-yaml"># ci.yml — окружение приходит из секрета/переменной:
- name: Run tests
  run: npx playwright test
  env:
    BASE_URL: \${{ vars.STAGE_URL }}</code></pre>

<h3>Секреты</h3>
<p>Пароли тестовых аккаунтов <b>никогда</b> не лежат в коде. В GitHub — Settings → Secrets and variables → Actions:</p>

<pre><code class="language-yaml">env:
  TEST_PASSWORD: \${{ secrets.TEST_PASSWORD }}</code></pre>

<pre><code class="language-ts">// В тестах читаем process.env.TEST_PASSWORD — локально из .env (в .gitignore!)</code></pre>

<h3>Матрица сборок</h3>
<pre><code class="language-yaml">strategy:
  matrix:
    project: [chromium, firefox]
steps:
  - run: npx playwright test --project=\${{ matrix.project }}</code></pre>
<p>Два контейнера гоняют тесты параллельно — каждый свой браузер. Время прогона делится.</p>

<h3>Шардирование — когда тестов сотни</h3>
<pre><code class="language-bash">npx playwright test --shard=1/3   # раннер берёт свою треть тестов
npx playwright test --shard=2/3
npx playwright test --shard=3/3</code></pre>
<p>Три CI-машины → прогон втрое быстрее. В matrix указывают <code>shard: [1, 2, 3]</code>.</p>

<h3>Регулярность и мета</h3>
<ul>
  <li><b>on: push/PR</b> — быстрая обратная связь разработчикам</li>
  <li><b>on: schedule (cron)</b> — ночные полные регрессии; утром команда видит свежий отчёт</li>
  <li><b>Артефакты</b>: html-отчёт, trace — всегда прикладывай при падении</li>
  <li><b>Статус-бейдж</b> в README: маленькая картинка «build passing» — знак зрелого проекта</li>
</ul>

<div class="callout">🔑 <b>Цифра для собеса:</b> «время до обратной связи» — сколько минут проходит от пуша до зелёного/красного. Цель — до 10–15 минут на smoke. Если прогон час — его просто перестанут запускать.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm9l2s2',
          question: 'Зачем в пайплайне шаг «Upload report on failure» с if: failure()?',
          options: [
            'Чтобы отчёт занимал меньше места на диске',
            'Чтобы скачать отчёт и трейсы после падения и разобрать причину',
            'Это обязательный шаг любого CI-пайплайна по стандарту',
            'Чтобы ускорить выполнение пайплайна при падении сборки',
          ],
          correct: 1,
          explain: 'CI-машина безголовая — смотреть негде. Артефакт с отчётом/trace — единственный способ увидеть, что произошло. if: failure() экономит место: на зелёных сборках артефакт не нужен.',
        },
      ],
    },
  ],
}

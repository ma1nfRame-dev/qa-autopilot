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
        {
          kind: 'code',
          id: 'm9l1s4',
          title: 'Задача: собери конфиг как в проде',
          mode: 'ts',
          page: 'ts',
          brief: `
<b>Тикет QA-4600:</b> «Вынести сборку playwright.config в функцию: локально и в CI — разные настройки».

Реализуй <code>buildConfig(options: { ci: boolean; baseUrl: string })</code>, возвращающую объект:

1. <code>retries</code>: <code>0</code> локально, <code>2</code> в CI
2. <code>baseURL</code>: из <code>options.baseUrl</code>
3. <code>headless</code>: <code>true</code> в CI, <code>false</code> локально (смотришь глазами)
4. <code>trace</code>: <code>'retain-on-failure'</code> в CI, <code>'off'</code> локально
5. <code>projects</code>: <code>['chromium']</code> локально, <code>['chromium', 'firefox']</code> в CI

Серверные проверки прогонят оба варианта (ci: true/false) и сверят структуру целиком.`,
          starter: `export interface Config {
  retries: number
  baseURL: string
  headless: boolean
  trace: string
  projects: string[]
}

export const buildConfig = (options: { ci: boolean; baseUrl: string }): Config => {
  // реализуй: значения зависят от options.ci
  return {
    retries: 0,
    baseURL: options.baseUrl,
    headless: false,
    trace: 'off',
    projects: ['chromium'],
  }
}
`,
          solution: `export interface Config {
  retries: number
  baseURL: string
  headless: boolean
  trace: string
  projects: string[]
}

export const buildConfig = (options: { ci: boolean; baseUrl: string }): Config => ({
  retries: options.ci ? 2 : 0,
  baseURL: options.baseUrl,
  headless: options.ci,
  trace: options.ci ? 'retain-on-failure' : 'off',
  projects: options.ci ? ['chromium', 'firefox'] : ['chromium'],
})`,
          hints: [
            'Всё через тернарник от options.ci: options.ci ? X : Y',
            'retries: 2 в CI, 0 локально; headless: true в CI',
            "trace: 'retain-on-failure' в CI, 'off' локально",
            "projects: ['chromium', 'firefox'] в CI, иначе только ['chromium']",
          ],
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
        {
          kind: 'code',
          id: 'm9l2s3',
          title: 'Задача: спроектируй e2e-пайплайн',
          mode: 'ts',
          page: 'ts',
          brief: `
<b>Тикет QA-4601:</b> «Зафиксировать порядок шагов e2e-пайплайна как код — чтобы CI-конфиг собирался из одной функции».

Реализуй <code>buildCiSteps(target: 'pr' | 'nightly')</code> — возвращает массив шагов:

<b>Для 'pr'</b> (быстрая проверка пул-реквеста):
<code>['checkout', 'setup-node', 'npm ci', 'playwright install', 'run tests']</code>

<b>Для 'nightly'</b> (ночная полная регрессия) — то же ПЛЮС в конец:
<code>..., 'run tests', 'upload report', 'upload trace'</code>

Порядок шагов важен: серверные проверки сверяют массивы целиком.`,
          starter: `export type CiTarget = 'pr' | 'nightly'

export const buildCiSteps = (target: CiTarget): string[] => {
  // реализуй: базовые шаги + доп. артефакты для nightly
  return []
}
`,
          solution: `export type CiTarget = 'pr' | 'nightly'

const BASE_STEPS = ['checkout', 'setup-node', 'npm ci', 'playwright install', 'run tests']

export const buildCiSteps = (target: CiTarget): string[] => {
  if (target === 'nightly') {
    return [...BASE_STEPS, 'upload report', 'upload trace']
  }
  return [...BASE_STEPS]
}`,
          hints: [
            'Вынеси базовые шаги в константу BASE_STEPS',
            "nightly = [...BASE_STEPS, 'upload report', 'upload trace']",
            "pr = [...BASE_STEPS] — копия, а не та же ссылка",
          ],
        },
      ],
    },
  ],
}

# 🤖 QA Autopilot

![CI](https://github.com/ma1nfRame-dev/qa-autopilot/actions/workflows/ci.yml/badge.svg)

Персональный тренажёр для роста **Manual QA → Middle AQA** на **TypeScript + Playwright**.
Локальное приложение: теория → квиз → **реальные Playwright-тесты против учебного полигона**, геймификация (XP, уровни, стрики, ачивки), путь до Middle.

## Запуск

```bash
# 1. Первый раз: установка + браузер Chromium для Playwright
npm install
npm run pw:install

# 2. Пересобрать интерфейс (после правок)
npm run build

# 3. Запустить
npm start
```

Открой **http://localhost:3901** — тренажёр готов.
Учебный полигон (сайт-мишень): **http://localhost:3901/playground/login.html**

> Для разработки с горячей перезагрузкой: `npm run dev` (сервер 3901 + Vite 5180).

## Структура

```
├── server/            # Express: API, прогресс, раннер тестов
│   ├── index.ts       #   HTTP API + раздача фронта + API полигона
│   ├── runner.ts      #   запуск кода ученика (Playwright / tsx), очередь прогонов
│   ├── store.ts       #   прогресс в data/progress.json
│   └── achievements.ts
├── src/               # React + Monaco (редактор как в VS Code)
│   ├── curriculum/    # 📚 Учебная программа: m1..m10
│   ├── App.tsx        #   дашборд + путь обучения (Duolingo-style)
│   └── LessonView.tsx #   теория / квиз / код-задача с Run
├── playground/        # 🎯 Учебный полигон: login, todo, form, table, dynamic, shop
├── arena/             # сюда пишутся решения и результат прогонов
├── arena.playwright.config.ts
└── scripts/smoke.mjs  # смоук-тесты тренажёра: node scripts/smoke.mjs
```

## Программа (10 модулей)

| # | Модуль | Ранг |
|---|--------|------|
| 1 | TypeScript: фундамент (+ дженерики) | Novice |
| 2 | Playwright: первые тесты | Novice |
| 3 | Локаторы: продвинуто | Junior |
| 4 | Формы, диалоги, загрузки | Junior |
| 5 | Page Object Model ⚔️ BOSS | Junior+ |
| 6 | Хуки, фикстуры, авторизация ⚔️ BOSS: почини флейк | Junior+ |
| 7 | API-тесты ⚔️ BOSS: API×UI | Junior+ |
| 8 | Параметризация, отладка, моки page.route | Junior+ |
| 9 | Конфиг и CI | Middle |
| 10 | Экзамен: E2E-фреймворк с нуля 👑 | Middle |

Boss-задачи — пишутся полностью руками, по формату тикета, подсказки — после неудачных прогонов.

## Полигон (мини-сайт для тестов)

- **login.html** — форма логина (student / qwerty123), задержка ответа, сессия в localStorage
- **dashboard.html** — защищённая страница: без сессии редиректит на логин (для уроков про авторизацию)
- **todo.html** — CRUD задач
- **form.html** — все контролы: select, checkbox, radio, date, range
- **table.html** — сортировка, поиск, пагинация
- **dynamic.html** — задержки, модалки, toast, tooltip, alert/confirm
- **shop.html** — мини-магазин: товары грузятся через `fetch('/api/products')` (для уроков про API и моки)

API полигона (для модуля API-тестов): `GET /api/products`, `GET /api/users/:id`, `POST /api/login`, `POST /api/cart`

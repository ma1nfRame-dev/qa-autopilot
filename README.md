# 🤖 QA Autopilot

![CI](https://github.com/ma1nfRame-dev/qa-autopilot/actions/workflows/ci.yml/badge.svg)

Персональный тренажёр для роста **Manual QA → Middle AQA** на **TypeScript + Playwright**.Локальное приложение: теория → квиз → **реальные Playwright-тесты против учебного полигона**, геймификация (XP, уровни, стрики, ачивки), путь до Middle.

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
| 0 | 🩺 Входной тест (10 вопросов — точка отсчёта) | — |
| 1 | TypeScript: фундамент (+ дженерики) | Novice |
| 2 | Playwright: первые тесты | Novice |
| 3 | Локаторы: продвинуто | Junior |
| 4 | Формы, диалоги, вкладки, файлы, iframe | Junior |
| 5 | Page Object Model ⚔️ BOSS | Junior+ |
| 6 | Хуки, фикстуры, авторизация ⚔️ BOSS: почини флейк | Junior+ |
| 7 | API-тесты ⚔️ BOSS: API×UI | Junior+ |
| 8 | Параметризация, отладка, моки page.route | Junior+ |
| 9 | Конфиг и CI (конфиг/пайплайн как код) | Middle |
| 10 | 👑 Экзамен: незнакомое приложение (библиотека) | Middle |

Boss-задачи — пишутся полностью руками, по формату тикета. Подсказки открываются по шагам (идея → фрагмент → детали), эталон — только после победы.

**Честная проверка заданий:** каждое Playwright-задание содержит ≥2 внесённых бага; решение засчитывается, только если тест проходит на исправном полигоне и **падает на каждой багованной версии**. Тесты без `expect()` не принимаются. Проверки TS-задач живут на сервере (не видны и не удаляются). Перед запуском — `tsc --noEmit` (strict). Антипаттерны (`waitForTimeout`, XPath, `any`) режутся сервером. Ранг **Middle** выдаётся только за сданный экзамен; ошибки квизов/заданий возвращаются на повторение через 1/3/7 дней.

**CI** гоняет матрицу всех заданий: эталон принимается, стартовый шаблон и «пустышка» отклоняются.

## Полигон (мини-сайт для тестов)

- **login.html** — форма логина (student / qwerty123), задержка ответа, сессия в localStorage
- **dashboard.html** — защищённая страница: без сессии редиректит на логин (для уроков про авторизацию)
- **todo.html** — CRUD задач
- **form.html** — все контролы: select, checkbox, radio, date, range
- **table.html** — сортировка, поиск, пагинация
- **dynamic.html** — задержки, модалки, toast, tooltip, alert/confirm
- **shop.html** — мини-магазин: товары через `fetch('/api/products')` (для уроков про API и моки)
- **tabs.html / files.html / iframe.html** — вкладки, upload/download, вложенный документ
- **library.html** — 👑 экзаменационное приложение: каталог книг, поиск, выдача/возврат

API полигона (для модуля API-тестов): `GET /api/products`, `GET /api/users/:id`, `POST /api/login`, `POST /api/cart`

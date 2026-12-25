// 📅 30-дневный трек: Middle AQA за месяц, 1–3 часа в день

export interface RoadDay {
  id: string          // w1d1 — используется как stepId для отметки
  title: string
  minutes: number     // целевое время занятия
  items: string[]     // что конкретно делать
  lessonId?: string   // урок тренажёра, если есть
  practice?: string   // практика сверх уроков
}

export interface RoadWeek {
  n: number
  goal: string
  rank: string
  days: RoadDay[]
}

export const ROADMAP: RoadWeek[] = [
  // ═══════════════════ НЕДЕЛЯ 1 ═══════════════════
  {
    n: 1,
    goal: 'TypeScript-база и первые живые тесты',
    rank: 'Novice',
    days: [
      {
        id: 'w1d1', title: 'Входной тест + переменные и типы', minutes: 120,
        lessonId: 'm1l1',
        items: ['🩺 Входной тест: первый узел пути «Проверка базы» (10 вопросов, без подглядываний)', 'Урок «Переменные и типы» целиком', 'Код-задачу решить без подсказок'],
        practice: 'На бумажке: 5 отличий TS от C, которые ты запомнил',
      },
      {
        id: 'w1d2', title: 'Функции + массивы и объекты', minutes: 120,
        lessonId: 'm1l2',
        items: ['Урок «Функции»', 'Урок «Массивы и объекты»'],
        practice: 'Обе код-задачи; потом перепиши решение через reduce вместо map',
      },
      {
        id: 'w1d3', title: 'async/await + модули', minutes: 120,
        lessonId: 'm1l4',
        items: ['Урок «Асинхронность»', 'Урок «Модули и импорты»'],
        practice: 'Код-задачу retry — БЕЗ подглядывания в теорию',
      },
      {
        id: 'w1d4', title: 'Первый тест + локаторы', minutes: 120,
        lessonId: 'm2l1',
        items: ['Урок «Твой первый тест»', 'Урок «Локаторы: находим элементы»'],
        practice: 'Открыть полигон глазами: найти 5 элементов и проговорить их getByRole-локаторы вслух',
      },
      {
        id: 'w1d5', title: 'Действия + assertions', minutes: 120,
        lessonId: 'm2l3',
        items: ['Урок «Действия: fill, click»', 'Урок «Assertions: проверки»'],
        practice: 'Позитивный и негативный тест логина — с нуля, оба за один прогон',
      },
      {
        id: 'w1d6', title: 'Автоожидание + мини-марафон', minutes: 150,
        lessonId: 'm2l5',
        items: ['Урок «Автоожидание на практике»', 'Мини-марафон: 5 тестов на login.html в одном файле'],
        practice: 'Тест на кнопку из dynamic.html — без единого waitForTimeout',
      },
      {
        id: 'w1d7', title: 'Повторение + дженерики', minutes: 120,
        lessonId: 'm1l6',
        items: ['Урок «Дженерики» — последний из TS-блока', 'Повторение красных зон недели', 'Шпаргалка локаторов и assertions своими словами'],
        practice: 'Мозговой штурм: 10 кейсов на форму логина (тест-дизайн, ручкой!)',
      },
    ],
  },
  // ═══════════════════ НЕДЕЛЯ 2 ═══════════════════
  {
    n: 2,
    goal: 'Уверенные локаторы, формы и первый Page Object',
    rank: 'Junior',
    days: [
      {
        id: 'w2d1', title: 'CSS + strict mode', minutes: 120,
        lessonId: 'm3l1',
        items: ['Урок «CSS-селекторы: когда нужны»'],
        practice: 'Специально словить strict mode violation и починить локатор 3 способами',
      },
      {
        id: 'w2d2', title: 'Фильтры и списки', minutes: 120,
        lessonId: 'm3l2',
        items: ['Урок «filter(), nth(), первый/последний»'],
        practice: 'Кейс: проверить сортировку таблицы на table.html — полный порядок строк',
      },
      {
        id: 'w2d3', title: 'Все контролы формы', minutes: 120,
        lessonId: 'm4l1',
        items: ['Урок «select, checkbox, radio, range, date»'],
        practice: 'Матрица кейсов формы регистрации: 8 сценариев, 3 автоматизировать',
      },
      {
        id: 'w2d4', title: 'Диалоги + новые вкладки', minutes: 150,
        lessonId: 'm4l2',
        items: ['Урок «alert/confirm и DOM-модалки»', 'Урок «Вкладки: waitForEvent("page")»'],
        practice: 'Свободная практика: покрыть dynamic.html + tabs.html без брифов',
      },
      {
        id: 'w2d5', title: 'Файлы + iframe', minutes: 150,
        lessonId: 'm4l4',
        items: ['Урок «setInputFiles и download»', 'Урок «frameLocator: вход во вложенный документ»'],
        practice: 'Кейс: загрузить файл, скачать, проверить содержимое; iframe-счётчик до 5',
      },
      {
        id: 'w2d6', title: 'Теория POM', minutes: 90,
        lessonId: 'm5l1',
        items: ['Урок «Зачем нужен POM» + оба квиза + «Анти-паттерны POM»'],
        practice: 'Нарисовать на бумаге структуру POM для полигона (страницы + компоненты)',
      },
      {
        id: 'w2d7', title: '⚔️ BOSS: LoginPage + git init', minutes: 180,
        lessonId: 'm5l2',
        items: ['Boss-задача: весь класс руками, 3 зелёных теста', 'git init + первый коммит фреймворка'],
        practice: 'Показать код сам себе через день и найти 2 улучшения',
      },
    ],
  },
  // ═══════════════════ НЕДЕЛЯ 3 ═══════════════════
  {
    n: 3,
    goal: 'Фреймворк: фикстуры, API-тесты, параметризация',
    rank: 'Junior+',
    days: [
      {
        id: 'w3d1', title: 'Группы и хуки', minutes: 120,
        lessonId: 'm6l1',
        items: ['Урок «describe и beforeEach»'],
        practice: 'Набор из 4 тестов на todo.html с одним seed-хуком',
      },
      {
        id: 'w3d2', title: '⚔️ BOSS: почини флейкующий набор', minutes: 120,
        lessonId: 'm6l2',
        items: ['Boss-задача: найти ВСЕ антипаттерны', 'Переписать без слипов и дублей'],
        practice: 'Список из 5 антипаттернов, которые теперь узнаёшь в любом коде',
      },
      {
        id: 'w3d3', title: 'Авторизация + API-тесты', minutes: 180,
        lessonId: 'm6l3',
        items: ['Урок «Авторизация: сессии и фикстуры» (storageState, authedPage)', 'Урок «HTTP для тестировщика» (request-фикстура)'],
        practice: '6 API-тестов на полигонный API: products, users, login, cart',
      },
      {
        id: 'w3d4', title: '⚔️ BOSS: API × UI перекрёстно', minutes: 150,
        lessonId: 'm7l2',
        items: ['Boss-задача: витрина vs API'],
        practice: 'Обратный кейс: добавить товар в корзину через UI → проверить сумму через API-логику',
      },
      {
        id: 'w3d5', title: 'Параметризация', minutes: 120,
        lessonId: 'm8l1',
        items: ['Урок «Один тест — много данных»'],
        practice: 'Кейс №1 из экзамена: матрица 8 логинов одним циклом',
      },
      {
        id: 'w3d6', title: 'Отладка и trace', minutes: 120,
        lessonId: 'm8l2',
        items: ['Урок «Trace Viewer и тайм-тревел»'],
        practice: 'Специально сломать тест (опечатка в локаторе) → включить trace → разобрать падение',
      },
      {
        id: 'w3d7', title: 'Моки + мини-проект', minutes: 180,
        lessonId: 'm8l3',
        items: ['Урок «Моки: page.route» — витрина на подменённых данных', 'Свой playwright.config.ts: baseURL из env, retries 0/1, проекты chromium+firefox'],
        practice: 'Выложить проект на GitHub (приватный можно)',
      },
    ],
  },
  // ═══════════════════ НЕДЕЛЯ 4 ═══════════════════
  {
    n: 4,
    goal: 'CI, экзамен Middle, портфолио',
    rank: 'Middle',
    days: [
      {
        id: 'w4d1', title: 'Анатомия конфига + сборка как код', minutes: 150,
        lessonId: 'm9l1',
        items: ['Урок «playwright.config.ts изнутри» + квизы', 'Код-задача «собери конфиг как в проде»'],
        practice: 'Добавить проект mobile (iPhone) в свой arena.playwright.config.ts и прогнать только его',
      },
      {
        id: 'w4d2', title: 'CI: GitHub Actions + пайплайн как код', minutes: 180,
        lessonId: 'm9l2',
        items: ['Урок «CI-пайплайн для e2e»', 'Код-задача «спроектируй e2e-пайплайн»', 'Зелёный workflow в своём репо: тесты на push + артефакт при падении'],
        practice: 'Прислать ссылку на зелёный run в чат сам себе — скрин в портфолио',
      },
      {
        id: 'w4d3', title: '👑 Экзамен, часть 1', minutes: 180,
        lessonId: 'm10l1',
        items: ['Финальный босс: ShopPage класс + негативный/позитивный логин'],
        practice: 'Никаких подсказок до 2 неудачных прогонов',
      },
      {
        id: 'w4d4', title: '👑 Экзамен, часть 2', minutes: 150,
        lessonId: 'm10l1',
        items: ['Дописать buyer journey до зелёного', 'Кнопка «Отлично! К пути»'],
      },
      {
        id: 'w4d5', title: 'Карта роста + мок-собес', minutes: 120,
        lessonId: 'm10l2',
        items: ['Урок «Карта роста»', '15 вопросов собеса из SKILLS.md — письменно, своими словами'],
        practice: 'Отрепетировать вслух «расскажи про свой фреймворк» на 3 минуты',
      },
      {
        id: 'w4d6', title: 'Портфолио', minutes: 150,
        items: ['README проекта: стек, структура, скриншот отчёта, бейдж CI', 'Поднять репо в публичный (или описать в резюме)'],
        practice: 'Прогнать SKILLS.md: отметить, что закрыто — должно быть ~85%',
      },
      {
        id: 'w4d7', title: 'Финальный прогон', minutes: 120,
        items: ['Полный прогон всех тестов проекта', 'Добить красные зоны месяца', 'Чеклист «12 кейсов» — что решено, что нет'],
      },
    ],
  },
  // ═══════════════════ НЕДЕЛЯ 5 — доводка (дни 29–30) ═══════════════════
  {
    n: 5,
    goal: 'Закрепление: повторения, слабые места, собес-режим',
    rank: 'middle',
    days: [
      {
        id: 'w5d1', title: 'Красные зоны + SKILLS-аудит', minutes: 180,
        items: ['Разобрать блок «🔁 К повторению» — ошибки квизов и заданий', 'Каждую проваленную код-задачу решить заново БЕЗ подсказок', 'SKILLS.md: вычеркнуть освоенное, составить список из 5 слабых мест'],
        practice: 'Слабое место №1 — закрыть сегодня же (урок + практика на полигоне)',
      },
      {
        id: 'w5d2', title: 'Мок-собес + финальный полиш', minutes: 180,
        items: ['15 вопросов собеса из SKILLS.md — письменно, своими словами', '«Расскажи про свой фреймворк» — вслух на 3 минуты (записать себя на телефон)', 'Полиш README, последний зелёный CI-прогон'],
        practice: 'Праздновать. От нуля в TS до Middle-фреймворка с CI за месяц 🎉',
      },
    ],
  },
]

export const ALL_DAYS: RoadDay[] = ROADMAP.flatMap(w => w.days)
export const TOTAL_MINUTES = ALL_DAYS.reduce((a, d) => a + d.minutes, 0)

// ═══ Повторения по интервалам 1 / 3 / 7 дней (принцип «навык повторяется») ═══
// Уроки, в которых есть код-задачи — только их стоит повторять руками:
const REPEATABLE = new Set([
  'm1l1', 'm1l2', 'm1l3', 'm1l4', 'm1l6',
  'm2l1', 'm2l2', 'm2l3', 'm2l4', 'm2l5',
  'm3l1', 'm3l2', 'm4l1', 'm4l2',
  'm5l2', 'm6l1', 'm6l2', 'm6l3',
  'm7l1', 'm7l2', 'm8l1', 'm8l3', 'm10l1',
])

export function dayNumber(day: RoadDay): number {
  const idx = ALL_DAYS.indexOf(day)
  return idx === -1 ? 0 : idx + 1
}

const INTERVALS = [1, 3, 7] as const
for (let i = 0; i < ALL_DAYS.length; i++) {
  const src = ALL_DAYS[i]
  if (!src.lessonId || !REPEATABLE.has(src.lessonId)) continue
  for (const off of INTERVALS) {
    const target = ALL_DAYS[i + off]
    if (!target) continue
    const label = `🔁 Повторение (10 мин): код-задачу дня ${dayNumber(src)} «${src.title}» — реши без подсказок и подглядываний`
    if (!target.items.includes(label)) target.items.push(label)
  }
}

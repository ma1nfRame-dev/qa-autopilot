import fs from 'fs'
import path from 'path'

// ═══ Мутационные проверки ═══
// Каждая Playwright-задача получает ≥2 «багованных» версии полигона:
// честный тест проходит на исправном сайте и ПАДАЕТ на каждой версии с багом.
// Тест, который проходит и на багованных, — проверки недостаточны, задание не засчитано.

const ROOT = path.join(__dirname, '..')
const PLAYGROUND = path.join(ROOT, 'playground')

export interface Mutation {
  id: string
  desc: string
  file: string // файл полигона, который «ломаем»
  find: string
  replace: string
}

const M = (stepId: string, file: string, desc: string, find: string, replace: string): Mutation => ({
  id: `${stepId}:${file}:${find.length}:${desc.length}`,
  desc,
  file,
  find,
  replace,
})

export const MUTATIONS: Record<string, Mutation[]> = {
  // ── m2l1: заголовок страницы + кнопка Sign in ──
  'm2l1s3': [
    M('m2l1', 'login.html', 'заголовок страницы сломан', '<title>QA Playground — Login</title>', '<title>QA Playground — Вход</title>'),
    M('m2l1', 'login.html', 'кнопка Sign in исчезла', '>Sign in</button>', '>Войти</button>'),
  ],

  // ── m2l2: уникальность локаторов формы логина ──
  'm2l2s3': [
    M('m2l2', 'login.html', 'кнопка переименована', '>Sign in</button>', '>Log in</button>'),
    M('m2l2', 'login.html', 'чекбокс «Запомнить меня» удалён', '<label style="margin:0"><input type="checkbox" id="remember"> Запомнить меня</label>', ''),
  ],

  // ── m2l3: успешный логин ──
  'm2l3s3': [
    M('m2l3', 'login.html', 'сообщение об успехе изменилось', "ok.textContent = '✅ Успешный вход! Welcome, ' + u + '!';", "ok.textContent = '✅ Вход выполнен. Привет, ' + u + '!';"),
    M('m2l3', 'login.html', 'кнопка Sign in переименована', '>Sign in</button>', '>Log in</button>'),
  ],

  // ── m2l4: негативный логин ──
  'm2l4s3': [
    M('m2l4', 'login.html', 'текст ошибки изменился', "err.textContent = '❌ Неверный логин или пароль';", "err.textContent = '❌ Ошибка авторизации';"),
    M('m2l4', 'login.html', 'успех показывается даже при неверном пароле', "if (u === 'student' && p === 'qwerty123') {", 'if (true) {'),
  ],

  // ── m2l5: автоожидание, кнопка через 3с ──
  'm2l5s3': [
    M('m2l5', 'dynamic.html', 'кнопка так и не появляется', "setTimeout(() => { document.getElementById('late-btn').style.display = 'inline-block'; }, 3000);", 'setTimeout(() => {}, 3000);'),
    M('m2l5', 'dynamic.html', 'текст успеха изменился', "'✅ Ты успел! Кнопка нажата.'", "'✅ Успех! Кнопка нажата.'"),
  ],

  // ── m3l1: строка таблицы, корзина ──
  'm3l1s3': [
    M('m3l1', 'shop.html', 'остаток не уменьшается при покупке', '  p.stock--;\n', ''),
    M('m3l1', 'shop.html', 'счётчик корзины всегда 0', "document.getElementById('cart-count').textContent = count;", "document.getElementById('cart-count').textContent = '0';"),
  ],

  // ── m3l2: todo CRUD ──
  'm3l2s3': [
    M('m3l2', 'todo.html', 'счётчик не учитывает выполненные', 'tasks.filter(t => !t.done).length', 'tasks.length'),
    M('m3l2', 'todo.html', 'выполненная задача не перечёркивается', "'text-decoration:line-through;color:#9aa0b8'", "''"),
  ],

  // ── m4l1: форма регистрации ──
  'm4l1s3': [
    M('m4l1', 'form.html', 'интересы в результате через «;»', "interests.join(', ')", 'interests.join(\'; \')'),
    M('m4l1', 'form.html', 'форма всегда отвечает ошибкой', 'if (!name || !email || !country) {', 'if (true) {'),
  ],

  // ── m4l2: диалоги и модалки ──
  'm4l2s3': [
    M('m4l2', 'dynamic.html', 'toast не показывается', "t.classList.add('show');", ''),
    M('m4l2', 'dynamic.html', 'сообщение модалки изменилось', "'✅ Подтверждено!'", "'✅ Готово!'"),
  ],

  // ── m4l3: новые вкладки ──
  'm4l3s3': [
    M('m4l3', 'tabs.html', 'ссылка перестала открывать новую вкладку', 'target="_blank" id="blank-link"', 'id="blank-link"'),
    M('m4l3', 'login.html', 'заголовок страницы логина изменился', '<h1>🔐 Login</h1>', '<h1>🔑 Вход</h1>'),
  ],

  // ── m4l4: файлы ──
  'm4l4s3': [
    M('m4l4', 'files.html', 'имя загруженного файла не отображается', "'📤 Загружен: ' + f.name + ' (' + f.size + ' байт)'", "'📤 Загружен файл'"),
    M('m4l4', 'files.html', 'имя скачиваемого файла изменилось', 'download="report.txt"', 'download="data-2026.txt"'),
  ],

  // ── m4l5: iframe ──
  'm4l5s3': [
    M('m4l5', 'iframe-inner.html', 'счётчик не увеличивается', '  n++;\n', ''),
    M('m4l5', 'iframe-inner.html', 'сообщение разблокировки изменилось', "'✅ Разблокировано! Достаточно кликов.'", "'✅ Готово!'"),
  ],

  // ── m5l2 BOSS: LoginPage ──
  'm5l2s1': [
    M('m5l2', 'login.html', 'текст ошибки изменился', "err.textContent = '❌ Неверный логин или пароль';", "err.textContent = '❌ Ошибка авторизации';"),
    M('m5l2', 'login.html', 'приветствие без имени пользователя', "ok.textContent = '✅ Успешный вход! Welcome, ' + u + '!';", "ok.textContent = '✅ Успешный вход!';"),
  ],

  // ── m6l1: todo с seed-хуками ──
  'm6l1s3': [
    M('m6l1', 'todo.html', 'счётчик не учитывает выполненные', 'tasks.filter(t => !t.done).length', 'tasks.length'),
    M('m6l1', 'todo.html', 'кнопка Delete переименована', '>Delete</button>', '>Удалить</button>'),
  ],

  // ── m6l2 BOSS: почини флейк ──
  'm6l2s1': [
    M('m6l2', 'login.html', 'текст ошибки изменился', "err.textContent = '❌ Неверный логин или пароль';", "err.textContent = '❌ Ошибка авторизации';"),
    M('m6l2', 'login.html', 'сообщение об успехе изменилось', "ok.textContent = '✅ Успешный вход! Welcome, ' + u + '!';", "ok.textContent = '✅ Вход выполнен. Привет, ' + u + '!';"),
  ],

  // ── m7l1: API-контракт логина (баги в серверных обработчиках) ──
  'm7l1s3': [
    { id: 'm7l1:notoken', desc: 'успешный логин не возвращает token', file: 'api:login', find: 'notoken', replace: '' },
    { id: 'm7l1:alwaysok', desc: 'невалидные креды возвращают 200', file: 'api:login', find: 'alwaysok', replace: '' },
  ],

  // ── m7l2: API × UI перекрёстно ──
  'm7l2s1': [
    M('m7l2', 'shop.html', 'цена без пробела-разделителя', "toLocaleString('ru') + ' ₽</td>", "toLocaleString('ru') + '₽</td>"),
    M('m7l2', 'shop.html', 'остаток всегда 0', "class=\"stock\" data-id=\"' + p.id + '\">' + p.stock", "class=\"stock\" data-id=\"' + p.id + '\">0"),
  ],

  // ── m8l1: data-driven логин ──
  'm8l1s3': [
    M('m8l1', 'login.html', 'текст ошибки изменился', "err.textContent = '❌ Неверный логин или пароль';", "err.textContent = '❌ Ошибка авторизации';"),
    M('m8l1', 'login.html', 'пароль проверяется неверно', "p === 'qwerty123'", "p === 'qwerty'"),
  ],

  // ── m8l3: моки page.route ──
  'm8l3s3': [
    M('m8l3', 'shop.html', 'цена без пробела-разделителя', "toLocaleString('ru') + ' ₽</td>", "toLocaleString('ru') + '₽</td>"),
    M('m8l3', 'shop.html', 'товары с нулевым остатком не рендерятся', "PRODUCTS.map(p =>", 'PRODUCTS.filter(p => p.stock > 0).map(p =>'),
  ],

  // ── m10l1: экзамен на незнакомом приложении (библиотека) ──
  'm10l1s1': [
    M('m10l1', 'library.html', 'поиск перестал фильтровать', "b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query)", 'true'),
    M('m10l1', 'library.html', 'взятие книги не уменьшает остаток', '    book.copies--;\n', ''),
    M('m10l1', 'library.html', 'тост подтверждения изменился', "'📖 Взята: ' + book.title", "'📖 Выдана: ' + book.title"),
  ],
}

// ── состояние текущего бага (runner активирует его перед прогоном) ──
let currentBug: string | null = null
export function setBug(id: string | null): void {
  currentBug = id
}
export function getBug(): string | null {
  return currentBug
}

/** Мутация по id (id глобально уникален) */
export function findMutation(id: string): Mutation | undefined {
  for (const list of Object.values(MUTATIONS)) {
    const m = list.find(x => x.id === id)
    if (m) return m
  }
  return undefined
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
}

/** Отдаёт файл полигона с применённой мутацией (или undefined — пусть работает static) */
export function serveBuggedFile(urlPath: string): { content: string; contentType: string } | undefined {
  if (!currentBug) return undefined
  const mut = findMutation(currentBug)
  if (!mut || mut.file.startsWith('api:')) return undefined

  let rel = decodeURIComponent(urlPath)
  if (rel.startsWith('/playground/')) rel = rel.slice('/playground/'.length)
  rel = rel.replace(/^\//, '')
  if (!rel || rel.includes('..')) return undefined
  if (rel !== mut.file) return undefined

  const full = path.join(PLAYGROUND, rel)
  if (!fs.existsSync(full)) return undefined
  const original = fs.readFileSync(full, 'utf-8')
  if (!original.includes(mut.find)) return undefined // мутация не применилась — не подделываем
  return {
    content: original.replace(mut.find, mut.replace),
    contentType: MIME[path.extname(full)] ?? 'application/octet-stream',
  }
}

/** Стартовая самопроверка: все find-строки существуют в файлах полигона */
export function validateMutations(): void {
  let bad = 0
  for (const [stepId, list] of Object.entries(MUTATIONS)) {
    for (const m of list) {
      if (m.file.startsWith('api:')) continue
      const full = path.join(PLAYGROUND, m.file)
      if (!fs.existsSync(full)) {
        console.warn(`[mutations] ⚠ ${stepId}: файла нет: ${m.file}`)
        bad++
        continue
      }
      if (!fs.readFileSync(full, 'utf-8').includes(m.find)) {
        console.warn(`[mutations] ⚠ ${stepId}: find-строка не найдена в ${m.file} — «${m.desc}»`)
        bad++
      }
    }
  }
  console.log(bad === 0
    ? `[mutations] ✓ ${Object.keys(MUTATIONS).length} заданий с мутациями, все find-строки на месте`
    : `[mutations] ⚠ ${bad} проблемных мутаций`)
}

// ═══ Запрещённые паттерны в коде ученика (проверяются сервером, скрыто) ═══
// Общие для всех pw-задач:
export const PW_FORBIDDEN: { re: RegExp; why: string }[] = [
  { re: /waitForTimeout\s*\(/, why: 'waitForTimeout — это сон, а не ожидание. Жди условия: await expect(...), waitFor, waitForURL' },
  { re: /locator\s*\(\s*['"`]xpath=/i, why: 'XPath запрещён без причины — используй getBy*-локаторы' },
  { re: /:\s*any\b|as any/, why: 'any запрещён — типизируй явно' },
  { re: /\bprocess\b/, why: 'process недоступен в тестах: режим прогона не должен быть детектируем' },
  { re: /\btest\s*\.\s*info\b/, why: 'test.info() недоступен: тест не должен знать контекст прогона' },
  { re: /\bimport\s*\(\s*['"`]/, why: 'динамический импорт запрещён — только import from @playwright/test' },
  { re: /\brequire\s*\(/, why: 'require запрещён — только import from @playwright/test' },
  { re: /\bfrom\s+['"](?!@playwright\/test['"])\w/, why: 'импортировать можно только @playwright/test' },
  { re: /^\s*import\s+['"](?!@playwright\/test['"])/m, why: 'импортировать можно только @playwright/test' },
  { re: /\bfs\s*\.\s*(readFile|writeFile|existsSync|appendFile|copyFile|mkdir|readdir|unlink)/, why: 'fs недоступен в тестах' },
]
// Для ts-задач:
export const TS_FORBIDDEN: { re: RegExp; why: string }[] = [
  { re: /:\s*any\b|as any/, why: 'any запрещён — типизируй явно' },
  { re: /\bprocess\b/, why: 'process запрещён в ts-заданиях: успех определяется только скрытыми проверками, выполненными до конца' },
]
// Запрещённые паттерны конкретных заданий (нашёл → отклонено):
export const TASK_FORBIDDEN: Record<string, { re: RegExp; why: string }[]> = {
  // «почини флейк»: решение обязано избавиться от исходных антипаттернов
  'm6l2s1': [
    { re: /\.isVisible\s*\(/, why: 'isVisible() + if — проверка без ретрая. Используй await expect(...).toBeVisible()/toBeHidden()' },
    { re: /innerText\s*\(/, why: 'innerText без ожидания — используй await expect(...).toContainText()' },
  ],
}

// Обязательные паттерны конкретных заданий (НЕ нашёл → отклонено):
export const TASK_REQUIRED: Record<string, { re: RegExp; why: string }[]> = {
  // экзамен: тестируем ИМЕННО незнакомое приложение, все три сценария
  'm10l1s1': [
    { re: /\/library\.html/, why: 'экзамен сдается на приложении /library.html — открой его и тестируй его' },
    { re: /getByPlaceholder\s*\(\s*['"`]Поиск/, why: 'не найдена работа с поиском — первый сценарий экзамена (search filters catalog)' },
    { re: /Взять|take/i, why: 'не найден сценарий взятия книги (taking a book decreases copies)' },
    { re: /Вернуть|return/i, why: 'не найден сценарий возврата книги (return restores copies)' },
    { re: /\.empty/, why: 'не проверено пустое состояние поиска (ничего не найдено)' },
  ],
}


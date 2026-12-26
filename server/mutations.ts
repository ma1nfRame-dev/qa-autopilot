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
  // Каждый баг привязан к одному из трёх обязательных сценариев:
  //   1) search filters catalog  2) taking a book  3) return restores
  'm10l1s1': [
    M('m10l1', 'library.html', 'поиск перестал фильтровать (сценарий search)', "b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query)", 'true'),
    M('m10l1', 'library.html', 'взятие книги не уменьшает остаток (сценарий take)', '    book.copies--;\n', ''),
    M('m10l1', 'library.html', 'возврат не подтверждается тостом (сценарий return)', "'↩️ Возвращена: ' + book.title", "'↩️ Книга сдана: ' + book.title"),
  ],

  // ── дриллы: баги именно под сценарий дрила ──
  'm2l1d1': [
    M('m2l1d1', 'todo.html', 'счётчик переехал на другой id', '<b id="counter">', '<b id="counter-old">'),
    M('m2l1d1', 'todo.html', 'кнопка Add переименована', '>Add</button>', '>Добавить</button>'),
  ],
  'm2l2d1': [
    M('m2l2d1', 'todo.html', 'placeholder поля ввода изменился', 'placeholder="Новая задача..."', 'placeholder="Новая задача"'),
    M('m2l2d1', 'todo.html', 'счётчик переехал на другой id', '<b id="counter">', '<b id="counter-old">'),
  ],
  'm2l3d1': [
    M('m2l3d1', 'todo.html', 'кнопка Add не добавляет задачи', 'tasks.push({ text, done: false });', ''),
    M('m2l3d1', 'todo.html', 'счётчик всегда показывает 0', "document.getElementById('counter').textContent = tasks.filter(t => !t.done).length;", "document.getElementById('counter').textContent = '0';"),
  ],
  'm2l4d1': [
    M('m2l4d1', 'form.html', 'ошибка формы не показывается', "err.className = 'msg err';", "err.className = 'msg';"),
    M('m2l4d1', 'form.html', 'форма принимает пустую страну', 'if (!name || !email || !country) {', 'if (false) {'),
  ],
  'm8l1d1': [
    M('m8l1d1', 'form.html', 'ошибка формы не показывается', "err.className = 'msg err';", "err.className = 'msg';"),
    M('m8l1d1', 'form.html', 'форма принимает всё подряд', 'if (!name || !email || !country) {', 'if (false) {'),
  ],
  'm3l2d1': [
    M('m3l2d1', 'todo.html', 'кнопка Add не добавляет задачи', 'tasks.push({ text, done: false });', ''),
    M('m3l2d1', 'todo.html', 'счётчик всегда показывает 0', "document.getElementById('counter').textContent = tasks.filter(t => !t.done).length;", "document.getElementById('counter').textContent = '0';"),
  ],
}

// ═══ Алиасы мутаций для дриллов ═══
// Дрилл тестирует ту же страницу, что и родительская задача → наследует её баги.
export const MUTATION_ALIASES: Record<string, string> = {
}

/** Мутации для задачи: свои или унаследованные от родителя-дрила */
export function getMutationsFor(safeId: string): Mutation[] | undefined {
  const own = MUTATIONS[safeId]
  if (own) return own
  const alias = MUTATION_ALIASES[safeId]
  if (alias) return MUTATIONS[alias]
  return undefined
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


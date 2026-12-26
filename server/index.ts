import express from 'express'
import path from 'path'
import fs from 'fs'
import { load, save, Progress } from './store'
import { runUserTest } from './runner'
import { ACHIEVEMENTS } from './achievements'
import { PORT, HOST } from './config'
import { setBug, getBug, serveBuggedFile, validateMutations } from './mutations'

const app = express()
app.use(express.json({ limit: '2mb' }))

const ROOT = path.join(__dirname, '..')

// Ученик ходит только со своей машины: слушаем 127.0.0.1 и отвергаем чужие Host
const ALLOWED_HOSTS = /^(localhost|127\.0\.0\.1)(:\d+)?$/

app.use((req, res, next) => {
  const host = req.headers.host || ''
  if (!ALLOWED_HOSTS.test(host)) {
    res.status(421).type('text/plain').send('Misdirected Request: unexpected Host header')
    return
  }
  next()
})

// ── мутации полигона: активный баг подменяет файл ──
app.use((req, res, next) => {
  if (req.method === 'GET') {
    const bugged = serveBuggedFile(req.url)
    if (bugged) {
      res.type(bugged.contentType).send(bugged.content)
      return
    }
  }
  next()
})

// --- учебный полигон (сайт-мишень для тестов) ---
// в корне: page.goto('/login.html') с baseURL сервера попадает прямо сюда
app.use(express.static(path.join(ROOT, 'playground')))
// и по /playground/* — для ссылок из интерфейса
app.use('/playground', express.static(path.join(ROOT, 'playground')))

// --- API полигона (для модуля API-тестирования) ---
const pgApi = express.Router()
pgApi.use((req, res, next) => { setTimeout(next, 250) }) // реалистичная задержка сети

pgApi.get('/products', (req, res) => {
  res.json({
    products: [
      { id: 1, name: 'Playwright Mug', price: 1200, stock: 5, tags: ['drink', 'office'] },
      { id: 2, name: 'TS Sticker Pack', price: 350, stock: 12, tags: ['decor'] },
      { id: 3, name: 'QA Hoodie', price: 4500, stock: 3, tags: ['clothes'] },
      { id: 4, name: 'Bug Hunter Mousepad', price: 1800, stock: 0, tags: ['office'] },
    ],
    total: 4,
  })
})

pgApi.get('/users/:id', (req, res) => {
  const users: Record<string, any> = {
    '1': { id: 1, name: 'Anna Smirnova', dept: 'QA', salary: 120000, active: true },
    '2': { id: 2, name: 'Boris Kim', dept: 'Dev', salary: 180000, active: true },
  }
  const u = users[req.params.id]
  if (u) res.json(u)
  else res.status(404).json({ error: 'User not found', id: req.params.id })
})

pgApi.post('/login', (req, res) => {
  const { username, password } = req.body || {}
  // мутации для задания m7l1s3: ломаем контракт логина
  const bug = getBug()
  if (bug === 'm7l1:notoken' && username === 'student' && password === 'qwerty123') {
    res.json({ ok: true })
    return
  }
  if (bug === 'm7l1:alwaysok') {
    res.status(200).json({ ok: true, token: 'fake-jwt-token', user: { name: username } })
    return
  }
  if (username === 'student' && password === 'qwerty123') {
    res.json({ ok: true, token: 'fake-jwt-token-' + Date.now(), user: { name: username, role: 'student' } })
  } else {
    res.status(401).json({ ok: false, error: 'Invalid credentials' })
  }
})

pgApi.post('/cart', (req, res) => {
  const { items } = req.body || {}
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ ok: false, error: 'items must be a non-empty array' })
    return
  }
  const prices: Record<number, number> = { 1: 1200, 2: 350, 3: 4500, 4: 1800 }
  let total = 0
  for (const it of items) {
    if (!prices[it.id]) { res.status(400).json({ ok: false, error: `Unknown product id: ${it.id}` }); return }
    total += prices[it.id] * (it.qty || 1)
  }
  res.status(201).json({ ok: true, total, orderId: 'ORD-' + Math.floor(Math.random() * 100000) })
})

app.use('/playground/api', pgApi)
// короткие пути для задач курса: POST /api/login, GET /api/products...
// (не пересекаются с тренажёрными /api/progress, /api/run-test)
app.use('/api', pgApi)

// --- скриншоты проваленных тестов ---
app.get('/api/artifact/*', (req, res) => {
  const rel = decodeURIComponent((req.params as Record<string, string>)[0] || '')
  const file = path.join(ROOT, 'arena', 'test-results', rel)
  if (file.startsWith(path.join(ROOT, 'arena')) && fs.existsSync(file)) {
    res.sendFile(file)
  } else {
    res.status(404).end()
  }
})

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000)
}

// --- прогресс ---
app.get('/api/progress', (req, res) => {
  res.json(load())
})

app.post('/api/progress/step', (req, res) => {
  const { stepId, kind, xp, quiz } = req.body as {
    stepId: string; kind: 'theory' | 'quiz' | 'code'; xp: number; quiz?: { correct: boolean; picked: number }
  }
  const p = load()

  // стрик: обновляется при любой активности
  const t = today()
  if (p.streak.lastDay !== t) {
    const gap = p.streak.lastDay ? daysBetween(p.streak.lastDay, t) : 999
    p.streak.count = gap === 1 ? p.streak.count + 1 : 1
    p.streak.lastDay = t
  }

  if (quiz) p.quizAnswers[stepId] = { ...quiz, ts: Date.now() }
  // неверный ответ в квизе → на повторение (1/3/7 дней)
  if (quiz && !quiz.correct) p.mistakes[stepId] = { kind: 'quiz', ts: Date.now(), stage: 0 }

  const isNew = !p.completedSteps[stepId]
  if (isNew) {
    p.completedSteps[stepId] = Date.now()
    const gain = Math.max(0, xp || 0)
    p.xp += gain
    p.xpByStep[stepId] = gain
  }
  if (kind === 'code') p.codeRuns++

  const newly = ACHIEVEMENTS.filter(a => !p.achievements.includes(a.id) && a.check(p))
  p.achievements.push(...newly.map(a => a.id))

  save(p)
  res.json({ progress: p, isNew, newAchievements: newly })
})

// снять отметку выполнения (для чек-листа трека)
// --- снять отметку: XP за шаг возвращается (накрутка невозможна) ---
app.post('/api/progress/unstep', (req, res) => {
  const { stepId } = req.body as { stepId: string }
  const p = load()
  delete p.completedSteps[stepId]
  delete p.quizAnswers[stepId]
  const gain = p.xpByStep[stepId] ?? 0
  if (gain > 0) {
    p.xp = Math.max(0, p.xp - gain)
    delete p.xpByStep[stepId]
  }
  save(p)
  res.json({ progress: p })
})

// --- ошибка в задании: на повторение, интервал 1 день (stage 0), ошибка на повторе — заново ---
app.post('/api/progress/mistake', (req, res) => {
  const { stepId, kind } = req.body as { stepId: string; kind: 'quiz' | 'code' }
  const p = load()
  p.mistakes[stepId] = { kind: kind === 'quiz' ? 'quiz' : 'code', ts: Date.now(), stage: 0 }
  save(p)
  res.json({ progress: p })
})

// --- успешное повторение: следующий интервал (1 → 3 → 7); после третьего успеха запись удаляется ---
app.post('/api/progress/repeat-success', (req, res) => {
  const { stepId } = req.body as { stepId: string }
  const p = load()
  const rec = p.mistakes[stepId]
  if (rec) {
    rec.stage++
    rec.ts = Date.now()
    if (rec.stage >= 3) delete p.mistakes[stepId]
  }
  save(p)
  res.json({ progress: p })
})

app.post('/api/progress/mistake-clear', (req, res) => {
  const { stepId } = req.body as { stepId: string }
  const p = load()
  delete p.mistakes[stepId]
  save(p)
  res.json({ progress: p })
})

app.post('/api/progress/reset', (req, res) => {
  save({
    xp: 0,
    streak: { count: 0, lastDay: null },
    completedSteps: {},
    xpByStep: {},
    quizAnswers: {},
    mistakes: {},
    achievements: [],
    codeRuns: 0,
    startedAt: Date.now(),
  })
  res.json({ ok: true })
})

// --- запуск кода ученика ---
app.post('/api/run-test', async (req, res) => {
  const { stepId, code, mode } = req.body as { stepId: string; code: string; mode?: 'pw' | 'ts' }
  if (!stepId || typeof code !== 'string') {
    res.status(400).json({ error: 'stepId and code required' })
    return
  }
  // защита от выхода за пределы арены в имени файла
  const safeId = stepId.replace(/[^a-zA-Z0-9_-]/g, '')
  try {
    const result = await runUserTest(safeId, code, mode === 'ts' ? 'ts' : 'pw')
    res.json(result)
  } catch (e: any) {
    res.status(500).json({ error: String(e?.message || e) })
  }
})

// --- внутренний shutdown для CI-скрипта (только с ALLOW_SHUTDOWN=1) ---
app.post('/api/__shutdown', (req, res) => {
  if (process.env.ALLOW_SHUTDOWN === '1') {
    res.json({ ok: true })
    setTimeout(() => process.exit(0), 150)
  } else {
    res.status(403).end()
  }
})

// --- production: раздаём собранный фронт ---
app.use(express.static(path.join(ROOT, 'dist')))
app.get(/^\/(?!api|playground).*/, (req, res) => {
  res.sendFile(path.join(ROOT, 'dist', 'index.html'))
})

app.listen(PORT, HOST, () => {
  validateMutations()
  console.log(`\n  🚀 QA Autopilot server:  http://127.0.0.1:${PORT}`)
  console.log(`  🎯 Playground (мишень):  http://127.0.0.1:${PORT}/playground/login.html\n`)
})

import { useEffect, useMemo, useState } from 'react'
import { CURRICULUM, Lesson, Module, stepXp } from './curriculum'
import { ROADMAP, RoadDay, ALL_DAYS } from './roadmap'
import { api } from './api'
import {
  Progress,
  totalSteps,
  levelInfo,
  currentRank,
  moduleDone,
  lessonDone,
  startedLesson,
  pct,
  rankLabel,
  entranceScore,
  examPassed,
} from './progress'
import LessonView from './LessonView'

const ACHIEVEMENT_META: Record<string, { icon: string; title: string; desc: string }> = {
  'first-step': { icon: '👣', title: 'Первый шаг', desc: 'Заверши первый шаг обучения' },
  'first-test': { icon: '🚀', title: 'Hello, Test!', desc: 'Первый реальный Playwright-тест' },
  'xp-100': { icon: '🔥', title: 'Разогрев', desc: '100 XP' },
  'xp-500': { icon: '⚡', title: 'В потоке', desc: '500 XP' },
  'streak-3': { icon: '📅', title: 'Три дня подряд', desc: 'Стрик 3 дня' },
  'streak-7': { icon: '🏆', title: 'Неделя дисциплины', desc: 'Стрик 7 дней' },
  'steps-25': { icon: '🎯', title: 'Четверть пути', desc: '25 шагов' },
  'steps-60': { icon: '🧭', title: 'Половина пути', desc: '60 шагов' },
  'code-20': { icon: '⌨️', title: 'Руки в коде', desc: '20 запусков кода' },
}

export default function App() {
  const [progress, setProgress] = useState<Progress | null>(null)
  const [lesson, setLesson] = useState<{ lesson: Lesson; module: Module } | null>(null)
  const [tab, setTab] = useState<'path' | 'roadmap' | 'stats'>('roadmap')

  useEffect(() => {
    api.getProgress().then(setProgress)
  }, [])

  const doneCount = useMemo(
    () => (progress ? Object.keys(progress.completedSteps).length : 0),
    [progress],
  )
  const lvl = progress ? levelInfo(progress.xp) : { level: 1, cur: 0, need: 120 }

  if (!progress) {
    return <div className="boot">Загрузка тренажёра…</div>
  }

  if (lesson) {
    return (
      <LessonView
        lesson={lesson.lesson}
        module={lesson.module}
        progress={progress}
        onProgress={(p) => setProgress(p)}
        onExit={() => setLesson(null)}
      />
    )
  }

  const nextStepId = findNextStep(progress)

  return (
    <div className="app">
      {/* ── Верхняя панель ── */}
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">🤖</span>
          <span className="brand-name">QA Autopilot</span>
          <span className="brand-sub">TS + Playwright → Middle</span>
        </div>
        <div className="topstats">
          <div className="stat flame" title="Дни занятий подряд">
            <span className="stat-icon">🔥</span>
            <b>{progress.streak.count}</b>
          </div>
          <div className="stat" title="Опыт">
            <span className="stat-icon">💎</span>
            <b>{progress.xp}</b> XP
          </div>
          <div className="stat" title="Уровень">
            <span className="stat-icon">⚡</span>
            ур. <b>{lvl.level}</b>
          </div>
          <div className="stat" title="Ранг">
            <span className="stat-icon">🎖️</span>
            <b>{currentRank(progress)}</b>
          </div>
        </div>
      </header>

      <div className="xpbar-wrap" title={`${doneCount} из ${totalSteps} шагов`}>
        <div className="xpbar" style={{ width: `${pct(doneCount, totalSteps)}%` }} />
      </div>

      {/* ── Табы ── */}
      <nav className="tabs">
        <button className={tab === 'roadmap' ? 'active' : ''} onClick={() => setTab('roadmap')}>
          📅 Трек 30 дней
        </button>
        <button className={tab === 'path' ? 'active' : ''} onClick={() => setTab('path')}>
          🗺️ Путь обучения
        </button>
        <button className={tab === 'stats' ? 'active' : ''} onClick={() => setTab('stats')}>
          📊 Прогресс и ачивки
        </button>
        {nextStepId && (
          <button className="continue-btn" onClick={() => openLesson(nextStepId.moduleId, nextStepId.lessonId, setLesson)}>
            ▶ Продолжить
          </button>
        )}
      </nav>

      {tab === 'roadmap' && (
        <RoadmapTab progress={progress} setProgress={setProgress} openLessonById={(lid) => {
          for (const m of CURRICULUM) {
            const l = m.lessons.find(x => x.id === lid)
            if (l) { setLesson({ lesson: l, module: m }); return }
          }
        }} />
      )}

      {tab === 'path' ? (
        <main className="path">
          {CURRICULUM.map((m) => {
            const steps = m.lessons.flatMap(l => l.steps)
            const done = steps.filter(s => progress.completedSteps[s.id]).length
            const isDone = moduleDone(m, progress)
            return (
              <section className="module-block" key={m.id}>
                <div className={`module-header ${isDone ? 'done' : ''}`}>
                  <span className="module-icon">{m.icon}</span>
                  <div className="module-title">
                    <h2>{m.title}</h2>
                    <p>{m.subtitle}</p>
                  </div>
                  <span className={`rank-badge rank-${m.rank}`}>{rankLabel(m.rank)}</span>
                  <span className="module-progress">
                    {done}/{steps.length}
                  </span>
                </div>
                {/* Дорожка уроков — переход только после освоения предыдущего */}
                <div className="lesson-track">
                  {m.lessons.map((l, i) => {
                    const ldone = lessonDone(l.id, progress)
                    const lstarted = startedLesson(l.id, progress)
                    const unlocked = lessonUnlocked(l.id, progress)
                    const boss = l.title.startsWith('BOSS') || l.title.includes('ФИНАЛЬНЫЙ')
                    const offset = i % 2 === 0 ? 'left' : 'right'
                    const clickable = unlocked || ldone
                    return (
                      <div key={l.id} className={`lesson-node ${offset} ${ldone ? 'done' : lstarted && clickable ? 'started' : unlocked || ldone ? 'open' : 'locked'}`}>
                        <button
                          className="node-btn"
                          onClick={() => clickable && setLesson({ lesson: l, module: m })}
                          title={clickable ? l.title : '🔒 Заверши предыдущий урок'}
                        >
                          <span className="node-icon">{lockedLabel(boss, ldone, unlocked)}</span>
                        </button>
                        <div className="node-label">
                          <span className="node-title">{boss ? '⚔️ ' : ''}{l.title}</span>
                          <span className="node-xp">
                            {l.steps.reduce((a, s) => a + stepXp(s), 0)} XP
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )
          })}
          <footer className="path-footer">
            Сделал всё? Открой <b>Полигон</b> и тренируйся свободно ·
            <a href="/playground/login.html" target="_blank"> playground</a>
          </footer>
        </main>
      ) : (
        <main className="stats">
          <div className="stats-grid">
            <div className="stat-card big">
              <h3>Общий прогресс</h3>
              <div className="big-num">{pct(doneCount, totalSteps)}%</div>
              <p>{doneCount} из {totalSteps} шагов · путь до Middle</p>
              <div className="bigbar"><div style={{ width: `${pct(doneCount, totalSteps)}%` }} /></div>
            </div>
            <div className="stat-card">
              <h3>🔥 Стрик</h3>
              <div className="big-num">{progress.streak.count}</div>
              <p>{progress.streak.lastDay ? `последняя активность: ${progress.streak.lastDay}` : 'начни сегодня!'}</p>
            </div>
            <div className="stat-card">
              <h3>⌨️ Запусков кода</h3>
              <div className="big-num">{progress.codeRuns}</div>
              <p>реальных прогонов тестов</p>
            </div>
            <div className="stat-card">
              <h3>💎 Опыт</h3>
              <div className="big-num">{progress.xp}</div>
              <p>уровень {lvl.level}: {lvl.cur}/{lvl.need}</p>
            </div>
          </div>

          <h3 className="ach-title">🏅 Достижения ({progress.achievements.length}/{Object.keys(ACHIEVEMENT_META).length})</h3>
          <div className="ach-grid">
            {Object.entries(ACHIEVEMENT_META).map(([id, a]) => {
              const has = progress.achievements.includes(id)
              return (
                <div className={`ach-card ${has ? 'has' : ''}`} key={id} title={a.desc}>
                  <span className="ach-icon">{has ? a.icon : '🔒'}</span>
                  <span className="ach-name">{a.title}</span>
                  <span className="ach-desc">{a.desc}</span>
                </div>
              )
            })}
          </div>

          <button
            className="danger-link"
            onClick={() => {
              if (confirm('Сбросить ВЕСЬ прогресс и начать заново?')) {
                fetch('/api/progress/reset', { method: 'POST' }).then(() => api.getProgress().then(setProgress))
              }
            }}
          >
            Сбросить прогресс
          </button>
        </main>
      )}
    </div>
  )
}

// ── helpers ──

const FLAT_LESSONS: Lesson[] = CURRICULUM.flatMap(m => m.lessons)

/** Урок открыт, если все шаги предыдущего урока завершены (первый — всегда) */
function lessonUnlocked(lessonId: string, progress: Progress): boolean {
  const idx = FLAT_LESSONS.findIndex(l => l.id === lessonId)
  if (idx <= 0) return true
  const prev = FLAT_LESSONS[idx - 1]
  return prev.steps.every(s => progress.completedSteps[s.id])
}

function lockedLabel(boss: boolean, done: boolean, unlocked: boolean): string {
  if (done) return '✅'
  if (!unlocked) return '🔒'
  if (boss) return '⚔️'
  return '▶'
}

function findNextStep(progress: Progress): { moduleId: string; lessonId: string } | null {
  for (const m of CURRICULUM) {
    for (const l of m.lessons) {
      if (!lessonDone(l.id, progress)) return { moduleId: m.id, lessonId: l.id }
    }
  }
  return null
}

function openLesson(
  moduleId: string,
  lessonId: string,
  setLesson: (v: { lesson: Lesson; module: Module } | null) => void,
) {
  const m = CURRICULUM.find(x => x.id === moduleId)
  const l = m?.lessons.find(x => x.id === lessonId)
  if (m && l) setLesson({ lesson: l, module: m })
}

// ═══════════════════ 📅 ТРЕК 30 ДНЕЙ ═══════════════════

function RoadmapTab({
  progress,
  setProgress,
  openLessonById,
}: {
  progress: Progress
  setProgress: (p: Progress) => void
  openLessonById: (lessonId: string) => void
}) {
  const doneDays = ALL_DAYS.filter(d => progress.completedSteps[d.id]).length
  const entrance = entranceScore(progress)
  const exam = examPassed(progress)

  const toggleDay = async (day: RoadDay) => {
    if (progress.completedSteps[day.id]) {
      const res = await api.uncompleteStep(day.id)
      setProgress(res.progress)
    } else {
      const res = await api.completeStep({ stepId: day.id, kind: 'theory', xp: 0 })
      setProgress(res.progress)
    }
  }

  const todayIndex = doneDays // условно: следующий незакрытый день = «сегодня»

  return (
    <main className="roadmap">
      <div className="roadmap-hero">
        <h2>🎯 Цель: Middle AQA за 30 дней</h2>
        <p>
          {Math.round(TOTAL_HOURS)} часов практики · 1–3 ч в день · 5 недель
          · закрыто <b>{doneDays}/{ALL_DAYS.length}</b> дней
        </p>
        <div className="bigbar"><div style={{ width: `${pct(doneDays, ALL_DAYS.length)}%` }} /></div>
        <p className="roadmap-hint">
          Отмечай день ✅ только когда сделал всё из списка. Навыки, которые должен уметь решать руками, — в файле <b>SKILLS.md</b> рядом с проектом.
        </p>
        {entrance.done && (
          <p className="entrance-line">
            🩺 Входной тест: <b>{entrance.correct}/{entrance.total}</b> → 👑 Экзамен: {exam ? <b className="ok-text">сдан ✅</b> : <b>не сдан</b>} {exam && entrance.correct < 8 && <span style={{ color: 'var(--muted)' }}>(заметный рост от входного — так и должно быть)</span>}
          </p>
        )}
      </div>

      <RepeatBlock progress={progress} setProgress={setProgress} openLessonById={openLessonById} />

      {ROADMAP.map(week => {
        const weekDone = week.days.filter(d => progress.completedSteps[d.id]).length
        return (
          <section className="week-block" key={week.n}>
            <div className="week-header">
              <span className="week-num">Неделя {week.n}</span>
              <span className="week-goal">{week.goal}</span>
              <span className={`rank-badge rank-${week.rank.toLowerCase().replace('+', '-plus')}`}>{week.rank}</span>
              <span className="module-progress">{weekDone}/{week.days.length}</span>
            </div>

            {week.days.map((d, i) => {
              const done = !!progress.completedSteps[d.id]
              const isToday = !done && ALL_DAYS.findIndex(x => x.id === d.id) === todayIndex
              return (
                <div className={`day-card ${done ? 'done' : isToday ? 'today' : ''}`} key={d.id}>
                  <button className="day-check" onClick={() => toggleDay(d)} title={done ? 'Снять отметку' : 'Отметить день выполненным'}>
                    {done ? '✅' : isToday ? '▶' : ''}
                  </button>
                  <div className="day-main">
                    <div className="day-title">
                      <b>День {(week.n - 1) * 7 + i + 1}. {d.title}</b>
                      <span className="day-minutes">⏱ {d.minutes} мин</span>
                      {isToday && <span className="today-badge">сегодня</span>}
                    </div>
                    <ul className="day-items">
                      {d.items.map((it, j) => <li key={j}>{it}</li>)}
                    </ul>
                    {d.practice && <div className="day-practice">💪 {d.practice}</div>}
                    {d.lessonId && !done && (
                      <button className="link-btn" onClick={() => openLessonById(d.lessonId!)}>
                        → Открыть урок в тренажёре
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </section>
        )
      })}
    </main>
  )
}

const TOTAL_HOURS = ALL_DAYS.reduce((a, d) => a + d.minutes, 0) / 60

// ═══ Повторения ошибок: квизы/задания с ошибкой возвращаются через 1/3/7 дней ═══

const STEP_LESSON = new Map<string, { lesson: Lesson; module: Module }>()
for (const m of CURRICULUM) for (const l of m.lessons) STEP_LESSON.set(l.id, { lesson: l, module: m })

function RepeatBlock({
  progress,
  setProgress,
  openLessonById,
}: {
  progress: Progress
  setProgress: (p: Progress) => void
  openLessonById: (lessonId: string) => void
}) {
  const now = Date.now()
  const DAY = 86_400_000
  const INTERVALS = [1, 3, 7]
  const due: { stepId: string; kind: string; stage: number; overdueDays: number }[] = []
  for (const [stepId, rec] of Object.entries(progress.mistakes || {})) {
    const dueAt = rec.ts + INTERVALS[Math.min(rec.stage, 2)] * DAY
    if (now >= dueAt) {
      due.push({ stepId, kind: rec.kind, stage: rec.stage, overdueDays: Math.ceil((now - dueAt) / DAY) })
    }
  }

  if (due.length === 0) return null

  return (
    <section className="repeat-block">
      <h3>🔁 К повторению ({due.length}) — успех переводит к следующему интервалу (1 → 3 → 7 дней), третий успех закрывает тему</h3>
      {due.map(d => {
        const found = [...STEP_LESSON.values()].find(x => x.lesson.steps.some(s => s.id === d.stepId))
        const title = found ? found.lesson.title : d.stepId
        const nextAfterSuccess = INTERVALS[Math.min(d.stage + 1, 2)]
        return (
          <div className="repeat-card" key={d.stepId}>
            <span className="repeat-icon">{d.kind === 'quiz' ? '❓' : '⌨️'}</span>
            <span className="repeat-title">
              {title} — ошибка в {d.kind === 'quiz' ? 'квизе' : 'задании'} · повторение <b>{d.stage + 1} из 3</b> (интервал {INTERVALS[Math.min(d.stage, 2)]} дн.), просрочено на {d.overdueDays} дн.
            </span>
            {found && (
              <button className="link-btn" onClick={() => openLessonById(found.lesson.id)}>
                → Повторить урок
              </button>
            )}
            <span className="repeat-next">успех → следующий интервал {nextAfterSuccess} дн.</span>
          </div>
        )
      })}
    </section>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import hljs from 'highlight.js/lib/core'
import ts from 'highlight.js/lib/languages/typescript'
import bash from 'highlight.js/lib/languages/bash'
import yaml from 'highlight.js/lib/languages/yaml'
import 'highlight.js/styles/atom-one-dark.css'
import { Lesson, Module, Step, stepXp } from './curriculum'
import { api, RunResult } from './api'
import { Progress } from './progress'
import Editor from './Editor'

hljs.registerLanguage('ts', ts)
hljs.registerLanguage('typescript', ts)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('yaml', yaml)

interface Props {
  lesson: Lesson
  module: Module
  progress: Progress
  onProgress: (p: Progress) => void
  onExit: () => void
}

export default function LessonView({ lesson, module: mod, progress, onProgress, onExit }: Props) {
  const [idx, setIdx] = useState(() => {
    // продолжаем с первого незавершённого шага
    const i = lesson.steps.findIndex(s => !progress.completedSteps[s.id])
    return i === -1 ? 0 : i
  })
  const [toast, setToast] = useState<string | null>(null)

  const step = lesson.steps[idx]
  const isLast = idx === lesson.steps.length - 1

  const finish = async (kind: Step['kind'], quiz?: { correct: boolean; picked: number }) => {
    const res = await api.completeStep({
      stepId: step.id,
      kind,
      xp: stepXp(step),
      quiz,
    })
    onProgress(res.progress)
    if (res.isNew && res.newAchievements.length > 0) {
      setToast(res.newAchievements.map(a => `${a.icon} Ачивка: ${a.title}!`).join(' · '))
      setTimeout(() => setToast(null), 4000)
    }
  }

  const next = () => {
    if (isLast) onExit()
    else setIdx(i => i + 1)
  }

  return (
    <div className="lesson-view">
      <header className="lesson-topbar">
        <button className="back-btn" onClick={onExit}>← Выход</button>
        <div className="lesson-crumb">
          <span className="crumb-module">{mod.icon} {mod.title}</span>
          <span className="crumb-sep">/</span>
          <span className="crumb-lesson">{lesson.title}</span>
        </div>
        <div className="step-dots">
          {lesson.steps.map((s, i) => (
            <span
              key={s.id}
              className={`dot ${i < idx ? 'past' : i === idx ? 'now' : ''} ${
                progress.completedSteps[s.id] ? 'done' : ''
              }`}
            />
          ))}
        </div>
      </header>

      <div className="lesson-body">
        {step.kind === 'theory' && (
          <TheoryStep
            key={step.id}
            step={step}
            onDone={() => finish('theory').then(next)}
          />
        )}
        {step.kind === 'quiz' && (
          <QuizStep
            key={step.id}
            step={step}
            onDone={(correct, picked) => {
              if (!correct) void api.reportMistake(step.id, 'quiz').catch(() => {})
              if (correct && progress.mistakes?.[step.id]) {
                void api.repeatSuccess(step.id).then(r => onProgress(r.progress)).catch(() => {})
              }
              return finish('quiz', { correct, picked }).then(next)
            }}
          />
        )}
        {step.kind === 'code' && (
          <CodeStep
            key={step.id}
            step={step}
            alreadyDone={!!progress.completedSteps[step.id]}
            progress={progress}
            onProgress={onProgress}
            onDone={() => finish('code')}
          />
        )}
      </div>

      {toast && <div className="toast-ach">{toast}</div>}
    </div>
  )
}

// ══════════════════════ THEORY ══════════════════════

function TheoryStep({ step, onDone }: { step: Extract<Step, { kind: 'theory' }>; onDone: () => void }) {
  const [read, setRead] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // подсветка кода в теории
    if (ref.current) {
      ref.current.querySelectorAll('pre code').forEach(el => hljs.highlightElement(el as HTMLElement))
    }
    const t = setTimeout(() => setRead(true), 4000)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="step-card theory">
      <h1>{step.title}</h1>
      <div className="theory-html" ref={ref} dangerouslySetInnerHTML={{ __html: step.html }} />
      <div className="step-actions">
        <button className={`primary ${read ? '' : 'wait'}`} onClick={onDone} disabled={!read}>
          {read ? 'Понял, далее →' : 'Читаем… (4 сек)'}
        </button>
      </div>
    </div>
  )
}

// ══════════════════════ QUIZ ══════════════════════

function QuizStep({
  step,
  onDone,
}: {
  step: Extract<Step, { kind: 'quiz' }>
  onDone: (correct: boolean, picked: number) => void
}) {
  const [picked, setPicked] = useState<number | null>(null)
  const [showExplain, setShowExplain] = useState(false)
  const correct = picked === step.correct

  // Детерминированный шаффл: сид = id шага → порядок стабилен между рендерами,
  // но разный у разных квизов — верный ответ не «прилипает» к одной позиции
  const order = useMemo(() => {
    let h = 2166136261
    for (let i = 0; i < step.id.length; i++) {
      h ^= step.id.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    const rand = () => {
      h ^= h << 13; h ^= h >>> 17; h ^= h << 5
      return ((h >>> 0) % 10000) / 10000
    }
    const idx = step.options.map((_, i) => i)
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[idx[i], idx[j]] = [idx[j], idx[i]]
    }
    return idx
  }, [step.id])

  return (
    <div className="step-card quiz">
      <h1>Квиз</h1>
      <div className="quiz-question">{step.question}</div>
      <div className="quiz-options">
        {order.map((origIdx, displayIdx) => {
          const opt = step.options[origIdx]
          let cls = 'opt'
          if (showExplain) {
            if (origIdx === step.correct) cls += ' right'
            else if (origIdx === picked) cls += ' wrong'
          } else if (origIdx === picked) cls += ' picked'
          return (
            <button
              key={origIdx}
              className={cls}
              onClick={() => { setPicked(origIdx); setShowExplain(true) }}
              disabled={showExplain}
            >
              <span className="opt-letter">{String.fromCharCode(65 + displayIdx)}</span>
              {opt}
            </button>
          )
        })}
      </div>

      {showExplain && (
        <div className={`quiz-explain ${correct ? 'ok' : 'fail'}`}>
          <b>{correct ? '✅ Верно!' : '❌ Неа.'}</b> {step.explain}
        </div>
      )}

      <div className="step-actions">
        {showExplain && (
          <button
            className="primary"
            onClick={() => onDone(correct, picked!)}
          >
            {correct ? 'Далее →' : 'Ладно, запомнил →'}
          </button>
        )}
      </div>
    </div>
  )
}

// ══════════════════════ CODE ══════════════════════

const LS_KEY = (id: string) => `aqa-code-${id}`

const HINT_LABELS = ['идея', 'фрагмент кода', 'детали реализации', 'последний шаг']

function CodeStep({
  step,
  alreadyDone,
  progress,
  onProgress,
  onDone,
}: {
  step: Extract<Step, { kind: 'code' }>
  alreadyDone: boolean
  progress: Progress
  onProgress: (p: Progress) => void
  onDone: () => void
}) {
  const saved = useMemo(() => localStorage.getItem(LS_KEY(step.id)), [step.id])
  const [code, setCode] = useState(saved ?? step.starter)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<RunResult | null>(null)
  const [failedRuns, setFailedRuns] = useState(0)
  const [hintsShown, setHintsShown] = useState(0)
  const [showSolution, setShowSolution] = useState(false)
  const [solved, setSolved] = useState(alreadyDone)
  const consoleRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef(progress)
  progressRef.current = progress
  const onProgressRef = useRef(onProgress)
  onProgressRef.current = onProgress

  useEffect(() => {
    consoleRef.current?.scrollTo({ top: consoleRef.current.scrollHeight })
  }, [result])

  const run = async () => {
    setRunning(true)
    setResult(null)
    localStorage.setItem(LS_KEY(step.id), code)
    try {
      const r = await api.runTest(step.id, code, step.mode)
      setResult(r)
      if (!r.ok) {
        setFailedRuns(n => n + 1)
        // ошибка в задании → вернётся на повторение через 1/3/7 дней
        const last = localStorage.getItem(`aqa-mistake-${step.id}`)
        if (!last || Date.now() - Number(last) > 10 * 60 * 1000) {
          localStorage.setItem(`aqa-mistake-${step.id}`, String(Date.now()))
          void api.reportMistake(step.id, 'code').catch(() => {})
        }
      }
      if (r.ok) {
        // успешный прогон при активном повторении → следующий интервал (1→3→7)
        if (progressRef.current?.mistakes?.[step.id]) {
          void api.repeatSuccess(step.id).then(res => onProgressRef.current?.(res.progress)).catch(() => {})
        }
      }
      if (r.ok && !solved) {
        setSolved(true)
        onDone()
      }
    } catch (e) {
      setResult({ ok: false, passed: 0, failed: 1, durationMs: 0, output: String(e), errorSummary: 'Ошибка запуска', screenshots: [] })
    } finally {
      setRunning(false)
    }
  }

  const reset = () => {
    if (confirm('Вернуть стартовый шаблон? Твой код будет потерян.')) {
      setCode(step.starter)
      localStorage.removeItem(LS_KEY(step.id))
    }
  }

  return (
    <div className="step-card code">
      <div className="code-head">
        <h1>{step.title}</h1>
        <span className="code-mode">{step.mode === 'pw' ? '🎭 Playwright' : '🌲 TypeScript'}</span>
        {solved && <span className="solved-badge">✅ сдано</span>}
      </div>

      <div className="code-layout">
        <div className="code-left">
          <div className="brief" dangerouslySetInnerHTML={{ __html: step.brief }} />

          {step.page !== 'ts' && (
            <button className="secondary pg-link" onClick={() => api.openPlayground(step.page)}>
              🔗 Открыть страницу полигона
            </button>
          )}

          {/* Подсказки открываются по одной: идея → фрагмент → детали; решение — только после победы */}
          {!solved && (
            <div className="hints">
              {hintsShown > 0 && (
                <ul>
                  {step.hints.slice(0, hintsShown).map((h, i) => (
                    <li key={i}><b>{HINT_LABELS[Math.min(i, HINT_LABELS.length - 1)]}:</b> {h}</li>
                  ))}
                </ul>
              )}
              {hintsShown < step.hints.length ? (
                <button className="link-btn" onClick={() => setHintsShown(n => n + 1)}>
                  💡 Подсказка {hintsShown + 1}/{step.hints.length} — {HINT_LABELS[Math.min(hintsShown, HINT_LABELS.length - 1)]} {hintsShown > 0 && '(сначала попробуй предыдущую!)'}
                </button>
              ) : (
                <span className="hints-done">Все подсказки открыты. Если застрял — реши максимум и открой эталон после победы.</span>
              )}
            </div>
          )}
        </div>

        <div className="code-right">
          <div className="editor-wrap">
            <Editor value={code} onChange={setCode} />
          </div>

          <div className="code-toolbar">
            <button className="run-btn" onClick={run} disabled={running}>
              {running ? '⏳ Запуск…' : '▶ Run'}
            </button>
            <button className="secondary" onClick={reset}>↺ Шаблон</button>
            {solved && (
              <button className="link-btn" onClick={() => setShowSolution(s => !s)}>
                {showSolution ? 'Скрыть решение' : '👁 Показать эталон'}
              </button>
            )}
            {running && <span className="running-note">Код реально выполняется в браузере Chromium…</span>}
          </div>

          {result && (
            <div className={`console ${result.ok ? 'ok' : 'fail'}`} ref={consoleRef}>
              <div className="console-head">
                {result.ok
                  ? `✅ Тест пройден · ${result.durationMs} ms`
                  : `❌ Провалено · ${result.durationMs} ms`}
              </div>
              <pre>{result.output}</pre>
              {result.screenshots.length > 0 && (
                <div className="shots">
                  {result.screenshots.map((s, i) => (
                    <img key={i} src={s} alt={`failure ${i + 1}`} />
                  ))}
                </div>
              )}
            </div>
          )}

          {solved && (
            <div className="step-actions">
              <button className="primary" onClick={() => {
                // завершение урока: вернуться к пути
                (document.querySelector('.back-btn') as HTMLButtonElement)?.click()
              }}>Отлично! К пути →</button>
            </div>
          )}
        </div>
      </div>

      {showSolution && (
        <div className="solution-overlay" onClick={() => setShowSolution(false)}>
          <div className="solution-box" onClick={e => e.stopPropagation()}>
            <h3>👁 Эталонное решение</h3>
            <pre><code>{step.solution}</code></pre>
            <button className="primary" onClick={() => setShowSolution(false)}>Закрыть</button>
          </div>
        </div>
      )}
    </div>
  )
}

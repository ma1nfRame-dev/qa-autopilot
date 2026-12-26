import { CURRICULUM, Module, stepXp } from './curriculum'

export interface Progress {
  xp: number
  streak: { count: number; lastDay: string | null }
  completedSteps: Record<string, number>
  quizAnswers: Record<string, { correct: boolean; picked: number; ts: number }>
  mistakes: Record<string, { kind: 'quiz' | 'code'; ts: number; stage: number }>
  achievements: string[]
  codeRuns: number
  startedAt: number
}

export const totalSteps = CURRICULUM.reduce(
  (acc, m) => acc + m.lessons.reduce((a, l) => a + l.steps.length, 0),
  0,
)

export const totalXp = CURRICULUM.reduce(
  (acc, m) => acc + m.lessons.reduce((a, l) => a + l.steps.reduce((s, st) => s + stepXp(st), 0), 0),
  0,
)

const RANK_LABEL: Record<string, string> = {
  novice: 'Novice',
  junior: 'Junior',
  'junior-plus': 'Junior+',
  middle: 'Middle',
}

export function rankLabel(rank: string): string {
  return RANK_LABEL[rank] ?? rank
}

/** Уровень = каждые 120 XP */
export function levelInfo(xp: number): { level: number; cur: number; need: number } {
  const PER = 120
  const level = Math.floor(xp / PER) + 1
  return { level, cur: xp % PER, need: PER }
}

/** Текущий ранг — по самой дальней начатой точке пути; Middle — только за сданный экзамен */
export function currentRank(progress: Progress): string {
  const EXAM_STEP = 'm10l1s1'
  const examPassed = !!progress.completedSteps[EXAM_STEP]
  for (const m of CURRICULUM) {
    const steps = m.lessons.flatMap(l => l.steps)
    const done = steps.filter(s => progress.completedSteps[s.id]).length
    if (done < steps.length) {
      const rank = rankLabel(m.rank)
      if (rank === 'Middle' && !examPassed) return 'Junior+ (экзамен не сдан)'
      return rank
    }
  }
  return examPassed ? 'Middle' : 'Junior+ (экзамен не сдан)'
}

/** Счёт входного теста (модуль m0) */
export function entranceScore(progress: Progress): { correct: number; total: number; done: boolean } {
  const m0 = CURRICULUM.find(x => x.id === 'm0')!
  const quizzes = m0.lessons[0].steps.filter(s => s.kind === 'quiz') as Extract<import('./curriculum').Step, { kind: 'quiz' }>[]
  const total = quizzes.length
  const correct = quizzes.filter(q => progress.quizAnswers[q.id]?.correct === true).length
  const answered = quizzes.filter(q => progress.quizAnswers[q.id]).length
  return { correct, total, done: answered === total }
}

/** Экзамен сдан? */
export function examPassed(progress: Progress): boolean {
  return !!progress.completedSteps['m10l1s1']
}

export function moduleDone(m: Module, progress: Progress): boolean {
  return m.lessons.every(l => l.steps.every(s => progress.completedSteps[s.id]))
}

export function lessonDone(lessonId: string, progress: Progress): boolean {
  for (const m of CURRICULUM) {
    const lesson = m.lessons.find(l => l.id === lessonId)
    if (lesson) return lesson.steps.every(s => progress.completedSteps[s.id])
  }
  return false
}

export function startedLesson(lessonId: string, progress: Progress): boolean {
  for (const m of CURRICULUM) {
    const lesson = m.lessons.find(l => l.id === lessonId)
    if (lesson) return lesson.steps.some(s => progress.completedSteps[s.id])
  }
  return false
}

export function pct(a: number, b: number): number {
  return b === 0 ? 0 : Math.round((a / b) * 100)
}

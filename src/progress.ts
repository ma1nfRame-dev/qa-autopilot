import { CURRICULUM, Module, stepXp } from './curriculum'

export interface Progress {
  xp: number
  streak: { count: number; lastDay: string | null }
  completedSteps: Record<string, number>
  quizAnswers: Record<string, { correct: boolean; picked: number; ts: number }>
  mistakes: Record<string, { kind: 'quiz' | 'code'; ts: number }>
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

/** Текущий ранг — по самой дальней начатой точке пути */
export function currentRank(progress: Progress): string {
  for (const m of CURRICULUM) {
    const steps = m.lessons.flatMap(l => l.steps)
    const done = steps.filter(s => progress.completedSteps[s.id]).length
    if (done < steps.length) return rankLabel(m.rank)
  }
  return 'Middle'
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

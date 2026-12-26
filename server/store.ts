import fs from 'fs'
import path from 'path'

const DATA_DIR = path.join(__dirname, '..', 'data')
const PROGRESS_FILE = path.join(DATA_DIR, 'progress.json')

export interface Progress {
  xp: number
  streak: { count: number; lastDay: string | null }
  completedSteps: Record<string, number> // stepId -> timestamp
  xpByStep: Record<string, number> // stepId -> сколько XP было начислено (для честного unstep)
  quizAnswers: Record<string, { correct: boolean; picked: number; ts: number }>
  mistakes: Record<string, { kind: 'quiz' | 'code'; ts: number; stage: number }> // stage: сколько успешных повторений (0..2), 3 = удалено
  achievements: string[]
  codeRuns: number
  startedAt: number
}

const DEFAULT: Progress = {
  xp: 0,
  streak: { count: 0, lastDay: null },
  completedSteps: {},
  xpByStep: {},
  quizAnswers: {},
  mistakes: {},
  achievements: [],
  codeRuns: 0,
  startedAt: Date.now(),
}

function ensure(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(PROGRESS_FILE)) fs.writeFileSync(PROGRESS_FILE, JSON.stringify(DEFAULT, null, 2))
}

export function load(): Progress {
  ensure()
  try {
    return { ...DEFAULT, ...JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf-8')) }
  } catch {
    return { ...DEFAULT }
  }
}

export function save(p: Progress): void {
  ensure()
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(p, null, 2))
}

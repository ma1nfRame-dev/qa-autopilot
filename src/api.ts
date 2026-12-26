import { Progress } from './progress'

export interface RunResult {
  ok: boolean
  passed: number
  failed: number
  durationMs: number
  output: string
  errorSummary: string | null
  screenshots: string[]
}

export interface StepResponse {
  progress: Progress
  isNew: boolean
  newAchievements: { id: string; title: string; icon: string; desc: string }[]
}

async function j<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export const api = {
  getProgress: () => fetch('/api/progress').then(r => j<Progress>(r)),

  completeStep: (body: {
    stepId: string
    kind: 'theory' | 'quiz' | 'code'
    xp: number
    quiz?: { correct: boolean; picked: number }
  }) =>
    fetch('/api/progress/step', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then(r => j<StepResponse>(r)),

  runTest: (stepId: string, code: string, mode: 'pw' | 'ts') =>
    fetch('/api/run-test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stepId, code, mode }),
    }).then(r => j<RunResult>(r)),

  uncompleteStep: (stepId: string) =>
    fetch('/api/progress/unstep', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stepId }),
    }).then(r => j<{ progress: Progress }>(r)),

  reportMistake: (stepId: string, kind: 'quiz' | 'code') =>
    fetch('/api/progress/mistake', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stepId, kind }),
    }).then(r => j<{ progress: Progress }>(r)),

  repeatSuccess: (stepId: string) =>
    fetch('/api/progress/repeat-success', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stepId }),
    }).then(r => j<{ progress: Progress }>(r)),

  clearMistake: (stepId: string) =>
    fetch('/api/progress/mistake-clear', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stepId }),
    }).then(r => j<{ progress: Progress }>(r)),

  openPlayground: (page: string) => {
    window.open(`/playground/${page === 'api' ? 'login.html' : page}`, '_blank')
  },
}

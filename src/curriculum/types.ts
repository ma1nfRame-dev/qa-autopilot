export type Step =
  | {
      kind: 'theory'
      id: string
      title: string
      /** HTML-контент теории; код оборачивай в <pre><code class="hljs">...</code></pre> */
      html: string
    }
  | {
      kind: 'quiz'
      id: string
      question: string
      options: string[]
      correct: number
      explain: string
    }
  | {
      kind: 'code'
      id: string
      title: string
      /** Что нужно сделать */
      brief: string
      /** Стартовый шаблон в редакторе */
      starter: string
      /** Эталонное решение (показывается после победы) */
      solution: string
      /** Страница полигона для контекста ('ts' → без браузера) */
      page: string
      /** Режим запуска: pw = Playwright-тест, ts = чистый TS-скрипт */
      mode: 'pw' | 'ts'
      hints: string[]
    }

export interface Lesson {
  id: string
  title: string
  icon: string
  steps: Step[]
}

export interface Module {
  id: string
  title: string
  subtitle: string
  icon: string
  rank: 'novice' | 'junior' | 'junior-plus' | 'middle'
  lessons: Lesson[]
}

export const XP = { theory: 10, quiz: 15, codePw: 40, codeTs: 30 } as const

export function stepXp(step: Step): number {
  if (step.kind === 'theory') return XP.theory
  if (step.kind === 'quiz') return XP.quiz
  return step.mode === 'pw' ? XP.codePw : XP.codeTs
}

export function moduleSteps(m: Module): number {
  return m.lessons.reduce((acc, l) => acc + l.steps.length, 0)
}

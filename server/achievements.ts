import { Progress } from './store'

export interface Achievement {
  id: string
  title: string
  desc: string
  icon: string
  check: (p: Progress) => boolean
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-step',
    title: 'Первый шаг',
    desc: 'Заверши первый шаг обучения',
    icon: '👣',
    check: (p) => Object.keys(p.completedSteps).length >= 1,
  },
  {
    id: 'first-test',
    title: 'Hello, Test!',
    desc: 'Запусти свой первый реальный Playwright-тест',
    icon: '🚀',
    check: (p) => p.codeRuns >= 1,
  },
  {
    id: 'xp-100',
    title: 'Разогрев',
    desc: 'Набери 100 XP',
    icon: '🔥',
    check: (p) => p.xp >= 100,
  },
  {
    id: 'xp-500',
    title: 'В потоке',
    desc: 'Набери 500 XP',
    icon: '⚡',
    check: (p) => p.xp >= 500,
  },
  {
    id: 'streak-3',
    title: 'Три дня подряд',
    desc: 'Стрик 3 дня',
    icon: '📅',
    check: (p) => p.streak.count >= 3,
  },
  {
    id: 'streak-7',
    title: 'Неделя дисциплины',
    desc: 'Стрик 7 дней',
    icon: '🏆',
    check: (p) => p.streak.count >= 7,
  },
  {
    id: 'steps-25',
    title: 'Четверть пути',
    desc: '25 завершённых шагов',
    icon: '🎯',
    check: (p) => Object.keys(p.completedSteps).length >= 25,
  },
  {
    id: 'steps-60',
    title: 'Половина пути',
    desc: '60 завершённых шагов',
    icon: '🧭',
    check: (p) => Object.keys(p.completedSteps).length >= 60,
  },
  {
    id: 'code-20',
    title: 'Руки в коде',
    desc: '20 запусков кода',
    icon: '⌨️',
    check: (p) => p.codeRuns >= 20,
  },
]

import { defineConfig } from '@playwright/test'

// Конфиг для «арены» — сюда пишутся решения ученика и запускаются против полигона.
// ARENA_DIR позволяет изолировать арену для CI-матрицы (arena-ci).
const ARENA_DIR = process.env.ARENA_DIR || 'arena'

export default defineConfig({
  testDir: `./${ARENA_DIR}`,
  timeout: 25_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['json', { outputFile: `./${ARENA_DIR}/result.json` }]],
  use: {
    baseURL: process.env.PLAYGROUND_URL || 'http://127.0.0.1:3901',
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'off',
  },
})

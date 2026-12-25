import { defineConfig } from '@playwright/test'

// Конфиг для «арены» — сюда пишутся решения ученика и запускаются против полигона
export default defineConfig({
  testDir: './arena',
  timeout: 25_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['json', { outputFile: './arena/result.json' }]],
  use: {
    baseURL: process.env.PLAYGROUND_URL || 'http://127.0.0.1:3901',
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'off',
  },
})

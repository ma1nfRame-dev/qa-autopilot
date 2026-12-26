import { spawn } from 'child_process'
import fs from 'fs'
import path from 'path'
import { TS_CHECKS } from './checks'
import { PORT } from './config'
import { getMutationsFor, setBug, TS_FORBIDDEN, TASK_FORBIDDEN } from './mutations'
import { analyzePwCode } from './ast'

const ROOT = path.join(__dirname, '..')
// арену можно изолировать по инстансу (CI-матрица использует свою), чтобы параллельные серверы не дрались за файлы
const ARENA = path.join(ROOT, process.env.ARENA_DIR || 'arena')
const RESULT_FILE = path.join(ARENA, 'result.json')
// относительный путь арены для spawn-команд (tsc/playwright/tsx) — консистентно с ARENA_DIR
const ARENA_REL = path.relative(ROOT, ARENA).split(path.sep).join('/')

export interface RunResult {
  ok: boolean
  passed: number
  failed: number
  durationMs: number
  output: string
  errorSummary: string | null
  screenshots: string[]
}

const RUN_TIMEOUT_MS = 90_000

const ANSI_RE = /[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g
const stripAnsi = (s: string): string => s.replace(ANSI_RE, '')

function readResultFile(): any | null {
  try {
    if (fs.existsSync(RESULT_FILE)) return JSON.parse(fs.readFileSync(RESULT_FILE, 'utf-8'))
  } catch {
    /* noop */
  }
  return null
}

function summarizeErrors(json: any): string | null {
  try {
    const failed = collectSpecs(json).filter((sp: any) => sp.ok === false)
    const msgs: string[] = []
    for (const spec of failed.slice(0, 3)) {
      const test = (spec.tests || [])[0]
      const result = (test?.results || [])[0]
      const err = result?.errors?.[0]
      if (err?.message) msgs.push(`✗ ${spec._path} › ${spec.title}\n${stripAnsi(err.message).split('\n').slice(0, 8).join('\n')}`)
    }
    return msgs.join('\n\n') || null
  } catch {
    return null
  }
}

/** Рекурсивно собирает все specs из JSON-репорта, включая вложенные describe, с путём групп */
function collectSpecs(json: any, prefix = ''): any[] {
  const out: any[] = []
  for (const suite of json.suites || []) {
    const path = prefix ? `${prefix} › ${suite.title}` : String(suite.title || '')
    out.push(...(suite.specs || []).map((sp: any) => ({ ...sp, _path: path })))
    out.push(...collectSpecs(suite, path))
  }
  return out
}

function collectScreenshots(): string[] {
  try {
    const dir = path.join(ARENA, 'test-results')
    if (!fs.existsSync(dir)) return []
    return fs.readdirSync(dir, { recursive: true })
      .filter((f: any) => String(f).endsWith('.png'))
      .map((f: any) => `/api/artifact/${encodeURIComponent(String(f).replaceAll('\\', '/'))}`)
  } catch {
    return []
  }
}

/** Общий спавн команды; резолвится кодом выхода и выводом */
function spawnCmd(args: string[], extraEnv: Record<string, string> = {}): Promise<{ stdout: string; stderr: string; code: number | null }> {
  return new Promise((resolve) => {
    const proc = spawn('npx', args, {
      cwd: ROOT, shell: true, windowsHide: true,
      env: { ...process.env, ...extraEnv },
    })
    let stdout = '', stderr = ''
    const timer = setTimeout(() => proc.kill('SIGKILL'), RUN_TIMEOUT_MS)
    proc.stdout.on('data', (d) => { stdout += d.toString() })
    proc.stderr.on('data', (d) => { stderr += d.toString() })
    proc.on('close', (code) => { clearTimeout(timer); resolve({ stdout, stderr, code }) })
    proc.on('error', () => { clearTimeout(timer); resolve({ stdout, stderr, code: -1 }) })
  })
}

/** tsc --noEmit (strict) на файле ученика — перед любым запуском */
async function typecheckStrict(file: string): Promise<string | null> {
  const res = await spawnCmd([
    'tsc', '--noEmit', '--strict', '--skipLibCheck',
    '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler',
    `${ARENA_REL}/${file}`,
  ])
  if (res.code === 0) return null
  const raw = stripAnsi((res.stderr + '\n' + res.stdout).trim())
  return raw.split('\n').slice(0, 14).join('\n') || 'Ошибка typecheck'
}

/** Пишет код ученика в арену и запускает его: Playwright-тест или чистый TS-скрипт.
 *  Прогоны сериализуются очередью — два одновременных Run не затрут файлы друг друга. */
let runChain: Promise<unknown> = Promise.resolve()

export function runUserTest(stepId: string, code: string, mode: 'pw' | 'ts' = 'pw'): Promise<RunResult> {
  const next = runChain.then(() => runUserTestImpl(stepId, code, mode))
  runChain = next.catch(() => {}) // очередь жива даже после падения
  return next
}

async function runUserTestImpl(stepId: string, code: string, mode: 'pw' | 'ts'): Promise<RunResult> {
  if (!fs.existsSync(ARENA)) fs.mkdirSync(ARENA, { recursive: true })
  // удаляем прошлые решения и wrapper'ы проверок, чтобы гонялся только текущий файл
  for (const f of fs.readdirSync(ARENA)) {
    if (f.endsWith('.spec.ts') || f.endsWith('.task.ts') || f.startsWith('__checks_')) fs.unlinkSync(path.join(ARENA, f))
  }
  const safeId = stepId.replace(/[^a-zA-Z0-9_-]/g, '')
  const fileName = mode === 'ts' ? `${safeId}.task.ts` : `${safeId}.spec.ts`
  const file = path.join(ARENA, fileName)
  fs.writeFileSync(file, code)

  console.log(`[runner] ${mode} | wrote ${fileName} (${code.length}b, exists=${fs.existsSync(file)})`)

  // ── 0а. Анализ кода через AST (pw): запреты — комментарии и строки не считаются ──
  const ast = mode === 'pw' ? analyzePwCode(code) : null
  if (ast && ast.violations.length > 0) {
    console.log(`[runner] AST violations: ${ast.violations.length}`)
    return {
      ok: false,
      passed: 0,
      failed: 1,
      durationMs: 0,
      output: '❌ Задание не засчитано — нарушены правила песочницы:\n' +
        ast.violations.map(v => `• ${v}`).join('\n'),
      errorSummary: 'AST violations: ' + ast.violations[0],
      screenshots: [],
    }
  }

  // ── 0б. Запрещённые паттерны (ts + task-level): нашёл → отклонено ──
  const forbidden = [
    ...(mode === 'ts' ? TS_FORBIDDEN : []),
    ...(TASK_FORBIDDEN[safeId] ?? []),
  ]
  for (const f of forbidden) {
    if (f.re.test(code)) {
      console.log(`[runner] forbidden pattern: ${f.why}`)
      return {
        ok: false,
        passed: 0,
        failed: 1,
        durationMs: 0,
        output: `❌ Задание не засчитано: ${f.why}.`,
        errorSummary: 'forbidden pattern',
        screenshots: [],
      }
    }
  }

  // ── экзамен: минимальный объём работы (AST: настоящие тесты и проверки) ──
  if (safeId === 'm10l1s1' && ast) {
    if (ast.testBlocks < 3 || ast.genuineExpects < 5) {
      return {
        ok: false,
        passed: 0,
        failed: 1,
        durationMs: 0,
        output: `❌ Экзамен не засчитан: требуется минимум 3 настоящих теста и 5 настоящих проверок expect (по page/locator/response). У тебя: ${ast.testBlocks} тестов, ${ast.genuineExpects} проверок.`,
        errorSummary: 'exam too small',
        screenshots: [],
      }
    }
  }

  // ── 1. typecheck (strict) ДО запуска ──
  const tscError = await typecheckStrict(fileName)
  if (tscError) {
    console.log('[runner] typecheck failed')
    return {
      ok: false,
      passed: 0,
      failed: 1,
      durationMs: 0,
      output: '❌ Код не проходит typecheck (tsc --strict):\n' + tscError,
      errorSummary: '[typecheck] ' + tscError.split('\n')[0],
      screenshots: [],
    }
  }

  const started = Date.now()

  // ── 2а. ts-режим: ученический файл + скрытые серверные проверки ──
  if (mode === 'ts') {
    let runTarget = `${ARENA_REL}/${fileName}`
    const checkSrc = TS_CHECKS[safeId]
    if (checkSrc) {
      // проверки живут на сервере (server/checks.ts) — в редакторе ученика их нет
      // kill-switch ставится ДО import решения: любой досрочный exit = провал
      const wrapperName = `__checks_${safeId}.ts`
      const wrapper =
        `// kill-switch: досрочный выход из кода ученика — это провал задания\n` +
        `const proc = require('process') as NodeJS.Process\n` +
        `proc.exit = ((code?: number): never => {\n` +
        `  throw new Error('BLOCKED: process.exit(' + code + ') — скрытые проверки не были выполнены')\n` +
        `}) as typeof proc.exit\n` +
        `const sol = require('./${safeId}.task')\n` +
        checkSrc
      fs.writeFileSync(path.join(ARENA, wrapperName), wrapper)
      runTarget = `${ARENA_REL}/${wrapperName}`
    } else {
      // нет зарегистрированных проверок — задачу нельзя засчитать
      return {
        ok: false, passed: 0, failed: 1, durationMs: Date.now() - started,
        output: `Для задачи ${safeId} не зарегистрированы серверные проверки — она не может быть засчитана.`,
        errorSummary: 'no server checks',
        screenshots: [],
      }
    }
    const output = await spawnCmd(['tsx', runTarget])
    const durationMs = Date.now() - started
    const raw = stripAnsi((output.stderr + '\n' + output.stdout).trim())
    // успех только если проверки дошли до конца и напечатали маркер
    const ok = output.code === 0 && output.stdout.includes('CHECKS_PASSED')
    return {
      ok,
      passed: ok ? 1 : 0,
      failed: ok ? 0 : 1,
      durationMs,
      output: ok
        ? '✅ Скрытые проверки на сервере пройдены!\n' + output.stdout.trim().slice(-2000)
        : raw.slice(-4000) || 'Ошибка выполнения',
      errorSummary: ok ? null : raw.split('\n').slice(0, 12).join('\n'),
      screenshots: [],
    }
  }

  // ── 2б. pw-режим: Playwright-тест против полигона ──
  const args = ['playwright', 'test', `${ARENA_REL}/${fileName}`, '--config=arena.playwright.config.ts']
  console.log('[runner] spawn:', args.join(' '))

  const output = await spawnCmd(args, { PLAYGROUND_URL: `http://127.0.0.1:${PORT}` })

  const durationMs = Date.now() - started

  const runPwOnce = async (opts: { bug?: boolean } = {}): Promise<{ ok: boolean; passed: number; failed: number; output: string; errorSummary: string | null }> => {
    if (fs.existsSync(RESULT_FILE)) fs.unlinkSync(RESULT_FILE)
    // healthy и bug-прогоны идут с идентичными аргументами и таймаутом —
    // ученик не должен иметь возможности отличить режим
    const runArgs = [...args, '--timeout=20000']
    const out = await spawnCmd(runArgs, { PLAYGROUND_URL: `http://127.0.0.1:${PORT}` })
    const json = readResultFile()
    if (json) {
      const stats = json.stats || {}
      const lines = collectSpecs(json)
        .map((sp: any) => {
          const err = sp.tests?.[0]?.results?.[0]?.errors?.[0]?.message || ''
          return `${sp.ok ? '✅' : '❌'} ${sp._path} › ${sp.title}${sp.ok ? '' : '\n' + stripAnsi(err).split('\n').slice(0, 10).join('\n')}`
        })
        .join('\n')
      return {
        ok: (stats.expected || 0) > 0 && (stats.unexpected || 0) === 0,
        passed: stats.expected || 0,
        failed: stats.unexpected || 0,
        output: stripAnsi(lines) || stripAnsi(out.stdout.slice(-3000)),
        errorSummary: summarizeErrors(json),
      }
    }
    const raw = stripAnsi((out.stderr + '\n' + out.stdout).trim())
    return {
      ok: false, passed: 0, failed: 1,
      output: raw.slice(-4000) || 'Тест не запустился',
      errorSummary: raw.split('\n').slice(0, 12).join('\n') || 'Ошибка компиляции/запуска',
    }
  }

  const healthy = await runPwOnce()

  // Пункт 7: на исправном полигоне тест должен проходить 3 раза подряд
  const stability: boolean[] = [healthy.ok]
  if (healthy.ok) {
    for (let i = 0; i < 2; i++) {
      const again = await runPwOnce()
      stability.push(again.ok)
      if (!again.ok) {
        return {
          ok: false,
          passed: 0,
          failed: 1,
          durationMs: Date.now() - started,
          output: `❌ Тест нестабилен: прошёл ${stability.filter(Boolean).length} из 3 прогонов на исправном полигоне.\n\nПоследний прогон:\n${again.output}`,
          errorSummary: `unstable: ${stability.filter(Boolean).length}/3 passed`,
          screenshots: collectScreenshots(),
        }
      }
    }
    healthy.output += '\n✅ Стабильность: тест прошёл 3/3 прогонов на исправном полигоне.'
  }

  // Тест без НАСТОЯЩИХ проверок не засчитывается (AST: expect по page/locator/response)
  const expectCount = ast ? ast.genuineExpects : 0
  if (healthy.ok && expectCount === 0) {
    return {
      ok: false,
      passed: 0,
      failed: 0,
      durationMs: Date.now() - started,
      output: '⚠️ Тест прошёл, но не содержит ни одной проверки expect(...).\nТест, который ничего не проверяет, — это не тест. Задание не засчитано.',
      errorSummary: 'no assertions',
      screenshots: collectScreenshots(),
    }
  }

  // Мутационные проверки: на «багованных» версиях полигона тест обязан падать
  const mutations = getMutationsFor(safeId)
  if (healthy.ok && mutations && mutations.length > 0) {
    const report: string[] = ['Мутационная проверка (тест должен ловить внесённые баги):']
    for (const mut of mutations) {
      setBug(mut.id)
      let bugRun
      try {
        bugRun = await runPwOnce({ bug: true })
      } finally {
        setBug(null)
      }
      const caught = !bugRun.ok
      report.push(`${caught ? '✅' : '❌'} баг «${mut.desc}»: тест ${caught ? 'упал — баг пойман' : 'ПРОШЁЛ — баг не пойман!'}`)
      if (!caught) {
        return {
          ok: false,
          passed: healthy.passed,
          failed: 0,
          durationMs: Date.now() - started,
          output: `❌ Задание не засчитано.\n\n${report.join('\n')}\n\nТвои тесты слишком слабые: они не заметили баг «${mut.desc}». Добавь проверку, которая ловит именно это поведение.`,
          errorSummary: `mutation not caught: ${mut.desc}`,
          screenshots: collectScreenshots(),
        }
      }
    }
    healthy.output += '\n\n' + report.join('\n')
  }

  return {
    ok: healthy.ok,
    passed: healthy.passed,
    failed: healthy.failed,
    durationMs: Date.now() - started,
    output: healthy.output,
    errorSummary: healthy.errorSummary,
    screenshots: collectScreenshots(),
  }
}

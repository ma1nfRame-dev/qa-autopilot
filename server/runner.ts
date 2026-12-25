import { spawn } from 'child_process'
import fs from 'fs'
import path from 'path'

const ROOT = path.join(__dirname, '..')
const ARENA = path.join(ROOT, 'arena')
const RESULT_FILE = path.join(ARENA, 'result.json')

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
    const failed = (json.suites || []).flatMap((s: any) => s.specs || []).filter((sp: any) => sp.ok === false)
    const msgs: string[] = []
    for (const spec of failed.slice(0, 3)) {
      const test = (spec.tests || [])[0]
      const result = (test?.results || [])[0]
      const err = result?.errors?.[0]
      if (err?.message) msgs.push(`✗ ${spec.title}\n${stripAnsi(err.message).split('\n').slice(0, 8).join('\n')}`)
    }
    return msgs.join('\n\n') || null
  } catch {
    return null
  }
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
  // удаляем прошлые решения, чтобы гонялся только текущий файл
  for (const f of fs.readdirSync(ARENA)) {
    if (f.endsWith('.spec.ts') || f.endsWith('.task.ts')) fs.unlinkSync(path.join(ARENA, f))
  }
  const fileName = mode === 'ts' ? `${stepId}.task.ts` : `${stepId}.spec.ts`
  const file = path.join(ARENA, fileName)
  fs.writeFileSync(file, code)
  // устаревший JSON-репорт может ввести в заблуждение — удаляем
  if (fs.existsSync(RESULT_FILE)) fs.unlinkSync(RESULT_FILE)

  console.log(`[runner] ${mode} | wrote ${fileName} (${code.length}b, exists=${fs.existsSync(file)})`)

  const started = Date.now()
  const args = mode === 'ts'
    ? ['tsx', `arena/${fileName}`]
    : ['playwright', 'test', `arena/${fileName}`, '--config=arena.playwright.config.ts']
  console.log('[runner] spawn:', args.join(' '))

  const output = await new Promise<{ stdout: string; stderr: string; code: number | null }>((resolve) => {
    const proc = spawn('npx', args, { cwd: ROOT, shell: true, windowsHide: true })
    let stdout = '', stderr = ''
    const timer = setTimeout(() => proc.kill('SIGKILL'), RUN_TIMEOUT_MS)
    proc.stdout.on('data', (d) => { stdout += d.toString() })
    proc.stderr.on('data', (d) => { stderr += d.toString() })
    proc.on('close', (code) => { clearTimeout(timer); resolve({ stdout, stderr, code }) })
    proc.on('error', () => { clearTimeout(timer); resolve({ stdout, stderr, code: -1 }) })
  })

  const durationMs = Date.now() - started

  // --- режим чистого TS: ok = exit code 0 ---
  if (mode === 'ts') {
    const raw = (output.stderr + '\n' + output.stdout).trim()
    const ok = output.code === 0
    return {
      ok,
      passed: ok ? 1 : 0,
      failed: ok ? 0 : 1,
      durationMs,
      output: ok
        ? '✅ Проверки пройдены!\n' + output.stdout.trim().slice(-2000)
        : raw.slice(-4000) || 'Ошибка выполнения',
      errorSummary: ok ? null : raw.split('\n').slice(0, 12).join('\n'),
      screenshots: [],
    }
  }

  const json = readResultFile()
  const screenshots = collectScreenshots()

  if (json) {
    const stats = json.stats || {}
    const lines = (json.suites || []).flatMap((s: any) => s.specs || [])
      .map((sp: any) => {
        const err = sp.tests?.[0]?.results?.[0]?.errors?.[0]?.message || ''
        return `${sp.ok ? '✅' : '❌'} ${sp.title}${sp.ok ? '' : '\n' + stripAnsi(err).split('\n').slice(0, 10).join('\n')}`
      })
      .join('\n')
    return {
      ok: (stats.expected || 0) > 0 && (stats.unexpected || 0) === 0,
      passed: stats.expected || 0,
      failed: stats.unexpected || 0,
      durationMs,
      output: stripAnsi(lines) || stripAnsi(output.stdout.slice(-3000)),
      errorSummary: summarizeErrors(json),
      screenshots,
    }
  }

  // JSON-репорта нет → ошибка компиляции или краш
  const raw = (output.stderr + '\n' + output.stdout).trim()
  return {
    ok: false,
    passed: 0,
    failed: 1,
    durationMs,
    output: stripAnsi(raw.slice(-4000)) || 'Тест не запустился',
    errorSummary: stripAnsi(raw.split('\n').slice(0, 12).join('\n')) || 'Ошибка компиляции/запуска',
    screenshots,
  }
}

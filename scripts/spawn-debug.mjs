// Реплицирует spawn из runner.ts для диагностики
import { spawn } from 'child_process'

const ROOT = 'E:\\new_pj\\aqa-trainer'
const args = ['playwright', 'test', 'arena/debug.spec.ts', '--config=arena.playwright.config.ts']

const proc = spawn('npx', args, { cwd: ROOT, shell: true, windowsHide: true })
let out = '', err = ''
proc.stdout.on('data', d => { out += d.toString() })
proc.stderr.on('data', d => { err += d.toString() })
proc.on('close', code => {
  console.log('=== exit code:', code)
  console.log('=== stdout ===')
  console.log(out)
  console.log('=== stderr ===')
  console.log(err.slice(0, 1000))
})

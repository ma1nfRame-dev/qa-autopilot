// Замена жёстко зашитых 'arena/...' путей в runner.ts на ARENA_REL
const fs = require('fs')
const path = require('path')
const FILE = path.join(__dirname, '..', 'server', 'runner.ts')
let r = fs.readFileSync(FILE, 'utf-8')

const before = (r.match(/arena\//g) || []).length

// 1) typecheckStrict: `arena/${file}` -> `${ARENA_REL}/${file}`
r = r.replace(/--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler',\n?\s*`arena\/\$\{file\}`/, m => m.replace('`arena/${file}`', '`${ARENA_REL}/${file}`'))

// 2) tsx runTarget: `arena/${fileName}` / wrapper
r = r.replace("let runTarget = `arena/${fileName}`", "let runTarget = `${ARENA_REL}/${fileName}`")
r = r.replace("fs.writeFileSync(path.join(ARENA, wrapperName), wrapper)", "fs.writeFileSync(path.join(ARENA, wrapperName), wrapper)")
r = r.replace("runTarget = `arena/${wrapperName}`", "runTarget = `${ARENA_REL}/${wrapperName}`")

// 3) playwright args: `arena/${fileName}`
r = r.replace("'playwright', 'test', `arena/${fileName}`", "'playwright', 'test', `${ARENA_REL}/${fileName}`")

fs.writeFileSync(FILE, r, 'utf-8')
const after = (r.match(/arena\//g) || []).length
console.log('arena/ вхождений: до', before, 'после', after)
// показать оставшиеся
for (const line of r.split('\n')) if (line.includes('arena/')) console.log('  REST:', line.trim().slice(0, 100))

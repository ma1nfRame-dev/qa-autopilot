import ts from 'typescript'

// ═══ AST-анализ кода ученика ═══
// Комментарии и строки не участвуют: анализируется только синтаксическое дерево.
// «Настоящий» expect — expect(<call chain rooted at page/request/context/browser>).
// expect(true), expect('str'), expect в комментариях и строках не считаются.

export interface PwAnalysis {
  genuineExpects: number
  testBlocks: number
  violations: string[]
}

const BROWSER_ROOTS = new Set(['page', 'request', 'context', 'browser', 'this'])

/** Поднимается по цепочке членов/вызовов/await до корневого идентификатора */
function chainRoot(node: ts.Expression): string | null {
  let cur: ts.Expression = node
  let guard = 0
  while (cur && guard++ < 100) {
    if (ts.isIdentifier(cur)) return cur.text
    if (cur.kind === ts.SyntaxKind.ThisKeyword) return 'this'
    if (ts.isPropertyAccessExpression(cur) || ts.isCallExpression(cur) || ts.isParenthesizedExpression(cur) || ts.isAwaitExpression(cur)) {
      cur = cur.expression
      continue
    }
    if (ts.isAsExpression(cur) || ts.isNonNullExpression(cur)) {
      cur = cur.expression
      continue
    }
    return null
  }
  return null
}

function isLiteralLike(node: ts.Expression): boolean {
  return (
    ts.isLiteralExpression(node) ||
    node.kind === ts.SyntaxKind.TrueKeyword ||
    node.kind === ts.SyntaxKind.FalseKeyword ||
    node.kind === ts.SyntaxKind.NullKeyword ||
    node.kind === ts.SyntaxKind.UndefinedKeyword ||
    ts.isObjectLiteralExpression(node) ||
    ts.isArrayLiteralExpression(node)
  )
}

export function analyzePwCode(code: string): PwAnalysis {
  const sf = ts.createSourceFile('spec.ts', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
  const browserish = new Set<string>(BROWSER_ROOTS)
  let genuineExpects = 0
  let testBlocks = 0
  const violations: string[] = []

  const pushViolation = (why: string): void => {
    if (!violations.includes(why)) violations.push(why)
  }

  const visit = (node: ts.Node): void => {
    // ── параметры фикстур и колбэков: { page }, request, page: Page → browserish ──
    if (
      ts.isArrowFunction(node) || ts.isFunctionDeclaration(node) ||
      ts.isFunctionExpression(node) || ts.isMethodDeclaration(node)
    ) {
      for (const p of node.parameters) {
        if (ts.isObjectBindingPattern(p.name)) {
          for (const el of p.name.elements) {
            if (ts.isBindingElement(el) && ts.isIdentifier(el.name)) browserish.add(el.name.text)
          }
        } else if (ts.isIdentifier(p.name)) {
          const t = p.type ? p.type.getText() : ''
          if (/Page|APIRequestContext|BrowserContext|Browser/i.test(t) || p.name.text === 'page' || p.name.text === 'request') {
            browserish.add(p.name.text)
          }
        }
      }
    }

    // ── const x = <цепочка от page/request/...> → x тоже browserish ──
    if (ts.isVariableStatement(node)) {
      for (const d of node.declarationList.declarations) {
        if (ts.isIdentifier(d.name) && d.initializer) {
          const root = chainRoot(d.initializer)
          if (root && browserish.has(root)) browserish.add(d.name.text)
        }
      }
    }

    // ── вызовы ──
    if (ts.isCallExpression(node)) {
      const expr = node.expression
      const calleeText = expr.getText(sf)

      // test('...') — блок теста
      if (ts.isIdentifier(expr) && expr.text === 'test') testBlocks++

      // expect(...) / expect.soft(...)
      let expectCall = false
      if (ts.isIdentifier(expr) && expr.text === 'expect') expectCall = true
      if (
        ts.isPropertyAccessExpression(expr) &&
        ts.isIdentifier(expr.expression) && expr.expression.text === 'expect' &&
        (expr.name.text === 'soft' || expr.name.text === 'poll')
      ) expectCall = true

      if (expectCall) {
        const arg = node.arguments[0]
        if (arg && !isLiteralLike(arg)) {
          const root = chainRoot(arg)
          if (root && browserish.has(root)) genuineExpects++
        }
      }

      // page.waitForTimeout — сон
      if (/waitForTimeout/.test(calleeText)) pushViolation('waitForTimeout — это сон, а не ожидание')

      // test.info — детект контекста прогона
      if (ts.isPropertyAccessExpression(expr) && ts.isIdentifier(expr.expression) && expr.expression.text === 'test' && expr.name.text === 'info') {
        pushViolation('test.info() недоступен: тест не должен знать контекст прогона')
      }

      // fs.*
      if (ts.isPropertyAccessExpression(expr) && ts.isIdentifier(expr.expression) && expr.expression.text === 'fs') {
        pushViolation('fs недоступен в тестах')
      }

      // require(...)
      if (ts.isIdentifier(expr) && expr.text === 'require') {
        pushViolation('require запрещён — только import from @playwright/test')
      }

      // динамический import(...)
      if (expr.kind === ts.SyntaxKind.ImportKeyword) {
        pushViolation('динамический import запрещён — только import from @playwright/test')
      }

      // locator с XPath-строкой
      if (
        ts.isPropertyAccessExpression(expr) && expr.name.text === 'locator' &&
        node.arguments[0] && ts.isStringLiteral(node.arguments[0])
      ) {
        const s = (node.arguments[0] as ts.StringLiteral).text
        if (/^xpath=/i.test(s) || s.startsWith('//')) pushViolation('XPath-локатор запрещён — используй getBy*-локаторы')
      }
    }

    // ── process как идентификатор (env/exit/что угодно) ──
    if (ts.isIdentifier(node) && node.text === 'process') {
      const parent = node.parent
      // не считаем, если это имя свойства чужого объекта (a.process)
      if (!parent || !ts.isPropertyAccessExpression(parent) || parent.name !== node) {
        pushViolation('process недоступен в тестах: режим прогона не должен быть детектируем')
      }
    }

    // ── any-тип ──
    if (node.kind === ts.SyntaxKind.AnyKeyword) {
      pushViolation('any запрещён — типизируй явно')
    }

    // ── импорты: только @playwright/test ──
    if (ts.isImportDeclaration(node)) {
      const mod = (node.moduleSpecifier as ts.StringLiteral).text
      if (mod !== '@playwright/test') {
        pushViolation(`импортировать можно только @playwright/test (найдено: ${mod})`)
      }
    }

    ts.forEachChild(node, visit)
  }

  visit(sf)
  return { genuineExpects, testBlocks, violations }
}

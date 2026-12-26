// Вставка дриллов v3: внутри steps, после закрытия последнего шага урока
const fs = require('fs')
const path = require('path')
const FILE = path.join(__dirname, '..', 'src', 'curriculum', 'm1.ts')

// (якорь-подсказка последнего шага урока → дрилл)
const DRILLS = {
  m1l1s4: {
    anchor: 'Не забудь console.log для каждой переменной',
    drill: [
      '        {',
      "          kind: 'code',",
      "          id: 'm1l1d1',",
      "          title: '🔁 Дрилл: конфиг тренажёра',",
      "          mode: 'ts',",
      "          page: 'ts',",
      "          brief: 'Однотипное повторение — закрепи типы на других данных. Создай и export: appTitle — строка \"QA Autopilot\"; retries — число 5; debug — false. Выведи каждую через console.log().',",
      '          starter: `// export const appTitle — строка \'QA Autopilot\'',
      '// export const retries — число 5',
      '// export const debug — false',
      '// Выведи каждую через console.log()',
      '` + ',',` + '',
      "          solution: `export const appTitle: string = 'QA Autopilot'",
      'export const retries: number = 5',
      'export const debug: boolean = false',
      '',
      'console.log(appTitle)',
      'console.log(retries)',
      'console.log(debug)` + ',',` + '',
      '          hints: [',
      "            'Схема та же: export const имя: тип = значение',",
      "            'false и true — без кавычек (boolean)',",
      "            'Строка — в кавычках, число — без',",
      '          ],',
      '        },',
    ],
  },
}

console.log('LEGACY SCRIPT — не используется, см. insert-drills-v4.cjs')

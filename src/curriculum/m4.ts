import { Module } from './types'

// ═══════════════════════════════════════════════════════════════
//  МОДУЛЬ 4 — Формы и взаимодействия
// ═══════════════════════════════════════════════════════════════

export const m4: Module = {
  id: 'm4',
  title: 'Формы, диалоги, загрузки',
  subtitle: 'Все контролы, с которыми сталкивается AQA',
  icon: '🧾',
  rank: 'junior',
  lessons: [
    {
      id: 'm4l1',
      title: 'Полный арсенал контролов',
      icon: '🎛️',
      steps: [
        {
          kind: 'theory',
          id: 'm4l1s1',
          title: 'select, checkbox, radio, range, date',
          html: `
<pre><code class="language-ts">// SELECT — по value, по label, по индексу:
await page.getByLabel('Страна').selectOption('ru')
await page.getByLabel('Страна').selectOption({ label: 'Россия' })
await page.getByLabel('Страна').selectOption({ index: 2 })

// CHECKBOX — check() / uncheck() (умнее клика: проверяют состояние):
await page.getByRole('checkbox', { name: 'QA' }).check()
await page.getByRole('checkbox', { name: 'QA' }).uncheck()

// RADIO — check() по имени:
await page.getByRole('radio', { name: 'Мужской' }).check()

// RANGE (слайдер) — fill работает со значением:
await page.getByLabel('Опыт').fill('5')

// DATE — формат YYYY-MM-DD:
await page.getByLabel('Дата рождения').fill('2001-06-15')

// FILE UPLOAD:
await page.setInputFiles('input[type=file]', 'путь/к/файлу.pdf')</code></pre>

<div class="callout">💡 <code>check()</code> лучше <code>click()</code> для чекбоксов: он <b>гарантирует итоговое состояние</b> (отмечен), а не просто тыкает. Если уже отмечен — не сломается.</div>

<p>Открой полигон: <a href="/playground/form.html" target="_blank">form.html</a> — там все контролы в одной форме.</p>
`,
        },
        {
          kind: 'quiz',
          id: 'm4l1s2',
          question: 'Почему для чекбоксов рекомендуют check() вместо click()?',
          options: [
            'check() быстрее клика',
            'check() гарантирует конечное состояние «отмечен» и не ломается, если уже отмечен',
            'click() не работает с чекбоксами',
            'check() автоматически сабмитит форму',
          ],
          correct: 1,
          explain: 'click() — это «переключить» (toggle): двойной клик или клик по уже отмеченному чекбоксу снимет его. check() доводит до нужного состояния.',
        },
        {
          kind: 'code',
          id: 'm4l1s3',
          title: 'Задача: заполнить всю форму',
          mode: 'pw',
          page: '/form.html',
          brief: `
Мега-задача: заполни форму регистрации целиком и проверь результат:

1. Имя: <code>Ivan Testov</code> (getByLabel: 'Полное имя')
2. Email: <code>ivan@test.ru</code>
3. Страна: <code>Россия</code> (selectOption по label)
4. Пол: <code>Мужской</code>
5. Интересы: <code>QA</code> и <code>Разработка</code>
6. Слайдер «Опыт»: значение <code>3</code>
7. Клик <code>Отправить</code>
8. Проверь, что результат содержит: <code>Заявка принята</code>, <code>Ivan Testov</code> и <code>qa, dev</code>`,
          starter: `import { test, expect } from '@playwright/test'

test('fill registration form', async ({ page }) => {
  await page.goto('/form.html')

  // fill name, email
  // select country by label, check gender, check interests
  // set slider to 3, submit
  // assert result text
})`,
          solution: `import { test, expect } from '@playwright/test'

test('fill registration form', async ({ page }) => {
  await page.goto('/form.html')

  await page.getByLabel('Полное имя').fill('Ivan Testov')
  await page.getByLabel('Email').fill('ivan@test.ru')
  await page.getByLabel('Страна').selectOption({ label: 'Россия' })
  await page.getByRole('radio', { name: 'Мужской' }).check()
  await page.getByRole('checkbox', { name: 'QA', exact: true }).check()
  await page.getByRole('checkbox', { name: 'Разработка' }).check()
  await page.getByLabel('Опыт').fill('3')
  await page.getByRole('button', { name: 'Отправить' }).click()

  const result = page.locator('#form-result')
  await expect(result).toContainText('Заявка принята')
  await expect(result).toContainText('Ivan Testov')
  await expect(result).toContainText('qa, dev')
})`,
          hints: [
            'Чекбокс QA: у него name: QA, но на форме есть и другие... используй exact: true',
            'Слайдер заполняется как текст: .fill("3")',
            'Итог: expect(result).toContainText("qa, dev") — интересы выводятся списком',
          ],
        },
      ],
    },
    {
      id: 'm4l2',
      title: 'Диалоги и модалки',
      icon: '💬',
      steps: [
        {
          kind: 'theory',
          id: 'm4l2s1',
          title: 'alert/confirm и DOM-модалки',
          html: `
<h3>Нативные диалоги (alert, confirm)</h3>
<p>Они блокируют страницу и НЕ являются частью DOM — обычными локаторами их не взять. Нужен хендлер:</p>

<pre><code class="language-ts">// Подписка ДО действия, которое вызовет диалог:
page.on('dialog', dialog => dialog.accept())

await page.getByRole('button', { name: 'alert()' }).click()</code></pre>

<pre><code class="language-ts">// confirm() можно и отклонить:
page.once('dialog', dialog => dialog.dismiss())

// И прочитать сообщение:
page.on('dialog', async dialog => {
  console.log(dialog.message())   // текст диалога
  await dialog.accept()
})</code></pre>

<h3>DOM-модалки (сделаны div'ами)</h3>
<p>В отличие от нативных, они обычные элементы — работают стандартные локаторы:</p>

<pre><code class="language-ts">await page.getByRole('button', { name: 'Открыть модалку' }).click()
await expect(page.getByText('Подтверждение')).toBeVisible()
await page.getByRole('button', { name: 'Продолжить' }).click()</code></pre>

<div class="callout">🔑 Разница простая: <b>нативные диалоги — API браузера</b> (хендлер dialog), <b>DOM-модалки — часть страницы</b> (локаторы). На собесах любят это проверять.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm4l2s2',
          question: 'На странице вызывается confirm(). Как тест может прочитать его текст?',
          options: [
            'page.getByText() — это обычный элемент',
            'Через хендлер: page.on("dialog", d => d.message())',
            'Никак, текст диалога недоступен',
            'Через page.title()',
          ],
          correct: 1,
          explain: 'confirm/alert — нативные диалоги браузера, вне DOM. Только через event-хендлер dialog: dialog.message() вернёт текст, dialog.accept()/dismiss() — ответ.',
        },
        {
          kind: 'code',
          id: 'm4l2s3',
          title: 'Задача: диалоги и модалка',
          mode: 'pw',
          page: '/dynamic.html',
          brief: `
Три сценария на одной странице:

1. Открой <code>/dynamic.html</code>
2. <b>confirm()</b>: зарегистрируй хендлер, который <b>принимает</b> диалог, затем кликни <code>confirm()</code> → проверь текст <code>Согласен</code> в сообщении
3. <b>DOM-модалка</b>: открой модалку, проверь видимость текста <code>Подтверждение</code>, кликни <code>Продолжить</code> → проверь сообщение <code>Подтверждено!</code>
4. <b>Toast</b>: кликни <code>Показать toast</code> → проверь видимость текста <code>Сохранено!</code>

Для хендлера: <code>page.on('dialog', dialog => dialog.accept())</code>`,
          starter: `import { test, expect } from '@playwright/test'

test('dialogs and modals', async ({ page }) => {
  await page.goto('/dynamic.html')

  // 1. dialog handler + confirm button + assert "Согласен"
  // 2. modal: open, assert visible, confirm, assert "Подтверждено!"
  // 3. toast: click, assert "Сохранено!"
})`,
          solution: `import { test, expect } from '@playwright/test'

test('dialogs and modals', async ({ page }) => {
  await page.goto('/dynamic.html')

  page.on('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: 'confirm()' }).click()
  await expect(page.getByText('Согласен')).toBeVisible()

  await page.getByRole('button', { name: 'Открыть модалку' }).click()
  await expect(page.getByText('Подтверждение')).toBeVisible()
  await page.getByRole('button', { name: 'Продолжить' }).click()
  await expect(page.getByText('Подтверждено!')).toBeVisible()

  await page.getByRole('button', { name: 'Показать toast' }).click()
  await expect(page.getByText('Сохранено!')).toBeVisible()
})`,
          hints: [
            'Хендлер регистрируется ДО клика, вызывающего диалог',
            'Модалка — обычный DOM: getByText("Подтверждение") + toBeVisible()',
            'Toast появляется и исчезает через 2с — проверь быстро, toBeVisible() успеет',
          ],
        },
      ],
    },
    // ─────────────────────────── Урок 3
    {
      id: 'm4l3',
      title: 'Новые вкладки и popups',
      icon: '🗂️',
      steps: [
        {
          kind: 'theory',
          id: 'm4l3s1',
          title: 'Вкладки: отдельные «страницы» одного контекста',
          html: `
<p>Клик по ссылке с <code>target="_blank"</code> или <code>window.open()</code> открывает <b>новую Page</b> в том же контексте. Тест должен дождаться этого события — иначе проверишь не ту страницу.</p>

<pre><code class="language-ts">// Подписка ДО клика (событие придёт в момент клика):
const popupPromise = page.context().waitForEvent('page')
await page.getByRole('link', { name: 'Открыть логин' }).click()
const popup = await popupPromise     // новая вкладка

// Новая вкладка — обычная Page: локаторы работают как всегда
await expect(popup).toHaveURL(/login\\.html/)
await expect(popup.getByRole('heading', { name: 'Вход' })).toBeVisible()

// Оригинальная страница не «уехала»:
await expect(page).toHaveURL(/tabs\\.html/)</code></pre>

<h3>Важные детали</h3>
<ul>
  <li><code>waitForEvent('page')</code> регистрируется <b>до</b> действия, иначе событие пропустишь</li>
  <li>У попапа свои <code>waitForLoadState</code>/<code>goto</code>: он грузится сам — просто жди элементы (auto-wait)</li>
  <li>Вернуться на прежнюю вкладку = использовать прежний объект <code>page</code></li>
  <li><code>popup.on('popup')</code>… — вложенных попапов почти не бывает, не усложняй</li>
</ul>

<div class="callout">💡 Полигон: <a href="/playground/tabs.html" target="_blank">tabs.html</a> — ссылка target=_blank и кнопка window.open. Оба пути открывают новую вкладку.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm4l3s2',
          question: 'Клик открывает новую вкладку. Почему подписку waitForEvent нужно делать ДО клика?',
          options: [
            'Событие возникает в момент клика — подписка после клика его уже не поймает',
            'Так требует TypeScript',
            'После клика подписка работает, но медленнее',
            'Это просто стиль кода, разницы нет',
          ],
          correct: 0,
          explain: 'waitForEvent — это подписка на будущее событие. Событие «открылась новая вкладка» происходит синхронно с кликом: если подписаться после — событие уже случилось, await зависнет до таймаута.',
        },
        {
          kind: 'code',
          id: 'm4l3s3',
          title: 'Задача: вкладка + обратная дорога',
          mode: 'pw',
          page: '/tabs.html',
          brief: `
<b>Тикет QA-4550:</b> «Проверить открытие новой вкладки и целостность исходной страницы».

1. Открой <code>/tabs.html</code>
2. Клик по ссылке <code>Открыть логин в новой вкладке</code> → дождись новую вкладку
3. В новой вкладке: URL содержит <code>login.html</code> и заголовок <code>Вход в систему</code> виден
4. Исходная вкладка: URL по-прежнему содержит <code>tabs.html</code> и кнопка <code>Открыть dashboard через JS</code> видна

Подсказка-схема: popupPromise → click → popup = await popupPromise.`,
          starter: `import { test, expect } from '@playwright/test'

test('new tab opens, original stays', async ({ page }) => {
  await page.goto('/tabs.html')

  // подписка на событие → клик → дождаться popup
  // assert popup URL + heading
  // assert original page unchanged
})`,
          solution: `import { test, expect } from '@playwright/test'

test('new tab opens, original stays', async ({ page }) => {
  await page.goto('/tabs.html')

  const popupPromise = page.context().waitForEvent('page')
  await page.getByRole('link', { name: 'Открыть логин в новой вкладке' }).click()
  const popup = await popupPromise

  await expect(popup).toHaveURL(/login\\.html/)
  await expect(popup.getByRole('heading', { name: '🔐 Login' })).toBeVisible()

  await expect(page).toHaveURL(/tabs\\.html/)
  await expect(page.getByRole('button', { name: 'Открыть dashboard через JS' })).toBeVisible()
})`,
          hints: [
            'const popupPromise = page.context().waitForEvent("page") — до клика',
            'const popup = await popupPromise — после клика; popup это Page',
            'Исходная вкладка — прежний объект page: URL и элементы на ней не изменились',
          ],
        },
      ],
    },
    // ─────────────────────────── Урок 4
    {
      id: 'm4l4',
      title: 'Файлы: загрузка и скачивание',
      icon: '📎',
      steps: [
        {
          kind: 'theory',
          id: 'm4l4s1',
          title: 'setInputFiles и download',
          html: `
<h3>Загрузка файла</h3>
<pre><code class="language-ts">// Готовим файл прямо в тесте (без ручных файлов):
import fs from 'fs'
const filePath = 'arena/upload-me.txt'
fs.writeFileSync(filePath, 'hello from autotest')

await page.setInputFiles('input[type=file]', filePath)

// Проверяем реакцию UI:
await expect(page.getByText('upload-me.txt')).toBeVisible()</code></pre>

<h3>Скачивание</h3>
<pre><code class="language-ts">const downloadPromise = page.waitForEvent('download')
await page.getByRole('link', { name: /Скачать/ }).click()
const download = await downloadPromise

expect(download.suggestedFilename()).toBe('report.txt')

// Сохранить и проверить содержимое:
await download.saveAs('arena/' + download.suggestedFilename())
const text = fs.readFileSync('arena/report.txt', 'utf-8')
expect(text).toContain('QA Autopilot')</code></pre>

<div class="callout">🔑 Паттерн тот же, что с вкладками: <b>подписка waitForEvent до действия</b>. И бери путь сохранения в arena/ — рабочую папку тестов.</div>

<div class="callout">💡 Полигон: <a href="/playground/files.html" target="_blank">files.html</a> — инпут загрузки показывает имя+размер, ссылка отдаёт report.txt.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm4l4s2',
          question: 'Что вернёт download.suggestedFilename() для ссылки с атрибутом download="report.txt"?',
          options: ['report.txt', 'Полный URL файла', 'download', 'Случайное имя'],
          correct: 0,
          explain: 'suggestedFilename() возвращает имя из атрибута download / Content-Disposition. Для проверки полного содержимого — download.saveAs(path), затем читаешь файл.',
        },
        {
          kind: 'code',
          id: 'm4l4s3',
          title: 'Задача: круглый_trip файла',
          mode: 'pw',
          page: '/files.html',
          brief: `
<b>Тикет QA-4551:</b> «Покрыть загрузку и скачивание файлов».

1. Открой <code>/files.html</code>
2. Создай файл <code>arena/upload-me.txt</code> со строкой <code>hello from autotest</code> (fs.writeFileSync)
3. Загрузи его через <code>setInputFiles</code> → проверь, что UI показал <code>upload-me.txt</code> и размер <code>19 байт</code>
4. Скачай отчёт: клик <code>Скачать report.txt</code> → suggestedFilename = <code>report.txt</code>, содержимое содержит <code>QA Autopilot</code>`,
          starter: `import { test, expect } from '@playwright/test'
import fs from 'fs'

test('upload + download round trip', async ({ page }) => {
  await page.goto('/files.html')

  // 1. создать файл и setInputFiles
  // 2. assert UI: имя и размер
  // 3. waitForEvent('download') → клик → suggestedFilename + saveAs + содержимое
})`,
          solution: `import { test, expect } from '@playwright/test'
import fs from 'fs'

test('upload + download round trip', async ({ page }) => {
  await page.goto('/files.html')

  const filePath = 'arena/upload-me.txt'
  fs.writeFileSync(filePath, 'hello from autotest')
  await page.setInputFiles('input[type=file]', filePath)
  await expect(page.getByText('upload-me.txt')).toBeVisible()
  await expect(page.getByText('19 байт')).toBeVisible()

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('link', { name: /Скачать report\\.txt/ }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('report.txt')

  const savedPath = 'arena/' + download.suggestedFilename()
  await download.saveAs(savedPath)
  const text = fs.readFileSync(savedPath, 'utf-8')
  expect(text).toContain('QA Autopilot')
})`,
          hints: [
            'Файл создаётся в самом тесте: fs.writeFileSync("arena/upload-me.txt", "hello from autotest")',
            'Загрузка: await page.setInputFiles("input[type=file]", filePath)',
            'Скачивание: подписка waitForEvent("download") ДО клика; saveAs в arena/',
            'Имя файла в UI отображается текстом — проверь getByText("upload-me.txt")',
          ],
        },
      ],
    },
    // ─────────────────────────── Урок 5
    {
      id: 'm4l5',
      title: 'Iframe: страница внутри страницы',
      icon: '🖼️',
      steps: [
        {
          kind: 'theory',
          id: 'm4l5s1',
          title: 'frameLocator: вход во вложенный документ',
          html: `
<p>Iframe — отдельный HTML-документ, встроенный в страницу. Обычные локаторы страницы внутрь него <b>не проникают</b> — нужен <code>frameLocator</code>.</p>

<pre><code class="language-ts">// ❌ Обычный локатор не находит кнопку внутри iframe:
await page.getByRole('button', { name: '+1' }).click()   // таймаут!

// ✅ Заходим во фрейм по его атрибуту (id/name/селектор):
const frame = page.frameLocator('#app-frame')

await frame.getByRole('button', { name: '+1' }).click()
await expect(frame.locator('#count')).toHaveText('1')</code></pre>

<h3>Правила</h3>
<ul>
  <li><code>frameLocator('#app-frame')</code> — по CSS-селектору тега iframe (id/name — тоже CSS)</li>
  <li>Внутри — обычные локаторы: getByRole, getByText, filter… Всё то же самое, просто с префиксом</li>
  <li>Элементы <b>снаружи</b> iframe — обычными локаторами page; фрейм не «распространяется»</li>
  <li>Вложенные iframe — цепочки: <code>frame.frameLocator('#inner')</code></li>
</ul>

<div class="callout">💡 Полигон: <a href="/playground/iframe.html" target="_blank">iframe.html</a> — счётчик внутри #app-frame; кликни 3 раза — сообщение разблокировки.</div>
`,
        },
        {
          kind: 'quiz',
          id: 'm4l5s2',
          question: 'Кнопка находится внутри iframe#app-frame. Какой локатор правильный?',
          options: [
            "page.locator('#app-frame button')",
            "page.frameLocator('#app-frame').getByRole('button')",
            "page.getByRole('button').locator('#app-frame')",
            "page.frames('app-frame').getByRole('button')",
          ],
          correct: 1,
          explain: 'frameLocator(css) возвращает локатор-«вход» во вложенный документ, внутри которого работают обычные локаторы. CSS-комбинация не пересекает границу iframe.',
        },
        {
          kind: 'code',
          id: 'm4l5s3',
          title: 'Задача: счётчик во фрейме',
          mode: 'pw',
          page: '/iframe.html',
          brief: `
<b>Тикет QA-4552:</b> «Покрыть встроенное приложение».

1. Открой <code>/iframe.html</code>
2. Кликни <code>+1</code> внутри фрейма <b>три раза</b>
3. Проверь счётчик <code>Кликов: 3</code> внутри фрейма
4. Проверь сообщение <code>Разблокировано!</code> внутри фрейма
5. Снаружи фрейма: заголовок <code>Мини-счётчик внутри iframe</code> (h2) виден — убедишься, что не запутался в контекстах`,
          starter: `import { test, expect } from '@playwright/test'

test('iframe counter', async ({ page }) => {
  await page.goto('/iframe.html')

  const frame = page.frameLocator('#app-frame')
  // клик ×3, счётчик '3', сообщение 'Разблокировано!'
  // заголовок снаружи — обычным локатором
})`,
          solution: `import { test, expect } from '@playwright/test'

test('iframe counter', async ({ page }) => {
  await page.goto('/iframe.html')

  const frame = page.frameLocator('#app-frame')
  const inc = frame.getByRole('button', { name: '+1' })
  await inc.click()
  await inc.click()
  await inc.click()

  await expect(frame.locator('#count')).toHaveText('3')
  await expect(frame.getByText('Разблокировано!')).toBeVisible()

  await expect(page.getByRole('heading', { name: 'Мини-счётчик внутри iframe' })).toBeVisible()
})`,
          hints: [
            'const frame = page.frameLocator("#app-frame")',
            'Кнопка: frame.getByRole("button", { name: "+1" }) — три await click()',
            'Счётчик: frame.locator("#count") → toHaveText("3")',
            'Снаружи фрейма — обычный page.getByRole("heading", ...)',
          ],
        },
      ],
    },
  ],
}

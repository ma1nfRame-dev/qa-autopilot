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
  ],
}

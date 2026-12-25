import { lazy, Suspense } from 'react'
import { loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor'
import editorWorker from 'monaco-editor/editor/editor.worker.js?worker'
import tsWorker from 'monaco-editor/language/typescript/ts.worker.js?worker'

// Локальный Monaco — без CDN, работает офлайн
self.MonacoEnvironment = {
  getWorker(_: unknown, label: string) {
    if (label === 'typescript' || label === 'javascript') return new tsWorker()
    return new editorWorker()
  },
}

loader.config({ monaco })

const Monaco = lazy(() => import('@monaco-editor/react'))

interface Props {
  value: string
  onChange: (v: string) => void
}

export default function Editor({ value, onChange }: Props) {
  return (
    <Suspense fallback={<div className="editor-loading">Загрузка редактора…</div>}>
      <Monaco
        height="100%"
        defaultLanguage="typescript"
        value={value}
        onChange={(v) => onChange(v ?? '')}
        onMount={(editor, m) => {
          ;(window as any).__aqaEditor = editor
          m.editor.defineTheme('aqa-dark', {
            base: 'vs-dark',
            inherit: true,
            rules: [
              { token: 'comment', foreground: '6b7191', fontStyle: 'italic' },
              { token: 'keyword', foreground: 'b3a8ff' },
              { token: 'string', foreground: '8fe6c0' },
              { token: 'number', foreground: 'ffc06e' },
              { token: 'type', foreground: '9db2ff' },
            ],
            colors: {
              'editor.background': '#12141f',
              'editorGutter.background': '#12141f',
              'editor.lineHighlightBackground': '#1b1e30',
              'editorLineNumber.foreground': '#494f70',
              'editorLineNumber.activeForeground': '#9aa0b8',
              'editorCursor.foreground': '#8a7bff',
            },
          })
          m.editor.setTheme('aqa-dark')
        }}
        options={{
          fontSize: 14,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          padding: { top: 14, bottom: 14 },
          automaticLayout: true,
          tabSize: 2,
          fixedOverflowWidgets: true,
        }}
      />
    </Suspense>
  )
}

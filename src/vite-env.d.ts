/// <reference types="vite/client" />

declare module 'monaco-editor/editor/editor.worker.js?worker' {
  const workerConstructor: new () => Worker
  export default workerConstructor
}

declare module 'monaco-editor/language/typescript/ts.worker.js?worker' {
  const workerConstructor: new () => Worker
  export default workerConstructor
}

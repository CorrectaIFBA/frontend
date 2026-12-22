import { loader } from '@monaco-editor/react'
import 'monaco-editor/esm/vs/basic-languages/cpp/cpp.contribution'
import 'monaco-editor/esm/vs/editor/editor.all'
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api'
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'

/*
  Monaco, bundled with the app instead of fetched from a CDN, with only what
  the draft code needs: the editor, the C grammar (only C is supported for now) and the
  base worker. Importing this module is what loads it, so it is only ever
  imported behind a lazy boundary.
*/

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }

loader.config({ monaco })

export { monaco }

/* ---------------------------------------------------------------------------
   Themes: the editor sits in a card, so it takes the card's ground and the
   app's teal for the cursor and selection.
--------------------------------------------------------------------------- */

monaco.editor.defineTheme('correcta-light', {
  base: 'vs',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '7a8a8c', fontStyle: 'italic' },
    { token: 'keyword', foreground: '7b3fa8' },
    { token: 'string', foreground: '2f7d4a' },
    { token: 'number', foreground: 'b0561e' },
    { token: 'type', foreground: '1f6f8b' },
  ],
  colors: {
    'editor.background': '#ffffff',
    'editor.foreground': '#22292b',
    'editorLineNumber.foreground': '#b3bcbe',
    'editorLineNumber.activeForeground': '#5d6a6c',
    'editor.lineHighlightBackground': '#f4f7f7',
    'editor.lineHighlightBorder': '#00000000',
    'editorCursor.foreground': '#127a77',
    'editor.selectionBackground': '#127a7729',
    'editorIndentGuide.background1': '#e6ebeb',
    'editorWidget.background': '#ffffff',
  },
})

monaco.editor.defineTheme('correcta-dark', {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '6f7d7f', fontStyle: 'italic' },
    { token: 'keyword', foreground: 'c9a2ef' },
    { token: 'string', foreground: '96d4a6' },
    { token: 'number', foreground: 'f0b27a' },
    { token: 'type', foreground: '7fcde0' },
  ],
  colors: {
    'editor.background': '#15191a',
    'editor.foreground': '#e9eeee',
    'editorLineNumber.foreground': '#4a5557',
    'editorLineNumber.activeForeground': '#a3b0b2',
    'editor.lineHighlightBackground': '#1c2122',
    'editor.lineHighlightBorder': '#00000000',
    'editorCursor.foreground': '#7fd3cd',
    'editor.selectionBackground': '#7fd3cd33',
    'editorIndentGuide.background1': '#262c2d',
    'editorWidget.background': '#1a1f20',
  },
})

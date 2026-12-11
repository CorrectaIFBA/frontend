import Editor from '@monaco-editor/react'
import { useEffect, useRef, useState } from 'react'
import type { ProgrammingLanguage } from '@/shared/api/assessments'
import { highlightDecorations, markDecorations, revealRange } from '@/shared/editor/code-mark-decorations'
import { CodeMarkHoverCard } from '@/shared/editor/code-mark-hover-card'
import type { CodeMark, CodeReveal, RenderCodeMarkHover } from '@/shared/editor/code-marks'
import { FONT } from '@/shared/editor/editor-font'
import { MONACO_LANGUAGE } from '@/shared/editor/languages'
import { monaco, watchDiagnostics } from '@/shared/editor/monaco'
import { useCodeMarkHover } from '@/shared/editor/use-code-mark-hover'
import { type PasteReport, usePasteGuard } from '@/shared/editor/use-paste-guard'
import { cn } from '@/shared/lib/cn'
import { useTheme } from '@/shared/lib/theme-provider'

export type CodeEditorProps = {
  language: ProgrammingLanguage
  value: string
  onChange?: (value: string) => void
  readOnly?: boolean
  /** Fixed height in pixels, or any CSS height such as `100%`; the editor scrolls past it. */
  height?: number | string
  ariaLabel?: string
  className?: string
  /**
   * Refuses pasted and dropped text unless it was copied or cut inside an editor on this page.
   * A barrier for the interface, not a security boundary.
   */
  blockPaste?: boolean
  /** Underlines clang's errors and warnings as the code changes. */
  diagnostics?: boolean
  /** Every paste or drop into the editor, refused or not. */
  onPaste?: (paste: PasteReport) => void
  /** Tinted stretches of code. */
  marks?: CodeMark[]
  /** The card shown while the pointer rests on marks. */
  renderMarkHover?: RenderCodeMarkHover
  /** Scrolls to a range and flashes it, each time its key changes. */
  reveal?: CodeReveal | null
  /** Ids of marks drawn above the others, such as those of a group hovered outside the editor. */
  highlightedMarkIds?: string[]
  /** The ids of the marks under the pointer each time they change; empty when the pointer leaves them. */
  onHoverMarks?: (markIds: string[]) => void
}

export default function CodeEditorImpl({
  language,
  value,
  onChange,
  readOnly,
  height = 420,
  ariaLabel,
  className,
  blockPaste,
  onPaste,
  diagnostics = false,
  marks,
  renderMarkHover,
  reveal,
  highlightedMarkIds,
  onHoverMarks,
}: CodeEditorProps) {
  const { resolvedTheme } = useTheme()
  const frame = useRef<HTMLDivElement>(null)
  const [editor, setEditor] = useState<monaco.editor.IStandaloneCodeEditor | null>(null)
  const { hover, card } = useCodeMarkHover(editor, marks)
  const hasMarks = Boolean(marks?.length)
  const onHoverMarksRef = useRef(onHoverMarks)
  const hoveredMarkIds = hover?.markIds.join() ?? ''

  onHoverMarksRef.current = onHoverMarks

  usePasteGuard(frame, { blockPaste, onPaste })

  const diagnosticsOn = useRef(diagnostics)
  diagnosticsOn.current = diagnostics
  const watcher = useRef<ReturnType<typeof watchDiagnostics> | null>(null)

  useEffect(() => () => watcher.current?.dispose(), [])
  // Turning them off clears the marks at once; turning them on asks again.
  useEffect(() => {
    watcher.current?.refresh()
  }, [diagnostics])

  useEffect(() => {
    const model = editor?.getModel()
    if (!editor || !model || !marks?.length) return

    const collection = editor.createDecorationsCollection(markDecorations(editor, marks))
    // Spans over several lines are measured in the font's character width, known only once the font loads.
    const fontChange = editor.onDidChangeConfiguration((event) => {
      if (event.hasChanged(monaco.editor.EditorOption.fontInfo)) collection.set(markDecorations(editor, marks))
    })

    return () => {
      fontChange.dispose()
      collection.clear()
    }
  }, [editor, marks, value])

  useEffect(() => {
    const model = editor?.getModel()
    if (!editor || !model || !marks?.length || !highlightedMarkIds?.length) return

    const highlighted = new Set(highlightedMarkIds)
    const collection = editor.createDecorationsCollection(
      highlightDecorations(editor, marks.filter((mark) => highlighted.has(mark.id)))
    )

    return () => collection.clear()
  }, [editor, marks, value, highlightedMarkIds])

  // Keyed by the joined ids, so a card that only moves does not report again.
  useEffect(() => {
    onHoverMarksRef.current?.(hoveredMarkIds ? hoveredMarkIds.split(',') : [])
  }, [hoveredMarkIds])

  useEffect(() => {
    if (editor && reveal) revealRange(editor, reveal.range)
  }, [editor, reveal])

  return (
    <div className={cn('overflow-hidden', className)} ref={frame} style={{ height }}>
      <Editor
        onMount={(mounted) => {
          setEditor(mounted)
          if (!readOnly) watcher.current = watchDiagnostics(mounted, () => diagnosticsOn.current)
        }}
        language={MONACO_LANGUAGE[language]}
        loading={null}
        onChange={(next) => onChange?.(next ?? '')}
        options={{
          ariaLabel,
          readOnly,
          // The icons of the marks sit in the glyph margin, and their colours beside the line numbers.
          glyphMargin: hasMarks,
          lineDecorationsWidth: hasMarks ? 16 : 10,
          fontFamily: FONT,
          fontSize: 13,
          lineHeight: 20,
          fontLigatures: false,
          tabSize: 4,
          insertSpaces: true,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          padding: { top: 12, bottom: 12 },
          renderLineHighlight: readOnly ? 'none' : 'line',
          quickSuggestions: { other: true, comments: false, strings: false },
          suggestOnTriggerCharacters: true,
          wordBasedSuggestions: 'currentDocument',
          tabCompletion: 'on',
          snippetSuggestions: 'inline',
          bracketPairColorization: { enabled: true },
          guides: { indentation: true, bracketPairs: false },
          // With marks, the scrollbar shows where each one sits in the whole code.
          overviewRulerLanes: hasMarks ? 1 : 0,
          overviewRulerBorder: false,
          hideCursorInOverviewRuler: true,
          scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10, alwaysConsumeMouseWheel: false },
          stickyScroll: { enabled: false },
          domReadOnly: readOnly,
          // The context menu pastes through the clipboard API, past the listeners above.
          contextmenu: !blockPaste,
        }}
        theme={resolvedTheme === 'dark' ? 'correcta-dark' : 'correcta-light'}
        value={value}
      />
      {hover && renderMarkHover ? (
        <CodeMarkHoverCard
          boundsRef={frame}
          cardRef={card.ref}
          key={hover.markIds.join()}
          onPointerEnter={card.onPointerEnter}
          onPointerLeave={card.onPointerLeave}
          x={hover.x}
          y={hover.y}
        >
          {renderMarkHover(hover.markIds)}
        </CodeMarkHoverCard>
      ) : null}
    </div>
  )
}

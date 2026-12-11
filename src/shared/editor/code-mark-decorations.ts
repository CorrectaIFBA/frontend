import type { CodeMark, CodeMarkTone, CodeRange } from '@/shared/editor/code-marks'
import { monaco } from '@/shared/editor/monaco'

/*
  Monaco paints decorations through class names. Tones have fixed rules,
  taken from the app's status colours; each set of hues met on one line gets
  its own rules, written once into the same stylesheet.

  Each line takes one ground only, from the most serious tone among the
  whole-line marks that cover it, so overlapping ranges never pile up into
  a muddy colour. A range with columns on one line takes a lighter ground on
  its text only; over several lines it reads like a text selection.
*/

const FLASH_MS = 1400
/** A quick glide to a revealed range, so the eye follows the code instead of seeing it jump. */
const SCROLL_MS = 220

/** Most serious first: where marks overlap, the first tone in this list paints the line. */
const TONE_ORDER: CodeMarkTone[] = ['danger', 'warning', 'success', 'info']

const TONE_COLOR: Record<CodeMarkTone, string> = {
  success: 'var(--success)',
  danger: 'var(--destructive)',
  warning: 'var(--warning)',
  info: 'oklch(0.62 0.12 250)',
}

const svgIcon = (body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.25' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='10'/>${body}</svg>`
  )}")`

/** Lucide's circle-check, circle-minus, circle-alert and info. */
const TONE_ICON: Record<CodeMarkTone, string> = {
  success: svgIcon("<path d='m9 12 2 2 4-4'/>"),
  danger: svgIcon("<path d='M8 12h8'/>"),
  warning: svgIcon("<path d='M12 8v4'/><path d='M12 16h.01'/>"),
  info: svgIcon("<path d='M12 16v-4'/><path d='M12 8h.01'/>"),
}

let sheet: CSSStyleSheet | null = null
const styledHueSets = new Set<string>()

function addRules(rules: string[]) {
  const target = styleSheet()

  for (const rule of rules) target.insertRule(rule, target.cssRules.length)
}

function styleSheet() {
  if (sheet) return sheet

  const element = document.createElement('style')

  element.dataset.codeMarks = ''
  document.head.append(element)
  sheet = element.sheet as CSSStyleSheet
  addRules([
    `.code-mark-flash { outline: 2px solid var(--ring); outline-offset: -1px; border-radius: 2px; animation: code-mark-flash ${FLASH_MS}ms ease-out forwards; }`,
    '@keyframes code-mark-flash { 0%, 60% { outline-color: var(--ring); } 100% { outline-color: transparent; } }',
    '@media (prefers-reduced-motion: reduce) { .code-mark-flash { animation: none; } }',
    '.code-mark-glyph { margin-left: 4px; mask-repeat: no-repeat; mask-position: center; mask-size: 14px 14px; }',
    ...TONE_ORDER.flatMap((tone) => [
      `.code-mark-line-${tone} { background-color: color-mix(in oklch, ${TONE_COLOR[tone]} 17%, transparent); }`,
      `.code-mark-text-${tone} { background-color: color-mix(in oklch, ${TONE_COLOR[tone]} 13%, transparent); border-radius: 2px; box-shadow: inset 0 -1.5px 0 color-mix(in oklch, ${TONE_COLOR[tone]} 70%, transparent); }`,
      `.code-mark-glyph-${tone} { background-color: ${TONE_COLOR[tone]}; mask-image: ${TONE_ICON[tone]}; }`,
      `.code-mark-ground-${tone} { --code-mark-ground: color-mix(in oklch, ${TONE_COLOR[tone]} 17%, transparent); }`,
    ]),
  ])

  return sheet
}

/** The line numbers in the hue of the line's only group, or in the first of them; the strip beside shows every hue. */
function hueClasses(hues: number[]) {
  const key = hues.join('-')

  if (!styledHueSets.has(key)) {
    const share = 100 / hues.length
    const stops = (lightness: number, chroma: number) =>
      hues
        .map((hue, index) => `oklch(${lightness} ${chroma} ${hue}) ${index * share}% ${(index + 1) * share}%`)
        .join(', ')

    addRules([
      `.code-mark-number-${key} { color: oklch(0.5 0.17 ${hues[0]}) !important; font-weight: 600; }`,
      `.dark .code-mark-number-${key} { color: oklch(0.8 0.14 ${hues[0]}) !important; }`,
      `.code-mark-strip-${key} { width: ${Math.min(hues.length, 4) * 3}px !important; margin-left: 3px; border-radius: 1px; background: linear-gradient(to right, ${stops(0.62, 0.17)}); }`,
      `.dark .code-mark-strip-${key} { background: linear-gradient(to right, ${stops(0.72, 0.15)}); }`,
    ])
    styledHueSets.add(key)
  }

  return { number: `code-mark-number-${key}`, strip: `code-mark-strip-${key}` }
}

const styledHighlightHues = new Set<number>()

/** A highlighted mark's lines take a ground in its hue, the hue's strip beside the numbers being its bar; its text with columns, an outline too. */
function highlightClasses(hue: number) {
  if (!styledHighlightHues.has(hue)) {
    addRules([
      `.code-mark-highlight-line-${hue} { background-color: oklch(0.62 0.17 ${hue} / 0.14); }`,
      `.dark .code-mark-highlight-line-${hue} { background-color: oklch(0.72 0.15 ${hue} / 0.16); }`,
      `.code-mark-highlight-ground-${hue} { --code-mark-ground: oklch(0.62 0.17 ${hue} / 0.14); }`,
      `.dark .code-mark-highlight-ground-${hue} { --code-mark-ground: oklch(0.72 0.15 ${hue} / 0.16); }`,
      `.code-mark-highlight-text-${hue} { outline: 1.5px solid oklch(0.62 0.17 ${hue}); outline-offset: -1px; border-radius: 2px; }`,
      `.dark .code-mark-highlight-text-${hue} { outline-color: oklch(0.72 0.15 ${hue}); }`,
    ])
    styledHighlightHues.add(hue)
  }

  return {
    line: `code-mark-highlight-line-${hue}`,
    text: `code-mark-highlight-text-${hue}`,
    ground: `code-mark-highlight-ground-${hue}`,
  }
}

const isWholeLines = (range: CodeRange) => range.startColumn === null || range.endColumn === null

/** The range in Monaco's terms, kept inside the model; Monaco's end column is excluded. */
export function monacoRange(model: monaco.editor.ITextModel, range: CodeRange) {
  const lastLine = model.getLineCount()
  const startLine = Math.min(Math.max(range.startLine, 1), lastLine)
  const endLine = Math.min(Math.max(range.endLine, startLine), lastLine)

  if (range.startColumn === null || range.endColumn === null) {
    return new monaco.Range(startLine, 1, endLine, model.getLineMaxColumn(endLine))
  }

  const startColumn = Math.min(Math.max(range.startColumn, 1), model.getLineMaxColumn(startLine))
  const endColumn = Math.min(range.endColumn + 1, model.getLineMaxColumn(endLine))

  return new monaco.Range(startLine, startColumn, endLine, Math.max(endColumn, startLine === endLine ? startColumn : 1))
}

const styledEdges = new Set<string>()

/** The ground from `pixels` to the right edge of the line (`from`), or from its left edge up to `pixels` (`upTo`). */
function edgeClass(side: 'from' | 'upTo', pixels: number) {
  const key = `${side}-${pixels}`

  if (!styledEdges.has(key)) {
    const stops = side === 'from' ? `transparent ${pixels}px, var(--code-mark-ground) ${pixels}px` : `var(--code-mark-ground) ${pixels}px, transparent ${pixels}px`

    addRules([`.code-mark-edge-${key} { background-image: linear-gradient(to right, ${stops}); }`])
    styledEdges.add(key)
  }

  return `code-mark-edge-${key}`
}

/** Pixels from the start of the line to the column, tabs expanded; the editor's font is monospace. */
function columnOffset(editor: monaco.editor.IStandaloneCodeEditor, line: number, column: number) {
  const model = editor.getModel()!
  const text = model.getLineContent(line).slice(0, column - 1)
  const tabSize = model.getOptions().tabSize
  let visibleColumn = 0

  for (const character of text) visibleColumn = character === '\t' ? visibleColumn + tabSize - (visibleColumn % tabSize) : visibleColumn + 1

  return Math.round(visibleColumn * editor.getOption(monaco.editor.EditorOption.fontInfo).typicalHalfwidthCharacterWidth)
}

/**
 * A range with columns over several lines reads like a text selection: its
 * first line from the start column to the line's right edge, the lines between
 * whole, the last from the line's start up to the end column. Each `ground`
 * class sets the colour through `--code-mark-ground`.
 */
function spanDecorations(editor: monaco.editor.IStandaloneCodeEditor, range: monaco.Range, ground: string, lineClass: string) {
  const whole = (line: number, className: string, marginClassName?: string): monaco.editor.IModelDeltaDecoration => ({
    range: new monaco.Range(line, 1, line, 1),
    options: { isWholeLine: true, className, marginClassName },
  })
  const decorations = [
    whole(range.startLineNumber, `${ground} ${edgeClass('from', columnOffset(editor, range.startLineNumber, range.startColumn))}`),
    whole(range.endLineNumber, `${ground} ${edgeClass('upTo', columnOffset(editor, range.endLineNumber, range.endColumn))}`, lineClass),
  ]

  for (let line = range.startLineNumber + 1; line < range.endLineNumber; line++) decorations.push(whole(line, lineClass, lineClass))

  return decorations
}

type LineMarks = { tones: Set<CodeMarkTone>; hues: Set<number> }

export function markDecorations(editor: monaco.editor.IStandaloneCodeEditor, marks: CodeMark[]) {
  const model = editor.getModel()
  if (!model) return []

  styleSheet()

  const linesByNumber = new Map<number, LineMarks>()
  const glyphKeys = new Set<string>()
  const decorations: monaco.editor.IModelDeltaDecoration[] = []

  for (const mark of marks) {
    const range = monacoRange(model, mark.range)
    const hue = Math.round(mark.hue) % 360
    const isWhole = isWholeLines(mark.range)
    const isSpan = !isWhole && range.startLineNumber < range.endLineNumber

    for (let line = range.startLineNumber; line <= range.endLineNumber; line++) {
      const entry = linesByNumber.get(line) ?? { tones: new Set(), hues: new Set() }

      if (isWhole) entry.tones.add(mark.tone)
      entry.hues.add(hue)
      linesByNumber.set(line, entry)
    }

    // Its place in the whole code, on the scrollbar, in the group's hue; hsl, since the ruler paints a canvas.
    decorations.push({
      range,
      options: {
        overviewRuler: { color: `hsl(${hue}, 70%, 50%)`, position: monaco.editor.OverviewRulerLane.Full },
      },
    })

    // One icon per tone on a line, however many marks of that tone start there.
    const glyphKey = `${range.startLineNumber}:${mark.tone}`

    if (!glyphKeys.has(glyphKey)) {
      glyphKeys.add(glyphKey)
      decorations.push({
        range: new monaco.Range(range.startLineNumber, 1, range.startLineNumber, 1),
        options: { glyphMarginClassName: `code-mark-glyph code-mark-glyph-${mark.tone}` },
      })
    }
    if (isSpan) {
      decorations.push(...spanDecorations(editor, range, `code-mark-ground-${mark.tone}`, `code-mark-line-${mark.tone}`))
    } else if (!isWhole) {
      decorations.push({
        range,
        options: {
          inlineClassName: `code-mark-text-${mark.tone}`,
          stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
        },
      })
    }
  }

  for (const [line, entry] of linesByNumber) {
    const tone = TONE_ORDER.find((candidate) => entry.tones.has(candidate))
    const classes = hueClasses([...entry.hues].sort((first, second) => first - second))

    decorations.push({
      range: new monaco.Range(line, 1, line, 1),
      options: {
        isWholeLine: true,
        className: tone ? `code-mark-line-${tone}` : undefined,
        // The ground runs on under the line numbers, so no white gap splits it from the code.
        marginClassName: tone ? `code-mark-line-${tone}` : undefined,
        lineNumberClassName: classes.number,
        linesDecorationsClassName: classes.strip,
      },
    })
  }

  return decorations
}

/** Marks drawn above the others, such as those of a group hovered outside the editor. */
export function highlightDecorations(editor: monaco.editor.IStandaloneCodeEditor, marks: CodeMark[]) {
  const model = editor.getModel()
  if (!model) return []

  styleSheet()

  const decorations: monaco.editor.IModelDeltaDecoration[] = []

  for (const mark of marks) {
    const range = monacoRange(model, mark.range)
    const classes = highlightClasses(Math.round(mark.hue) % 360)

    if (isWholeLines(mark.range)) {
      decorations.push({
        range: new monaco.Range(range.startLineNumber, 1, range.endLineNumber, 1),
        options: { isWholeLine: true, className: classes.line },
      })
      continue
    }

    if (range.startLineNumber < range.endLineNumber) decorations.push(...spanDecorations(editor, range, classes.ground, classes.line))
    else decorations.push({ range, options: { inlineClassName: classes.text } })
  }

  return decorations
}

const scrollFrames = new WeakMap<monaco.editor.IStandaloneCodeEditor, number>()

/** Glides the range to the middle of the editor, unless it is already in view; a new glide replaces the running one. */
function glideTo(editor: monaco.editor.IStandaloneCodeEditor, target: monaco.Range) {
  const isInView = editor
    .getVisibleRanges()
    .some((visible) => visible.startLineNumber <= target.startLineNumber && visible.endLineNumber >= target.endLineNumber)
  if (isInView) return

  const lineHeight = editor.getOption(monaco.editor.EditorOption.lineHeight)
  const rangeMiddle =
    (editor.getTopForLineNumber(target.startLineNumber) + editor.getTopForLineNumber(target.endLineNumber) + lineHeight) / 2
  const maximumTop = Math.max(0, editor.getScrollHeight() - editor.getLayoutInfo().height)
  const destination = Math.min(Math.max(rangeMiddle - editor.getLayoutInfo().height / 2, 0), maximumTop)
  const origin = editor.getScrollTop()
  const startedAt = performance.now()

  window.cancelAnimationFrame(scrollFrames.get(editor) ?? 0)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return editor.setScrollTop(destination)

  const step = (now: number) => {
    const progress = Math.min((now - startedAt) / SCROLL_MS, 1)
    const eased = 1 - (1 - progress) ** 3

    editor.setScrollTop(origin + (destination - origin) * eased, monaco.editor.ScrollType.Immediate)
    if (progress < 1) scrollFrames.set(editor, window.requestAnimationFrame(step))
  }

  scrollFrames.set(editor, window.requestAnimationFrame(step))
}

/** Glides to the range and outlines it for a moment. */
export function revealRange(editor: monaco.editor.IStandaloneCodeEditor, range: CodeRange) {
  const model = editor.getModel()
  if (!model) return

  styleSheet()

  const target = monacoRange(model, range)
  const flash = editor.createDecorationsCollection([
    { range: target, options: { className: 'code-mark-flash', isWholeLine: isWholeLines(range) } },
  ])

  glideTo(editor, target)
  window.setTimeout(() => flash.clear(), FLASH_MS)
}

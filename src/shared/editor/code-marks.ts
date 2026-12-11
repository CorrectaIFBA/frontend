import type { ReactNode } from 'react'

/** A place in the code. Lines and columns start at 1; the end column is included. Columns are `null` for whole lines. */
export type CodeRange = {
  startLine: number
  startColumn: number | null
  endLine: number
  endColumn: number | null
}

/** What a mark says about its code; it picks the ground and the icon. */
export type CodeMarkTone = 'success' | 'danger' | 'warning' | 'info'

/*
  A tinted stretch of code. The tone paints the ground: whole lines take a
  stronger one than a range with columns, so a precise fragment reads apart
  from the lines around it. The hue marks the line numbers, and an icon of
  the tone sits in the margin of the first line.
*/
export type CodeMark = {
  id: string
  range: CodeRange
  tone: CodeMarkTone
  /** OKLCH hue, 0 to 360, of the group the mark belongs to. */
  hue: number
}

/** The card shown while the pointer rests on marked code, given the ids of the marks under it. */
export type RenderCodeMarkHover = (markIds: string[]) => ReactNode

/** Scrolls the editor to `range` and flashes it; a new `key` asks again for the same range. */
export type CodeReveal = {
  range: CodeRange
  key: number
}

/** Whether the mark covers the position; a range of whole lines covers every column of its lines. */
export function markCovers(mark: CodeMark, line: number, column: number) {
  const { startLine, startColumn, endLine, endColumn } = mark.range

  if (line < startLine || line > endLine) return false
  if (startColumn === null || endColumn === null) return true
  if (line === startLine && column < startColumn) return false

  return !(line === endLine && column > endColumn + 1)
}

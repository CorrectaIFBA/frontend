import type { SourcePosition } from '@/shared/api/submission-results'

/** “Linhas 205–213”, “Linha 10, colunas 4–25” or “Linhas 15:1–19:3”. */
export function formatSourcePosition({ startLine, startColumn, endLine, endColumn }: SourcePosition) {
  if (startColumn === null || endColumn === null) {
    return startLine === endLine ? `Linha ${startLine}` : `Linhas ${startLine}–${endLine}`
  }
  if (startLine === endLine) {
    return startColumn === endColumn
      ? `Linha ${startLine}, coluna ${startColumn}`
      : `Linha ${startLine}, colunas ${startColumn}–${endColumn}`
  }

  return `Linhas ${startLine}:${startColumn}–${endLine}:${endColumn}`
}

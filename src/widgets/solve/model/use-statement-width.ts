import { useState } from 'react'
import { rememberStatementWidth, statementWidth } from '@/shared/lib/solve-preferences'

const DEFAULT_STATEMENT_WIDTH = 400

/** The statement column's width, kept in the browser across questions and reloads. */
export function useStatementWidth() {
  const [width, setWidthState] = useState(() => statementWidth() ?? DEFAULT_STATEMENT_WIDTH)

  const setWidth = (next: number) => {
    setWidthState(next)
    rememberStatementWidth(next)
  }

  return [width, setWidth] as const
}

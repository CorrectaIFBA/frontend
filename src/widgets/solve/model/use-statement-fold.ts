import { useState } from 'react'
import {
  rememberStatementFolded,
  rememberStatementLocked,
  type StatementScope,
  statementFolded,
  statementLocked,
} from '@/shared/lib/solve-preferences'

/*
  A countdown on top of the statement: before it folds because it was just
  opened and left alone, or because the pointer rests on the work beside it;
  or, while it is peeked at from its folded bar, before it opens for good.
*/
export type StatementFoldCountdown = { reason: 'opening' | 'resting' | 'peeking'; durationMs: number }

const OPENING_MS = 5_000
const RESTING_MS = 10_000

/*
  Whether the statement is folded. Anyone folds and opens it by hand. With
  `autoFolds` (faculty reviewing a submission) it also folds by itself:
  5 seconds after the question opens, unless it is used (the countdown
  pauses while the pointer is on it and stops at a click, a scroll or a key);
  and after the pointer rests 10 seconds on the code, the criteria or a
  code tooltip. The countdown bar ends the countdown, so what it shows is
  what happens. Locking stops every countdown until the statement is folded
  by hand or unlocked. Folded and locked are kept in the browser, across
  questions and reloads.
*/
export function useStatementFold(autoFolds: boolean, scope: StatementScope) {
  const [isFolded, setFoldedState] = useState(() => statementFolded(scope))
  const [isLocked, setLockedState] = useState(() => autoFolds && statementLocked())
  const [countdown, setCountdown] = useState<StatementFoldCountdown | null>(
    autoFolds && !isFolded && !isLocked ? { reason: 'opening', durationMs: OPENING_MS } : null
  )
  const [isPointerOnStatement, setPointerOnStatement] = useState(false)

  const setFolded = (folded: boolean) => {
    setFoldedState(folded)
    rememberStatementFolded(scope, folded)
  }

  const setLocked = (locked: boolean) => {
    setLockedState(locked)
    rememberStatementLocked(locked)
  }

  const fold = () => {
    setFolded(true)
    if (isLocked) setLocked(false)
    setCountdown(null)
  }

  const toggleLock = () => {
    setLocked(!isLocked)
    setCountdown(null)
  }

  const unfold = () => {
    setFolded(false)
    setCountdown(null)
  }

  const stopOpeningCountdown = () => {
    if (countdown?.reason === 'opening') setCountdown(null)
  }

  const statementHandlers = {
    onPointerEnter: () => setPointerOnStatement(true),
    onPointerLeave: () => setPointerOnStatement(false),
    onPointerDown: stopOpeningCountdown,
    onWheel: stopOpeningCountdown,
    onKeyDown: stopOpeningCountdown,
  }

  const workHandlers = {
    onPointerEnter: () => {
      if (autoFolds && !isFolded && !isLocked && countdown === null) setCountdown({ reason: 'resting', durationMs: RESTING_MS })
    },
    onPointerLeave: () => {
      if (countdown?.reason === 'resting') setCountdown(null)
    },
  }

  return {
    isFolded,
    fold,
    isLocked,
    /** Only where the statement folds by itself; elsewhere there is nothing to lock. */
    toggleLock: autoFolds ? toggleLock : undefined,
    unfold,
    countdown,
    isCountdownPaused: countdown?.reason === 'opening' && isPointerOnStatement,
    statementHandlers,
    workHandlers,
  }
}

import { useState } from 'react'
import type { StatementFoldCountdown } from '@/widgets/solve/model/use-statement-fold'

const PEEK_COUNTDOWN: StatementFoldCountdown = { reason: 'peeking', durationMs: 5_000 }

/** `closing` keeps the statement on screen while it fades out. */
type PeekState = 'hidden' | 'shown' | 'closing'

/*
  A folded statement shown over the editor while the pointer is on its bar
  or on the statement itself. Resting there 5 seconds opens it for good,
  as a click on the bar would. Leaving fades it out; coming back during the
  fade shows it again.
*/
export function useStatementPeek() {
  const [state, setState] = useState<PeekState>('hidden')

  const close = () => setState((current) => (current === 'hidden' ? current : 'closing'))

  return {
    state,
    countdown: PEEK_COUNTDOWN,
    close,
    /** Called when the fade-out ends. */
    onClosed: () => setState((current) => (current === 'closing' ? 'hidden' : current)),
    handlers: {
      onPointerEnter: () => setState('shown'),
      onPointerLeave: close,
    },
  }
}

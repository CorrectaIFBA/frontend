import { SESSION_STATE_LABEL, SESSION_TONE } from '@/entities/session/config/session-state'
import { LateStatus } from '@/entities/session/ui/late-status'
import type { SessionState } from '@/shared/api/sessions'
import { StatusPill } from '@/shared/ui/status-pill'

type SessionStatusProps = {
  state: SessionState
  /** A late hand-in shows only “Entregue com atraso”, in place of “Entregue”. */
  isLate?: boolean
}

export function SessionStatus({ state, isLate = false }: SessionStatusProps) {
  if (isLate && state === 'SUBMITTED') return <LateStatus />

  return <StatusPill label={SESSION_STATE_LABEL[state]} tone={SESSION_TONE[state]} />
}

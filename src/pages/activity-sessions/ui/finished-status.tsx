import { SessionStatus } from '@/entities/session'
import type { Session } from '@/shared/api/sessions'

export type FinishedStatusProps = { session: Session }

export function FinishedStatus({ session }: FinishedStatusProps) {
  return <SessionStatus isLate={session.late} state={session.state} />
}

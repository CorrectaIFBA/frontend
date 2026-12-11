import { formatDuration, SessionStatus } from '@/entities/session'
import type { SessionSummary } from '@/shared/api/sessions'
import { dateTimeFormat, relativeDate } from '@/shared/lib/date-format'
import { FactList } from '@/shared/ui/fact-list'

export type SubmissionDetailsSession = Pick<SessionSummary, 'state' | 'startedAt' | 'finishedAt' | 'late'>

/** The facts of the hand-in: how it ended, when it started and ended, and how long it took. */
export function SubmissionDetails({ session }: { session: SubmissionDetailsSession }) {
  const { finishedAt, startedAt } = session
  const facts = [
    { label: 'Situação', value: <SessionStatus isLate={session.late} state={session.state} /> },
    { label: 'Iniciada em', value: dateTimeFormat.format(new Date(startedAt)) },
    ...(finishedAt
      ? [
          { label: 'Encerrada em', value: `${dateTimeFormat.format(new Date(finishedAt))} (${relativeDate(finishedAt)})` },
          {
            label: 'Duração',
            value: formatDuration(Math.round((new Date(finishedAt).getTime() - new Date(startedAt).getTime()) / 1000)),
          },
        ]
      : []),
  ]

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <FactList facts={facts} />
    </div>
  )
}

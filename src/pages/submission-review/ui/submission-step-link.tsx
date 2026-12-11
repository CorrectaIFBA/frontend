import { Link } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { RosterEntry, RosterOrder } from '@/shared/api/sessions'
import { Button } from '@/shared/ui/button'

type SubmissionStepLinkProps = {
  direction: 'previous' | 'next'
  entry: RosterEntry | null
  params: { cohortRef: string; assessmentSlug: string }
  /** Kept on the way, so the same question opens for the next student. */
  questionSlug: string | undefined
  rosterOrder: RosterOrder
}

const LABELS = { previous: 'Envio anterior', next: 'Próximo envio' }

/** A step to the attempt before or after this one; disabled at either end. */
export function SubmissionStepLink({ direction, entry, params, questionSlug, rosterOrder }: SubmissionStepLinkProps) {
  const Icon = direction === 'previous' ? ChevronLeft : ChevronRight
  const label = LABELS[direction]

  if (!entry?.session) {
    return (
      <Button aria-label={label} disabled size="icon-xs" title={label} variant="ghost-muted">
        <Icon />
      </Button>
    )
  }

  const name = entry.displayName ?? 'Perfil indisponível'

  return (
    <Button aria-label={`${label}: ${name}`} asChild size="icon-xs" title={`${label}: ${name}`} variant="ghost-muted">
      <Link
        params={{ ...params, sessionId: entry.session.id }}
        search={questionSlug ? { question: questionSlug } : {}}
        state={(previous) => ({ ...previous, studentName: name, rosterOrder })}
        to="/classes/$cohortRef/activities/$assessmentSlug/submissions/$sessionId"
      >
        <Icon />
      </Link>
    </Button>
  )
}

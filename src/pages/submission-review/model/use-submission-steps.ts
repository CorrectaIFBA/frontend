import { useQuery } from '@tanstack/react-query'
import { type RosterEntry, type RosterOrder, sessionRosterQueryOptions } from '@/shared/api/sessions'

/** The service hands at most this many roster rows at once. */
const ROSTER_LIMIT = 100

const DEFAULT_ORDER: RosterOrder = { sort: 'finishedAt', dir: 'desc' }

/*
  The finished attempts around the open one, in the order of the table the
  page was opened from, or the table's default order after a pasted link.
  Only the first 100 rows are walked.
*/
export function useSubmissionSteps(assessmentId: string, sessionId: string, order: RosterOrder | undefined) {
  const { sort, dir, search } = order ?? DEFAULT_ORDER
  const query = useQuery({
    ...sessionRosterQueryOptions(
      assessmentId,
      { group: 'FINISHED', search },
      { page: 0, size: ROSTER_LIMIT, sortBy: sort, sortDirection: dir }
    ),
    enabled: Boolean(assessmentId),
  })
  const entries = (query.data?.content ?? []).filter((entry) => entry.session)
  const index = entries.findIndex((entry) => entry.session?.id === sessionId)
  const entryAt = (position: number): RosterEntry | null => (index >= 0 ? (entries[position] ?? null) : null)

  return {
    current: entryAt(index),
    previous: entryAt(index - 1),
    next: entryAt(index + 1),
    /** 1-based place of the open attempt; `null` when it is not among the rows. */
    position: index >= 0 ? index + 1 : null,
    total: entries.length,
    order: order ?? DEFAULT_ORDER,
  }
}

export type SubmissionSteps = ReturnType<typeof useSubmissionSteps>

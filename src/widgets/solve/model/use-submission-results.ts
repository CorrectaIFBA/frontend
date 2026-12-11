import { useQuery } from '@tanstack/react-query'
import { submissionResultsQueryOptions } from '@/shared/api/submission-results'
import type { SubmittedWorkspace } from '@/shared/api/workspaces'
import { isAwaitingResults } from '@/widgets/solve/lib/attempt-result'

const POLL_INTERVAL_MS = 3000

/*
  The final evaluations of a finished attempt. They run after the hand-in,
  so the page asks again until every handed-in question has its result.
  After a re-evaluation, it also asks until `pollsUntil` (epoch ms): the
  earlier results stay complete until the new run is queued.
*/
export function useSubmissionResults(
  assessmentId: string,
  studentProfileId: string | undefined,
  workspaces: SubmittedWorkspace[] | undefined,
  enabled: boolean,
  pollsUntil = 0
) {
  return useQuery({
    ...submissionResultsQueryOptions(assessmentId, studentProfileId),
    enabled,
    refetchInterval: (query) =>
      isAwaitingResults(query.state.data, workspaces) || Date.now() < pollsUntil ? POLL_INTERVAL_MS : false,
  })
}

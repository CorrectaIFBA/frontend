import type { EvaluationPartStatus, SubmissionResult } from '@/shared/api/submission-results'

export type PartState = 'queued' | 'running' | 'done' | 'failed' | 'skipped'

/** Where one part of a final evaluation stands: how many of its items have an answer, out of how many. */
export type PartProgress = {
  state: PartState
  done: number
  total: number
}

const STATE_OF: Record<EvaluationPartStatus, PartState> = {
  QUEUED: 'queued',
  RUNNING: 'running',
  COMPLETED: 'done',
  AWAITING_REVIEW: 'done',
  FAILED: 'failed',
  CANCELLED: 'failed',
  SKIPPED: 'skipped',
}

export const isPartActive = (progress: PartProgress) => progress.state === 'queued' || progress.state === 'running'

/*
  The test cases and the criteria run apart and end apart. Each part says
  its own status; a server that does not send the test cases' one leaves
  it to the cases themselves, each pending or running until it has a
  verdict.
*/
function testcaseProgress(result: SubmissionResult): PartProgress {
  const cases = result.testCases ?? []
  const done = cases.filter((testcase) => testcase.status !== 'PENDING' && testcase.status !== 'RUNNING').length

  if (result.testCaseEvaluationStatus) {
    return { state: STATE_OF[result.testCaseEvaluationStatus], done, total: cases.length }
  }

  const state: PartState =
    result.compilationSucceeded === false || (cases.length > 0 && done === cases.length)
      ? 'done'
      : result.status === 'FAILED' || result.status === 'CANCELLED'
        ? 'failed'
        : done > 0 || cases.some((testcase) => testcase.status === 'RUNNING')
          ? 'running'
          : 'queued'

  return { state, done, total: cases.length }
}

function criteriaProgress(result: SubmissionResult): PartProgress {
  const criteria = result.criteria ?? []

  return {
    state: result.criteriaEvaluationStatus ? STATE_OF[result.criteriaEvaluationStatus] : 'skipped',
    done: criteria.filter((criterion) => criterion.rating !== null).length,
    total: criteria.length,
  }
}

/*
  Both parts of a final evaluation. Faculty see them while some part runs,
  or after a part failed; once both end well, the final result says it all.
*/
export function evaluationProgress(result: SubmissionResult) {
  const testcases = testcaseProgress(result)
  const criteria = criteriaProgress(result)
  const parts = [testcases, criteria].filter((part) => part.state !== 'skipped')
  const isRunning = parts.some(isPartActive)

  return { testcases, criteria, isRunning, isShown: isRunning || parts.some((part) => part.state === 'failed') }
}

export type EvaluationProgressState = ReturnType<typeof evaluationProgress>

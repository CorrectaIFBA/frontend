import { useQuery } from '@tanstack/react-query'
import { ClipboardPen } from 'lucide-react'
import { useState } from 'react'
import { Navigate, getRouteApi, useRouterState } from '@tanstack/react-router'
import { useCohortView } from '@/entities/cohort'
import { AccountAvatar } from '@/entities/profile'
import { GradeSheet } from '@/features/grade-attempt'
import { ReevaluateDialog } from '@/features/reevaluate-submission'
import { GradeTotal, summarizeGrades } from '@/entities/grade'
import { ReviewBackLink } from '@/pages/submission-review/ui/review-back-link'
import { useSubmissionSteps } from '@/pages/submission-review/model/use-submission-steps'
import { ReviewNotice } from '@/pages/submission-review/ui/review-notice'
import { SubmissionStepLink } from '@/pages/submission-review/ui/submission-step-link'
import { assessmentBySlugQueryOptions, questionsQueryOptions } from '@/shared/api/assessments'
import { cohortAddress } from '@/shared/api/cohorts'
import { errorMessage } from '@/shared/api/errors'
import { sessionQueryOptions } from '@/shared/api/sessions'
import { studentGradesQueryOptions } from '@/shared/api/grades'
import { submittedWorkspacesQueryOptions } from '@/shared/api/workspaces'
import { Button } from '@/shared/ui/button'
import { SolveSkeleton, SubmissionReview, useSubmissionResults } from '@/widgets/solve'

/** How long the page keeps asking for results after a re-evaluation, until the new run shows as queued. */
const REEVALUATION_WATCH_MS = 20_000

const route = getRouteApi('/_app/classes/$cohortRef/activities/$assessmentSlug/submissions/$sessionId')

/*
  One student's attempt, for the cohort's faculty: the code handed in for
  each question, beside every test case with its input and expected output,
  evaluation cases included. Arrows beside the student step to the previous
  and next finished attempts, in the order of the submissions table that
  opened the page, keeping the open question.
*/
export function StudentSubmissionPage() {
  const { assessmentSlug, sessionId } = route.useParams()
  const { question: questionSlug } = route.useSearch()
  const studentName = useRouterState({ select: (state) => state.location.state.studentName })
  const rosterOrder = useRouterState({ select: (state) => state.location.state.rosterOrder })
  const { cohort, isFaculty } = useCohortView()
  const assessment = useQuery(assessmentBySlugQueryOptions(cohort.id, assessmentSlug))
  const assessmentId = assessment.data?.id ?? ''
  const session = useQuery({ ...sessionQueryOptions(assessmentId, sessionId), enabled: isFaculty && Boolean(assessmentId) })
  const studentProfileId = session.data?.studentProfileId
  const questions = useQuery({ ...questionsQueryOptions(assessmentId), enabled: Boolean(studentProfileId) })
  const workspaces = useQuery({
    ...submittedWorkspacesQueryOptions(assessmentId, studentProfileId),
    enabled: Boolean(studentProfileId),
  })
  const [pollsResultsUntil, setPollsResultsUntil] = useState(0)
  const results = useSubmissionResults(assessmentId, studentProfileId, workspaces.data, Boolean(studentProfileId), pollsResultsUntil)
  const params = { cohortRef: cohortAddress(cohort), assessmentSlug }
  const steps = useSubmissionSteps(isFaculty ? assessmentId : '', sessionId, rosterOrder)
  const [isGrading, setIsGrading] = useState(false)
  const grades = useQuery({ ...studentGradesQueryOptions(assessmentId, studentProfileId ?? ''), enabled: Boolean(studentProfileId) })

  if (!isFaculty) return <Navigate params={params} replace to="/classes/$cohortRef/activities/$assessmentSlug" />

  const error = assessment.error ?? session.error ?? questions.error ?? workspaces.error
  if (error) return <ReviewNotice message={errorMessage(error)} />
  if (!assessment.data || !session.data || !questions.data || !workspaces.data) return <SolveSkeleton />

  const name = steps.current?.displayName ?? studentName ?? 'Estudante'
  const stepProps = { params, questionSlug, rosterOrder: steps.order }

  return (
    <>
      <SubmissionReview
        actions={
          <>
            {grades.data ? (
              <GradeTotal
                className="px-1"
                showsLabel
                summary={summarizeGrades(questions.data, new Map(grades.data.map((grade) => [grade.questionId, grade])))}
              />
            ) : null}
            <ReevaluateDialog
              assessmentId={assessment.data.id}
              onRequested={() => setPollsResultsUntil(Date.now() + REEVALUATION_WATCH_MS)}
              studentName={name}
              studentProfileId={session.data.studentProfileId}
            />
            <Button onClick={() => setIsGrading(true)} size="sm">
              <ClipboardPen />
              Atribuir notas
            </Button>
          </>
        }
        assessment={assessment.data}
        backLink={<ReviewBackLink label="Envios" params={params} to="/classes/$cohortRef/activities/$assessmentSlug/sessions" />}
        owner={
          <>
            <SubmissionStepLink direction="previous" entry={steps.previous} {...stepProps} />
            <AccountAvatar className="size-6 shrink-0" name={name} type="STUDENT" variant="soft" />
            <span className="truncate font-medium">{name}</span>
            {steps.position !== null ? (
              <span className="shrink-0 text-muted-foreground text-xs tabular-nums">
                {steps.position} de {steps.total}
              </span>
            ) : null}
            <SubmissionStepLink direction="next" entry={steps.next} {...stepProps} />
          </>
        }
        grades={grades.data}
        // One student's review does not carry its open items over to the next student.
        key={sessionId}
        questionSlug={questionSlug}
        results={results.data}
        questions={questions.data}
        session={session.data}
        showsEveryTestcase
        workspaces={workspaces.data}
      />
      <GradeSheet
        assessmentId={assessment.data.id}
        onClose={() => setIsGrading(false)}
        studentName={name}
        studentProfileId={isGrading ? session.data.studentProfileId : null}
      />
    </>
  )
}

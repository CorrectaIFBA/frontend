import { useMemo, useState } from 'react'
import type { AssessmentQuestion } from '@/shared/api/assessments'
import type { QuestionGrade } from '@/shared/api/grades'
import type { SourcePosition } from '@/shared/api/submission-results'
import type { CodeReveal } from '@/shared/editor/code-marks'
import type { SubmittedWorkspace } from '@/shared/api/workspaces'
import type { QuestionResult } from '@/widgets/solve/lib/attempt-result'
import { evidenceMarks } from '@/widgets/solve/lib/evidence-marks'
import { EvidenceHover } from '@/widgets/solve/ui/evidence-hover'
import type { QuestionNavigation } from '@/widgets/solve/model/question-navigation'
import { useCodeMarksScope } from '@/widgets/solve/model/use-code-marks-scope'
import { useCriteriaExpansion } from '@/widgets/solve/model/use-criteria-expansion'
import { useStatementFold } from '@/widgets/solve/model/use-statement-fold'
import { useStatementWidth } from '@/widgets/solve/model/use-statement-width'
import { CodeMarksScopeToggle } from '@/widgets/solve/ui/code-marks-scope-toggle'
import { DragHandle } from '@/widgets/solve/ui/drag-handle'
import { FoldedStatement } from '@/widgets/solve/ui/folded-statement'
import { QuestionStatement } from '@/widgets/solve/ui/question-statement'
import { QuestionSteps } from '@/widgets/solve/ui/question-steps'
import { ReviewTestcaseColumn } from '@/widgets/solve/ui/review-testcase-column'
import type { SubmissionDetailsSession } from '@/widgets/solve/ui/submission-details'
import { SubmittedCode } from '@/widgets/solve/ui/submitted-code'

type ReviewQuestionProps = {
  question: AssessmentQuestion
  number: number
  workspace: SubmittedWorkspace | undefined
  showsEveryTestcase: boolean
  /** `undefined` while the results load. */
  entry: QuestionResult | undefined
  navigation: QuestionNavigation
  /** The question's grade; `null` hides the grade, `undefined` says there is none yet. */
  grade: QuestionGrade | null | undefined
  /** The attempt the answer belongs to, shown in the hand-in section. */
  session: SubmissionDetailsSession
}

/** One question of a submitted activity, laid out like the coding page. */
export function ReviewQuestion({
  question,
  number,
  workspace,
  showsEveryTestcase,
  entry,
  navigation,
  grade,
  session,
}: ReviewQuestionProps) {
  const [statementWidth, setStatementWidth] = useStatementWidth()
  // Faculty review many submissions: the statement steps aside unless they read it.
  const statementFold = useStatementFold(showsEveryTestcase, showsEveryTestcase ? 'review' : 'solve')
  const [reveal, setReveal] = useState<CodeReveal | null>(null)
  // Criteria under the pointer, in the list or in the code; both places highlight them.
  const [hoveredCriteria, setHoveredCriteria] = useState<number[]>([])
  const result = entry?.kind === 'evaluated' ? entry.result : null
  const criteria = result?.criteriaEvaluationStatus === 'SKIPPED' ? null : result?.criteria
  const criteriaExpansion = useCriteriaExpansion((criteria ?? []).map((criterion) => criterion.criterionId))
  const [marksScope, setMarksScope] = useCodeMarksScope(criteriaExpansion.hasExpanded)
  // Kept while the results poll again, so the editor does not redraw its marks each time.
  const { marks: everyMark, evidencesByMarkId } = useMemo(() => evidenceMarks(criteria ?? []), [criteria])
  const marks = useMemo(
    () =>
      marksScope === 'all'
        ? everyMark
        : everyMark.filter((mark) => {
            const criterionId = evidencesByMarkId.get(mark.id)?.criterion.criterionId

            return criterionId !== undefined && criteriaExpansion.expandedIds.has(criterionId)
          }),
    [everyMark, evidencesByMarkId, marksScope, criteriaExpansion.expandedIds]
  )


  const highlightedMarkIds = useMemo(
    () =>
      [...evidencesByMarkId]
        .filter(([, entry]) => hoveredCriteria.includes(entry.criterionIndex))
        .map(([markId]) => markId),
    [evidencesByMarkId, hoveredCriteria]
  )

  const hoverMarks = (markIds: string[]) =>
    setHoveredCriteria([...new Set(markIds.flatMap((markId) => evidencesByMarkId.get(markId)?.criterionIndex ?? []))])

  const renderMarkHover = (markIds: string[]) => (
    <EvidenceHover entries={markIds.flatMap((id) => evidencesByMarkId.get(id) ?? [])} />
  )

  const revealCode = (position: SourcePosition) => setReveal({ range: position, key: (reveal?.key ?? 0) + 1 })

  return (
    // Remounted per question: a brief fade marks the switch.
    <div className="flex min-h-0 flex-1 flex-col md:flex-row animate-in fade-in-0 slide-in-from-bottom-1 duration-150 ease-out motion-reduce:animate-none">
      {statementFold.isFolded ? (
        <FoldedStatement
          number={number}
          onOpen={statementFold.unfold}
          renderStatement={(close) => (
            <QuestionStatement
              footer={<QuestionSteps navigation={navigation} />}
              number={number}
              onFold={close}
              question={question}
              width={statementWidth}
            />
          )}
        />
      ) : (
        <>
          <QuestionStatement
            foldCountdown={statementFold.countdown}
            footer={<QuestionSteps navigation={navigation} />}
            handlers={statementFold.statementHandlers}
            isFoldCountdownPaused={statementFold.isCountdownPaused}
            isLocked={statementFold.isLocked}
            number={number}
            onFold={statementFold.fold}
            onToggleLock={statementFold.toggleLock}
            question={question}
            width={statementWidth}
          />
          <DragHandle onResize={setStatementWidth} width={statementWidth} />
        </>
      )}
      {/* No box of its own: only gathers the pointer over the code (tooltips included) and the criteria. */}
      <div className="contents" {...statementFold.workHandlers}>
        <SubmittedCode
          highlightedMarkIds={highlightedMarkIds}
          marks={marks}
          number={number}
          onHoverMarks={hoverMarks}
          renderMarkHover={renderMarkHover}
          reveal={reveal}
          toolbar={everyMark.length ? <CodeMarksScopeToggle onChange={setMarksScope} scope={marksScope} /> : null}
          workspace={workspace}
        />
        <ReviewTestcaseColumn
          assessmentId={question.assessmentId}
          criteriaExpansion={criteriaExpansion}
          entry={entry}
          grade={grade}
          highlightedCriteria={hoveredCriteria}
          onHoverCriterion={(criterionIndex) => setHoveredCriteria(criterionIndex === null ? [] : [criterionIndex])}
          onRevealCode={revealCode}
          question={question}
          session={session}
          showsEveryType={showsEveryTestcase}
        />
      </div>
    </div>
  )
}

import { ListChecks, PanelRightClose, Scale, Send } from 'lucide-react'
import { type CSSProperties, useState } from 'react'
import { CompilationErrorPanel } from '@/entities/evaluation'
import { SessionStatus } from '@/entities/session'
import type { AssessmentQuestion } from '@/shared/api/assessments'
import type { QuestionGrade } from '@/shared/api/grades'
import type { SourcePosition } from '@/shared/api/submission-results'
import { cn } from '@/shared/lib/cn'
import { type ReviewSection, rememberReviewSection, reviewSection } from '@/shared/lib/solve-preferences'
import { Button } from '@/shared/ui/button'
import type { QuestionResult } from '@/widgets/solve/lib/attempt-result'
import { scoreCriteria, totalCriteriaPoints } from '@/widgets/solve/lib/criterion-score'
import { evaluationProgress, isPartActive } from '@/widgets/solve/lib/evaluation-progress'
import type { CriteriaExpansion } from '@/widgets/solve/model/use-criteria-expansion'
import { useReviewTestcases } from '@/widgets/solve/model/use-review-testcases'
import { ColumnResizeHandle } from '@/widgets/solve/ui/column-resize-handle'
import { CriteriaExpansionActions } from '@/widgets/solve/ui/criteria-expansion-actions'
import { CriteriaList } from '@/widgets/solve/ui/criteria-list'
import { CriteriaPoints } from '@/widgets/solve/ui/criteria-points'
import { EvaluationProgress } from '@/widgets/solve/ui/evaluation-progress'
import { FoldedCriteriaButton } from '@/widgets/solve/ui/folded-criteria-button'
import { FoldedSubmissionButton } from '@/widgets/solve/ui/folded-submission-button'
import { FoldedTestcaseColumn } from '@/widgets/solve/ui/folded-testcase-column'
import { QuestionGradeSummary } from '@/widgets/solve/ui/question-grade-summary'
import { PartProgressMark } from '@/widgets/solve/ui/part-progress-mark'
import { QuestionResultSummary } from '@/widgets/solve/ui/question-result-summary'
import { ReviewSectionHeader } from '@/widgets/solve/ui/review-section-header'
import { ReviewTestcaseList } from '@/widgets/solve/ui/review-testcase-list'
import { SubmissionDetails, type SubmissionDetailsSession } from '@/widgets/solve/ui/submission-details'
import { ToggleAllCasesButton } from '@/widgets/solve/ui/toggle-all-cases-button'

type ReviewTestcaseColumnProps = {
  assessmentId: string
  question: AssessmentQuestion
  /** Faculty: every type, with inputs and expected outputs. */
  showsEveryType: boolean
  /** The question's final evaluation; `undefined` while it loads. */
  entry: QuestionResult | undefined
  /** The question's grade; `null` hides the grade, `undefined` says there is none yet. */
  grade: QuestionGrade | null | undefined
  /** Takes the code to a place an evidence of a criterion points to. */
  onRevealCode: (position: SourcePosition) => void
  /** Places of the criteria hovered here or in the code. */
  highlightedCriteria: number[]
  onHoverCriterion: (criterionIndex: number | null) => void
  /** The attempt the answer belongs to, for the hand-in section. */
  session: SubmissionDetailsSession
  /** Which criteria are open; kept by the question, since the code's marks follow it. */
  criteriaExpansion: CriteriaExpansion
}

/** An opened section slides in from where its folded bar sat. */
const SECTION_CLASS =
  'flex min-h-0 flex-1 flex-col animate-in fade-in-0 duration-250 ease-out motion-reduce:animate-none'

/*
  The test cases column of the coding page, with the final evaluation in
  place of runs. Faculty get the compiler's output and each case's verdict;
  students only the percentage at the foot. When the question has criteria,
  faculty also get the LLM's rating of each one, in a second section: one
  section is open at a time, and opening one folds the other.
*/
export function ReviewTestcaseColumn({
  assessmentId,
  question,
  showsEveryType,
  entry,
  grade,
  onRevealCode,
  highlightedCriteria,
  onHoverCriterion,
  session,
  criteriaExpansion,
}: ReviewTestcaseColumnProps) {
  const column = useReviewTestcases(assessmentId, question, showsEveryType)
  const result = entry?.kind === 'evaluated' ? entry.result : null
  const compileFailed = result?.compilationSucceeded === false
  const maximumGrade = Number(question.maximumGrade)
  const criteria = result?.criteriaEvaluationStatus !== 'SKIPPED' ? (result?.criteria ?? []) : []
  const scores = scoreCriteria(criteria, maximumGrade)
  const criteriaPoints = totalCriteriaPoints(scores)
  // The section opened last, kept across questions, submissions and reloads.
  const [section, setSectionState] = useState<ReviewSection>(reviewSection)
  const openSection = section === 'criteria' && !scores.length ? 'testcases' : section
  // Faculty only: students get neither the cases' verdicts nor the criteria.
  const progress = result && showsEveryType ? evaluationProgress(result) : null
  const testcasesProgress = progress?.testcases ?? null
  const ratingProgress = progress && scores.length ? progress.criteria : null
  const criteriaMeta =
    ratingProgress && (isPartActive(ratingProgress) || ratingProgress.state === 'failed') ? (
      <PartProgressMark className="ml-auto" progress={ratingProgress} />
    ) : (
      <CriteriaPoints maximumGrade={maximumGrade} points={criteriaPoints} />
    )

  const setSection = (target: ReviewSection) => {
    setSectionState(target)
    rememberReviewSection(target)
  }

  // From the folded column, each section opens the column on itself.
  const openOn = (target: ReviewSection) => {
    setSection(target)
    column.toggleOpen()
  }

  const foldButton = (
    <Button aria-label="Ocultar coluna" onClick={column.toggleOpen} size="icon-xs" title="Ocultar coluna" variant="ghost-muted">
      <PanelRightClose />
    </Button>
  )

  return (
    <>
      {column.isOpen ? (
        <ColumnResizeHandle
          onResize={column.setWidth}
          onResizeEnd={column.endResize}
          onResizeStart={column.startResize}
          width={column.width}
        />
      ) : null}
      <aside
        aria-label="Casos de teste"
        className={cn(
          '@container flex shrink-0 flex-col overflow-hidden border-border border-t bg-card ease-out motion-reduce:transition-none md:border-t-0 md:border-l',
          !column.isResizing && 'transition-[width] duration-300',
          column.isOpen ? 'max-h-[55svh] md:max-h-none md:w-(--testcases-width)' : 'md:w-10'
        )}
        style={{ '--testcases-width': `${column.width}px` } as CSSProperties}
      >
        {column.isOpen ? (
          <>
            <ReviewSectionHeader
              actions={
                openSection === 'testcases' ? (
                  <>
                    <ToggleAllCasesButton openCases={column.openCases} />
                    {foldButton}
                  </>
                ) : null
              }
              icon={ListChecks}
              isOpen={openSection === 'testcases'}
              label="Casos de teste"
              meta={
                <>
                  <span className="text-muted-foreground">{column.cases?.length}</span>
                  {testcasesProgress ? <PartProgressMark progress={testcasesProgress} /> : null}
                </>
              }
              onOpen={() => setSection('testcases')}
            />
            {openSection === 'testcases' ? (
              <div className={cn(SECTION_CLASS, scores.length && 'slide-in-from-top-2')}>
                {/* Only faculty get the compilation outcome, so students never see this panel. */}
                {result ? <CompilationErrorPanel execution={{ ...result, id: result.evaluationId }} showDetails /> : null}
                <ReviewTestcaseList column={column} results={result?.testCases ?? null} showType={showsEveryType} />
              </div>
            ) : null}
            {scores.length ? (
              <ReviewSectionHeader
                actions={
                  openSection === 'criteria' ? (
                    <>
                      <CriteriaExpansionActions expansion={criteriaExpansion} />
                      {foldButton}
                    </>
                  ) : null
                }
                icon={Scale}
                isOpen={openSection === 'criteria'}
                label="Critérios"
                meta={
                  <>
                    <span className="text-muted-foreground">{scores.length}</span>
                    {criteriaMeta}
                  </>
                }
                onOpen={() => setSection('criteria')}
              />
            ) : null}
            {scores.length && openSection === 'criteria' ? (
              <div className={cn(SECTION_CLASS, 'slide-in-from-bottom-2')}>
                <CriteriaList
                  errorMessage={result?.criteriaErrorMessage ?? null}
                  highlightedCriteria={highlightedCriteria}
                  expansion={criteriaExpansion}
                  onHover={onHoverCriterion}
                  onReveal={onRevealCode}
                  scores={scores}
                  status={result?.criteriaEvaluationStatus ?? null}
                />
              </div>
            ) : null}
            <ReviewSectionHeader
              actions={openSection === 'submission' ? foldButton : null}
              icon={Send}
              isOpen={openSection === 'submission'}
              label="Envio"
              meta={openSection === 'submission' ? null : <SessionStatus isLate={session.late} state={session.state} />}
              onOpen={() => setSection('submission')}
            />
            {openSection === 'submission' ? (
              <div className={cn(SECTION_CLASS, 'slide-in-from-bottom-2')}>
                <SubmissionDetails session={session} />
              </div>
            ) : null}
            {/* While the evaluation runs, its progress stands in for the final result; a failed part shows both. */}
            {progress?.isShown ? <EvaluationProgress progress={progress} /> : null}
            {progress?.isRunning ? null : <QuestionResultSummary entry={entry} />}
            {grade !== null ? <QuestionGradeSummary grade={grade} maximumGrade={maximumGrade} /> : null}
          </>
        ) : (
          <div className="flex md:h-full md:flex-col">
            <FoldedTestcaseColumn
              className="flex-1 md:h-auto md:flex-none"
              compileFailed={compileFailed}
              execution={null}
              onOpen={() => openOn('testcases')}
            />
            {scores.length ? (
              <FoldedCriteriaButton onOpen={() => openOn('criteria')} points={criteriaPoints} progress={ratingProgress} />
            ) : null}
            <FoldedSubmissionButton onOpen={() => openOn('submission')} />
          </div>
        )}
      </aside>
    </>
  )
}

import type { AssessmentQuestion } from '@/shared/api/assessments'
import type { QuestionGrade } from '@/shared/api/grades'
import type { SubmittedWorkspace } from '@/shared/api/workspaces'
import type { QuestionResult } from '@/widgets/solve/lib/attempt-result'
import type { QuestionNavigation } from '@/widgets/solve/model/question-navigation'
import { useStatementFold } from '@/widgets/solve/model/use-statement-fold'
import { useStatementWidth } from '@/widgets/solve/model/use-statement-width'
import { DragHandle } from '@/widgets/solve/ui/drag-handle'
import { FoldedStatement } from '@/widgets/solve/ui/folded-statement'
import { QuestionStatement } from '@/widgets/solve/ui/question-statement'
import { QuestionSteps } from '@/widgets/solve/ui/question-steps'
import { ReviewTestcaseColumn } from '@/widgets/solve/ui/review-testcase-column'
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
}

/** One question of a submitted activity, laid out like the coding page. */
export function ReviewQuestion({ question, number, workspace, showsEveryTestcase, entry, navigation, grade }: ReviewQuestionProps) {
  const [statementWidth, setStatementWidth] = useStatementWidth()
  // Faculty review many submissions: the statement steps aside unless they read it.
  const statementFold = useStatementFold(showsEveryTestcase, showsEveryTestcase ? 'review' : 'solve')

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
        <SubmittedCode number={number} workspace={workspace} />
        <ReviewTestcaseColumn
          assessmentId={question.assessmentId}
          entry={entry}
          grade={grade}
          question={question}
          showsEveryType={showsEveryTestcase}
        />
      </div>
    </div>
  )
}

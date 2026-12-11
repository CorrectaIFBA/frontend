import { LoaderCircle } from 'lucide-react'
import type { EvaluationPartStatus, SourcePosition } from '@/shared/api/submission-results'
import type { CriterionScore } from '@/widgets/solve/lib/criterion-score'
import type { CriteriaExpansion } from '@/widgets/solve/model/use-criteria-expansion'
import { CriterionResultItem } from '@/widgets/solve/ui/criterion-result-item'

type CriteriaListProps = {
  scores: CriterionScore[]
  status: EvaluationPartStatus | null
  errorMessage: string | null
  onReveal: (position: SourcePosition) => void
  /** Places of the criteria hovered here or in the code. */
  highlightedCriteria: number[]
  onHover: (criterionIndex: number | null) => void
  expansion: CriteriaExpansion
}

/* The criteria come in one after another, so the eye can follow the list as it opens. */
const STAGGER_MS = 45
const MAX_STAGGER_MS = 360

const STATUS_NOTES: Partial<Record<EvaluationPartStatus, string>> = {
  QUEUED: 'Os critérios estão na fila para a LLM.',
  RUNNING: 'A LLM está avaliando os critérios…',
  FAILED: 'A LLM não conseguiu avaliar os critérios.',
  CANCELLED: 'A avaliação dos critérios foi cancelada.',
}

export function CriteriaList({ scores, status, errorMessage, onReveal, highlightedCriteria, onHover, expansion }: CriteriaListProps) {
  const note = status ? STATUS_NOTES[status] : undefined
  const isRunning = status === 'QUEUED' || status === 'RUNNING'

  return (
    <div className="min-h-0 flex-1 overflow-y-auto animate-in fade-in-0 duration-200 motion-reduce:animate-none">
      {note ? (
        <div aria-live="polite" className="flex flex-col gap-1 border-border/70 border-b px-3 py-2.5 text-[12px]">
          <p className={status === 'FAILED' ? 'text-destructive' : 'flex items-center gap-2 text-muted-foreground'}>
            {isRunning ? <LoaderCircle className="size-3.5 shrink-0 animate-spin motion-reduce:animate-none" /> : null}
            {note}
          </p>
          {status === 'FAILED' && errorMessage ? <p className="text-muted-foreground">{errorMessage}</p> : null}
        </div>
      ) : null}
      <ol className="flex flex-col gap-2 p-2">
        {scores.map((score, index) => (
          <CriterionResultItem
            enterDelayMs={Math.min(index * STAGGER_MS, MAX_STAGGER_MS)}
            isExpanded={expansion.expandedIds.has(score.result.criterionId)}
            isHighlighted={highlightedCriteria.includes(score.index)}
            key={score.result.criterionId}
            onHoverChange={(isHovered) => onHover(isHovered ? score.index : null)}
            onReveal={onReveal}
            onToggle={() => expansion.toggle(score.result.criterionId)}
            score={score}
          />
        ))}
      </ol>
    </div>
  )
}

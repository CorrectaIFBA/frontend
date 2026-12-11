import { Scale } from 'lucide-react'
import { gradeFormat } from '@/entities/grade'
import { isPartActive, type PartProgress } from '@/widgets/solve/lib/evaluation-progress'
import { PartProgressMark } from '@/widgets/solve/ui/part-progress-mark'

type FoldedCriteriaButtonProps = {
  /** Points of the rated criteria; `null` while none is rated. */
  points: number | null
  /** While the LLM rates, a spinner and the count take the points' place. */
  progress: PartProgress | null
  onOpen: () => void
}

/** The criteria in the folded review column: opens the column on them. */
export function FoldedCriteriaButton({ points, progress, onOpen }: FoldedCriteriaButtonProps) {
  return (
    <button
      aria-label="Mostrar critérios"
      className="flex h-9 w-full flex-1 items-center gap-2 border-border border-l px-3 md:flex-none text-left text-muted-foreground text-xs transition-colors hover:bg-accent/50 hover:text-foreground md:h-auto md:flex-col md:border-t md:border-l-0 md:px-0 md:py-3"
      onClick={onOpen}
      title="Mostrar critérios"
      type="button"
    >
      <Scale className="size-4 shrink-0" />
      <span className="font-medium md:[writing-mode:vertical-rl]">Critérios</span>
      {progress && (isPartActive(progress) || progress.state === 'failed') ? (
        <PartProgressMark className="ml-auto md:mt-2 md:ml-0" progress={progress} vertical />
      ) : points !== null ? (
        <span className="ml-auto font-semibold text-foreground tabular-nums md:mt-2 md:ml-0 md:[writing-mode:vertical-rl]">
          {gradeFormat.format(points)}
        </span>
      ) : null}
    </button>
  )
}

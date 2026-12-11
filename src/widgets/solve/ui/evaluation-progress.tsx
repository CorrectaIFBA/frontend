import type { EvaluationProgressState } from '@/widgets/solve/lib/evaluation-progress'
import { EvaluationProgressRow } from '@/widgets/solve/ui/evaluation-progress-row'

type EvaluationProgressProps = {
  progress: EvaluationProgressState
}

/*
  For faculty, while the final evaluation runs: the test cases and the
  criteria, each with its own progress, since one may end long before the
  other. It takes the final result's place until both parts end well; a
  failed part keeps it.
*/
export function EvaluationProgress({ progress }: EvaluationProgressProps) {
  return (
    <div
      aria-live="polite"
      className="flex shrink-0 flex-col gap-2 border-border border-t bg-muted/30 px-3 py-2.5 text-[12px] animate-in fade-in-0 slide-in-from-bottom-1 duration-200 motion-reduce:animate-none"
    >
      <span className="font-medium text-muted-foreground">
        {progress.isRunning ? 'Avaliação em andamento' : 'Avaliação incompleta'}
      </span>
      <ul className="flex flex-col gap-2.5">
        <EvaluationProgressRow doneWord="executados" label="Casos de teste" progress={progress.testcases} />
        <EvaluationProgressRow doneWord="avaliados" label="Critérios" progress={progress.criteria} />
      </ul>
    </div>
  )
}

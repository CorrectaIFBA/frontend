import { LoaderCircle, XCircle } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import type { PartProgress } from '@/widgets/solve/lib/evaluation-progress'

type PartProgressMarkProps = {
  progress: PartProgress
  /** Stacks the spinner and the count, for the folded column. */
  vertical?: boolean
  className?: string
}

/* Beside a section's name while its part runs: a spinner and how many items have an answer. Nothing once it ends well. */
export function PartProgressMark({ progress, vertical = false, className }: PartProgressMarkProps) {
  if (progress.state === 'failed') {
    return <XCircle aria-label="Falhou" className={cn('size-3.5 shrink-0 text-destructive', className)} />
  }
  if (progress.state !== 'queued' && progress.state !== 'running') return null

  return (
    <span
      aria-label={progress.state === 'queued' ? 'Na fila' : `${progress.done} de ${progress.total}`}
      className={cn(
        'inline-flex shrink-0 items-center gap-1 text-primary text-[11px] tabular-nums',
        vertical && 'flex-col',
        className
      )}
    >
      <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" />
      {progress.state === 'running' && progress.total ? (
        <span className={cn(vertical && '[writing-mode:vertical-rl]')}>
          {progress.done}/{progress.total}
        </span>
      ) : null}
    </span>
  )
}

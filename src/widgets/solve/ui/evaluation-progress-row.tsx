import { CircleCheck, LoaderCircle, type LucideIcon, XCircle } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import type { PartProgress } from '@/widgets/solve/lib/evaluation-progress'

type EvaluationProgressRowProps = {
  label: string
  progress: PartProgress
  /** “executados”, “avaliados”. */
  doneWord: string
}

const STATE_ICON: Record<'queued' | 'running' | 'done' | 'failed', { icon: LucideIcon; tone: string }> = {
  queued: { icon: LoaderCircle, tone: 'text-muted-foreground animate-spin motion-reduce:animate-none' },
  running: { icon: LoaderCircle, tone: 'text-primary animate-spin motion-reduce:animate-none' },
  done: { icon: CircleCheck, tone: 'text-success' },
  failed: { icon: XCircle, tone: 'text-destructive' },
}

export function EvaluationProgressRow({ label, progress, doneWord }: EvaluationProgressRowProps) {
  if (progress.state === 'skipped') return null

  const { icon: Icon, tone } = STATE_ICON[progress.state]
  const share = progress.total ? progress.done / progress.total : 0
  const text =
    progress.state === 'queued'
      ? 'Na fila'
      : progress.state === 'failed'
        ? 'Falhou'
        : progress.state === 'done'
          ? 'Concluído'
          : `${progress.done} de ${progress.total} ${doneWord}`

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1">
      <Icon className={cn('size-3.5', tone)} />
      <span className="font-medium">{label}</span>
      <span className={cn('tabular-nums', progress.state === 'failed' ? 'text-destructive' : 'text-muted-foreground')}>{text}</span>
      <span aria-hidden className="col-start-2 col-end-4 block h-1 overflow-hidden rounded-full bg-muted">
        <span
          className={cn(
            'block h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none',
            progress.state === 'failed' ? 'bg-destructive' : progress.state === 'done' ? 'bg-success' : 'bg-primary',
            progress.state === 'queued' && 'w-1/4 animate-pulse'
          )}
          style={progress.state === 'queued' ? undefined : { width: `${progress.state === 'done' ? 100 : share * 100}%` }}
        />
      </span>
    </li>
  )
}

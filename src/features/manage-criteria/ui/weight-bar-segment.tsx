import { criterionTint } from '@/features/manage-criteria/lib/criterion-hue'
import { formatShare, formatWeight } from '@/features/manage-criteria/lib/format-weight'
import type { WeightShare } from '@/features/manage-criteria/lib/weight-shares'
import { cn } from '@/shared/lib/cn'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'

export type WeightBarSegmentProps = {
  entry: WeightShare
  maximumGrade: number
  dimmed: boolean
  onHover: (criterionId: string | null) => void
}

export function WeightBarSegment({ entry, maximumGrade, dimmed, onHover }: WeightBarSegmentProps) {
  const { criterion, index, weight, share } = entry
  const points = formatWeight(share * maximumGrade)

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          aria-label={`${criterion.title}. Peso ${formatWeight(weight)}, ${formatShare(share)} da nota.`}
          className={cn(
            'h-full min-w-1 cursor-default bg-(--criterion-fill) outline-none transition-[width,opacity] duration-200 ease-out first:rounded-l-full last:rounded-r-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card motion-reduce:transition-none',
            dimmed && 'opacity-30'
          )}
          onBlur={() => onHover(null)}
          onFocus={() => onHover(criterion.id)}
          onPointerEnter={() => onHover(criterion.id)}
          onPointerLeave={() => onHover(null)}
          style={{ ...criterionTint(index).style, width: `${share * 100}%` }}
          data-criterion-hue=""
          type="button"
        />
      </TooltipTrigger>
      <TooltipContent className="max-w-xs px-3 py-2" side="top" sideOffset={8}>
        <div className="flex flex-col gap-1.5" {...criterionTint(index)}>
          <p className="text-pretty font-medium leading-snug">{criterion.title}</p>
          <p className="flex items-center gap-1.5 text-muted-foreground tabular-nums">
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-(--criterion-fill)" />
            Peso {formatWeight(weight)}, {formatShare(share)} da nota ({points} de {formatWeight(maximumGrade)} pontos)
          </p>
        </div>
      </TooltipContent>
    </Tooltip>
  )
}

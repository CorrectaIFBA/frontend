import { formatWeight } from '@/features/manage-criteria/lib/format-weight'
import type { WeightShare } from '@/features/manage-criteria/lib/weight-shares'
import { WeightBarSegment } from '@/features/manage-criteria/ui/weight-bar-segment'

export type WeightBarProps = {
  shares: WeightShare[]
  maximumGrade: number
  hoveredId: string | null
  onHover: (criterionId: string | null) => void
}

/** How the question's grade splits between its criteria, heaviest first. */
export function WeightBar({ shares, maximumGrade, hoveredId, onHover }: WeightBarProps) {
  const total = shares.reduce((sum, entry) => sum + entry.weight, 0)

  return (
    <div className="flex flex-col gap-2 border-border border-b px-4 pt-3.5 pb-3">
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className="font-medium">Divisão da nota</span>
        <span className="text-muted-foreground tabular-nums">Soma dos pesos: {formatWeight(total)}</span>
      </div>
      <div className="flex h-3 gap-0.5" role="group" aria-label="Divisão da nota entre os critérios">
        {shares.map((entry) => (
          <WeightBarSegment
            dimmed={hoveredId !== null && hoveredId !== entry.criterion.id}
            entry={entry}
            key={entry.criterion.id}
            maximumGrade={maximumGrade}
            onHover={onHover}
          />
        ))}
      </div>
      <div aria-hidden className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
        <span>0</span>
        <span>{formatWeight(maximumGrade)} pontos</span>
      </div>
    </div>
  )
}

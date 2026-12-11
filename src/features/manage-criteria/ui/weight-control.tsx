import type { CSSProperties } from 'react'
import { WEIGHT_SLIDER } from '@/features/manage-criteria/config/weight-range'
import { formatWeight } from '@/features/manage-criteria/lib/format-weight'
import { cn } from '@/shared/lib/cn'
import { Input } from '@/shared/ui/input'

export type WeightControlProps = {
  /** What the field shows: the typed text, kept as typed until it is valid. */
  text: string
  /** The weight the slider sits on. */
  weight: number
  invalid?: boolean
  label: string
  onChange: (text: string) => void
  className?: string
}

/** A slider for the usual weights, and a field beside it for any other. */
export function WeightControl({ text, weight, invalid, label, onChange, className }: WeightControlProps) {
  const max = Math.max(WEIGHT_SLIDER.max, Math.ceil(weight))
  const fill = ((Math.min(weight, max) - WEIGHT_SLIDER.min) / (max - WEIGHT_SLIDER.min)) * 100

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <input
        aria-label={label}
        aria-valuetext={`Peso ${formatWeight(weight)}`}
        className="weight-slider min-w-0 flex-1"
        max={max}
        min={WEIGHT_SLIDER.min}
        onChange={(event) => onChange(formatWeight(Number(event.target.value)))}
        step={WEIGHT_SLIDER.step}
        style={{ '--weight-fill': `${Math.max(fill, 0)}%` } as CSSProperties}
        type="range"
        value={weight}
      />
      <Input
        aria-invalid={invalid}
        aria-label={`${label}, valor exato`}
        className="w-16 text-right tabular-nums"
        inputMode="decimal"
        onChange={(event) => onChange(event.target.value)}
        size="sm"
        value={text}
      />
    </div>
  )
}

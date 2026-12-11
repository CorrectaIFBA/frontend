import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { percentFormat } from '@/entities/evaluation'
import { gradeFormat } from '@/entities/grade'
import { criterionTint } from '@/features/manage-criteria'
import type { SourcePosition } from '@/shared/api/submission-results'
import { cn } from '@/shared/lib/cn'
import type { CriterionScore } from '@/widgets/solve/lib/criterion-score'
import { sortEvidences } from '@/widgets/solve/lib/evidence-order'
import { pointsFormat } from '@/widgets/solve/lib/points-format'
import { strongestEvidenceIndex } from '@/widgets/solve/lib/strongest-evidence'
import { CriterionEvidenceRow } from '@/widgets/solve/ui/criterion-evidence-row'
import { CriterionRatingBar } from '@/widgets/solve/ui/criterion-rating-bar'

type CriterionResultItemProps = {
  score: CriterionScore
  onReveal: (position: SourcePosition) => void
  /** When the item comes in as the list opens. */
  enterDelayMs: number
  /** Hovered here or in the code. */
  isHighlighted: boolean
  onHoverChange: (isHovered: boolean) => void
  isExpanded: boolean
  onToggle: () => void
}

/*
  One criterion as the LLM rated it. Folded: its title, the points it got of
  the points it is worth, and the rating as a bar in the criterion's colour.
  Opened by a click, which also takes the code to its strongest impact: the
  title, the percentage, the criterion's description and every impact behind the
  rating, each of which folds on its own.
*/
export function CriterionResultItem({
  score,
  onReveal,
  enterDelayMs,
  isHighlighted,
  onHoverChange,
  isExpanded,
  onToggle,
}: CriterionResultItemProps) {
  const { result, index, rating, points, maximumPoints } = score
  const evidences = useMemo(() => sortEvidences(result.evidences), [result.evidences])
  const [openIndexes, setOpenIndexes] = useState<ReadonlySet<number>>(new Set())
  // A rating that arrives while the list is open flashes the card once, so new results are seen as they come.
  const wasPending = useRef(rating === null)
  const isFreshlyRated = wasPending.current && rating !== null

  const evidenceCount = evidences.length

  // Opening the criterion, by its click or by “expand all”, opens every impact. Results polled again leave them be.
  useEffect(() => {
    if (isExpanded) setOpenIndexes(new Set(Array.from({ length: evidenceCount }, (_, evidenceIndex) => evidenceIndex)))
  }, [isExpanded, evidenceCount])

  const select = () => {
    const strongest = strongestEvidenceIndex(evidences)
    const position = strongest === null ? undefined : evidences[strongest].positions[0]

    onToggle()
    if (!isExpanded && position) onReveal(position)
  }

  const toggleEvidence = (evidenceIndex: number) =>
    setOpenIndexes((current) => {
      const next = new Set(current)

      if (!next.delete(evidenceIndex)) next.add(evidenceIndex)

      return next
    })

  return (
    <li
      {...criterionTint(index)}
      className={cn(
        'relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 rounded-lg border border-border bg-background/60 px-3 py-3 shadow-xs transition-[background-color,border-color,box-shadow] duration-200 animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both motion-reduce:animate-none dark:bg-background/30',
        rating === null && 'border-dashed',
        (isExpanded || isHighlighted) &&
          'border-(--criterion-fill)/60 bg-(--criterion-fill)/6 shadow-sm dark:bg-(--criterion-fill)/8',
        isHighlighted && 'ring-1 ring-(--criterion-fill)/60'
      )}
      onPointerEnter={() => onHoverChange(true)}
      onPointerLeave={() => onHoverChange(false)}
      style={{ ...criterionTint(index).style, animationDelay: `${enterDelayMs}ms` }}
    >
      {isFreshlyRated ? (
        <motion.span
          animate={{ opacity: 0 }}
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-lg bg-(--criterion-fill)/25 ring-2 ring-(--criterion-fill)"
          initial={{ opacity: 1 }}
          onAnimationComplete={() => {
            wasPending.current = false
          }}
          transition={{ duration: 1.6, ease: 'easeOut' }}
        />
      ) : null}
      <span aria-hidden className="w-1 self-stretch rounded-full bg-(--criterion-fill)" />
      <div className="flex min-w-0 flex-col gap-2">
        <button
          aria-expanded={isExpanded}
          className="-m-1.5 flex flex-col gap-2 rounded-md p-1.5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-ring"
          onClick={select}
          title={isExpanded ? 'Recolher critério' : 'Abrir critério e mostrar o impacto mais forte no código'}
          type="button"
        >
          {isExpanded ? (
            <span className="flex items-start gap-3">
              <span className="min-w-0 flex-1 text-pretty font-medium text-[13px] leading-snug">
                {result.title}
              </span>
              <span className="shrink-0 text-right text-muted-foreground text-xs tabular-nums leading-snug">
                {points !== null ? (
                  <span className="font-semibold text-[14px] text-foreground">{gradeFormat.format(points)}</span>
                ) : (
                  '–'
                )}{' '}
                de {gradeFormat.format(maximumPoints)}
              </span>
            </span>
          ) : (
            <span className="flex items-end gap-3">
              <span className="line-clamp-2 min-w-0 flex-1 text-pretty font-medium text-[13px] leading-snug">
                {result.title}
              </span>
              <span className="shrink-0 text-muted-foreground text-xs tabular-nums leading-snug">
                <span className="font-semibold text-foreground">{points !== null ? pointsFormat.format(points) : '–'}</span>/
                {pointsFormat.format(maximumPoints)}
              </span>
            </span>
          )}
          {/* One bar for both states, so folding or opening never fills it again. */}
          <span className="flex items-center gap-2">
            <span className="min-w-0 flex-1">
              <CriterionRatingBar delayMs={enterDelayMs + 120} rating={rating} />
            </span>
            {isExpanded ? (
              <span className="w-9 shrink-0 text-right font-medium text-(--criterion-ink) text-[11px] tabular-nums">
                {rating !== null ? `${percentFormat.format(rating * 100)}%` : ''}
              </span>
            ) : null}
          </span>
          {isExpanded ? (
            <span className="whitespace-pre-wrap text-pretty text-[12px] text-muted-foreground leading-relaxed">
              {result.description}
            </span>
          ) : null}
          {isExpanded && rating === null ? (
            <span className="text-[12px] text-muted-foreground">Aguardando a avaliação da LLM.</span>
          ) : null}
        </button>
        {isExpanded && evidences.length ? (
          <ul aria-label="Impactos na nota" className="-mx-2 flex flex-col gap-0.5">
            {evidences.map((evidence, evidenceIndex) => (
              <CriterionEvidenceRow
                evidence={evidence}
                isOpen={openIndexes.has(evidenceIndex)}
                // Evidences have no id; their order is fixed by type and impact.
                key={evidenceIndex}
                onReveal={onReveal}
                onToggle={() => toggleEvidence(evidenceIndex)}
              />
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  )
}

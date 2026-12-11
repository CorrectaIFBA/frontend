import { percentFormat } from '@/entities/evaluation'
import { criterionTint } from '@/features/manage-criteria'
import type { CriterionEvidence, CriterionResult } from '@/shared/api/submission-results'
import { cn } from '@/shared/lib/cn'
import { EVIDENCE_TYPES } from '@/widgets/solve/config/evidence-types'
import { formatImpact } from '@/widgets/solve/lib/impact-format'

type EvidenceHoverGroupProps = {
  criterion: CriterionResult
  criterionIndex: number
  evidences: CriterionEvidence[]
}

export function EvidenceHoverGroup({ criterion, criterionIndex, evidences }: EvidenceHoverGroupProps) {
  const rating = criterion.rating === null ? null : Number(criterion.rating)

  return (
    <section
      {...criterionTint(criterionIndex)}
      className="flex shrink-0 flex-col overflow-hidden rounded-md border border-border bg-popover shadow-xs"
    >
      <header className="flex flex-col gap-1.5 border-(--criterion-fill) border-b border-b-border border-l-4 bg-(--criterion-fill)/12 px-3 py-2.5">
        <div className="flex items-start gap-3">
          <p className="line-clamp-3 min-w-0 flex-1 text-pretty font-semibold text-[13px] leading-snug">{criterion.title}</p>
          {rating !== null ? (
            <span className="shrink-0 font-semibold text-(--criterion-ink) text-[13px] tabular-nums">
              {percentFormat.format(rating * 100)}%
            </span>
          ) : null}
        </div>
        <p className="line-clamp-3 text-pretty text-[12.5px] text-foreground/80 leading-relaxed">{criterion.description}</p>
      </header>
      <ul className="flex flex-col gap-3 border-(--criterion-fill)/40 border-l-4 px-3 py-3">
        {evidences.map((evidence) => {
          const type = EVIDENCE_TYPES[evidence.type]
          const TypeIcon = type.icon

          return (
            <li className="flex items-start gap-2" key={`${evidence.type}:${evidence.comment}`}>
              <TypeIcon aria-label={type.label} className={cn('mt-0.5 size-4 shrink-0', type.tone)} />
              <p className="min-w-0 flex-1 text-pretty text-[13px] leading-relaxed">{evidence.comment}</p>
              <span className={cn('shrink-0 font-semibold text-[12px] tabular-nums leading-relaxed', type.tone)}>
                {formatImpact(evidence.impact)}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

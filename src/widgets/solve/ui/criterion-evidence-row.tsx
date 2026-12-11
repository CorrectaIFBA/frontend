import { Crosshair } from 'lucide-react'
import type { CriterionEvidence, SourcePosition } from '@/shared/api/submission-results'
import { cn } from '@/shared/lib/cn'
import { EVIDENCE_TYPES } from '@/widgets/solve/config/evidence-types'
import { formatSourcePosition } from '@/widgets/solve/lib/format-source-position'
import { formatImpact } from '@/widgets/solve/lib/impact-format'

type CriterionEvidenceRowProps = {
  evidence: CriterionEvidence
  isOpen: boolean
  onToggle: () => void
  onReveal: (position: SourcePosition) => void
}

/** One impact on a criterion's rating: its type's icon, the comment, the impact on the right; folded to one line, opened to the whole comment and the places in the code. */
export function CriterionEvidenceRow({ evidence, isOpen, onToggle, onReveal }: CriterionEvidenceRowProps) {
  const type = EVIDENCE_TYPES[evidence.type]
  const TypeIcon = type.icon
  const impact = formatImpact(evidence.impact)

  return (
    <li className={cn('rounded-md transition-colors', isOpen ? 'bg-muted/50' : 'hover:bg-muted/40')}>
      <button
        aria-expanded={isOpen}
        className="flex w-full items-start gap-2 px-2 py-1.5 text-left text-xs"
        onClick={onToggle}
        title={type.label}
        type="button"
      >
        <TypeIcon aria-label={type.label} className={cn('mt-0.5 size-3.5 shrink-0', type.tone)} />
        <span
          className={cn(
            'min-w-0 flex-1 leading-relaxed',
            isOpen ? 'whitespace-pre-wrap text-pretty text-foreground' : 'truncate text-muted-foreground'
          )}
        >
          {evidence.comment}
        </span>
        {impact ? <span className={cn('shrink-0 font-medium tabular-nums leading-relaxed', type.tone)}>{impact}</span> : null}
      </button>
      {/* Always rendered, so opening and closing slide; `inert` keeps the folded links out of reach. */}
      <div
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none',
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        )}
        inert={!isOpen}
      >
        <div className="flex min-h-0 flex-col gap-2 overflow-hidden px-2 pl-7.5 [&>:last-child]:mb-2">
          {evidence.positions.length ? (
            <ul className="flex flex-wrap gap-1">
              {evidence.positions.map((position) => (
                <li key={`${position.startLine}:${position.startColumn}-${position.endLine}:${position.endColumn}`}>
                  <button
                    className="inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 font-medium text-(--criterion-ink) text-[11px] tabular-nums underline-offset-2 transition-colors hover:bg-(--criterion-fill)/12 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                    onClick={() => onReveal(position)}
                    title="Mostrar no código"
                    type="button"
                  >
                    <Crosshair className="size-3" />
                    {formatSourcePosition(position)}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </li>
  )
}

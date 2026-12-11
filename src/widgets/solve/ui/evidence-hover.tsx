import type { MarkedEvidence } from '@/widgets/solve/lib/evidence-marks'
import { sortEvidences } from '@/widgets/solve/lib/evidence-order'
import { EvidenceHoverGroup } from '@/widgets/solve/ui/evidence-hover-group'

type EvidenceHoverProps = {
  entries: MarkedEvidence[]
}

/* What the code under the pointer stands for: each criterion once, with its evidences on that code. */
export function EvidenceHover({ entries }: EvidenceHoverProps) {
  const groups = new Map<string, MarkedEvidence[]>()

  for (const entry of entries) {
    groups.set(entry.criterion.criterionId, [...(groups.get(entry.criterion.criterionId) ?? []), entry])
  }

  return (
    // Each criterion is a card of its own, so where one ends and the next begins is plain.
    <div className="flex flex-col gap-2 bg-muted/60 p-2">
      {[...groups.values()].map((group) => (
        <EvidenceHoverGroup
          criterion={group[0].criterion}
          criterionIndex={group[0].criterionIndex}
          evidences={sortEvidences(group.map((entry) => entry.evidence))}
          key={group[0].criterion.criterionId}
        />
      ))}
    </div>
  )
}

import type { CriterionEvidence } from '@/shared/api/submission-results'

/** The evidence that moved the rating most, either way; `null` when there is none. The first one wins a tie. */
export function strongestEvidenceIndex(evidences: CriterionEvidence[]) {
  let strongest: number | null = null

  evidences.forEach((evidence, index) => {
    if (strongest === null || Math.abs(Number(evidence.impact)) > Math.abs(Number(evidences[strongest].impact))) {
      strongest = index
    }
  })

  return strongest
}

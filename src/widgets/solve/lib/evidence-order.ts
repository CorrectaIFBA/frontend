import type { CriterionEvidence, CriterionEvidenceType } from '@/shared/api/submission-results'

const TYPE_ORDER: CriterionEvidenceType[] = ['POSITIVE', 'NEGATIVE', 'WARNING', 'INFO']

/*
  Positives first, then negatives, warnings and observations. Inside a type
  the strongest comes first: negatives and warnings from the lowest impact
  up, positives and observations from the highest down.
*/
export function sortEvidences(evidences: CriterionEvidence[]) {
  return [...evidences].sort((first, second) => {
    const typeDifference = TYPE_ORDER.indexOf(first.type) - TYPE_ORDER.indexOf(second.type)
    const impactDifference = Number(first.impact) - Number(second.impact)

    if (typeDifference) return typeDifference

    return first.type === 'NEGATIVE' || first.type === 'WARNING' ? impactDifference : -impactDifference
  })
}

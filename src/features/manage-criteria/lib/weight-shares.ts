import type { Criterion } from '@/shared/api/assessments'

export type WeightShare = {
  criterion: Criterion
  /** Place in the question's list, from 0; picks the criterion's colour. */
  index: number
  weight: number
  /** From 0 to 1, over the sum of every weight. */
  share: number
}

/** Heaviest first; equal weights keep the creation order. */
export function weightShares(criteria: Criterion[], weightOf: (criterion: Criterion) => number): WeightShare[] {
  const weighted = criteria.map((criterion, index) => ({ criterion, index, weight: weightOf(criterion) }))
  const total = weighted.reduce((sum, entry) => sum + entry.weight, 0)

  return weighted
    .map((entry) => ({ ...entry, share: total > 0 ? entry.weight / total : 0 }))
    .sort((first, second) => second.weight - first.weight)
}

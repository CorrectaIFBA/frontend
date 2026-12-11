import type { CriterionResult } from '@/shared/api/submission-results'

export type CriterionScore = {
  result: CriterionResult
  /** Place in the question's list of criteria; picks the colour. */
  index: number
  /** The LLM's rating kept between 0 and 1; `null` until it rates the criterion. */
  rating: number | null
  /** The criterion's part of the question's grade, in points. */
  maximumPoints: number
  /** `rating` times `maximumPoints`; `null` until the LLM rates the criterion. */
  points: number | null
}

const clampRating = (rating: number) => Math.min(Math.max(rating, 0), 1)

/*
  Each criterion counts for its weight over the sum of every weight, as on
  the question editor. The rating comes as a number from 0 to 1 and is kept
  inside that range before it turns into points.
*/
export function scoreCriteria(results: CriterionResult[], maximumGrade: number): CriterionScore[] {
  const totalWeight = results.reduce((sum, result) => sum + result.weight, 0)

  return results.map((result, index) => {
    const maximumPoints = totalWeight > 0 ? (result.weight / totalWeight) * maximumGrade : 0
    const rating = result.rating === null ? null : clampRating(Number(result.rating))

    return { result, index, rating, maximumPoints, points: rating === null ? null : rating * maximumPoints }
  })
}

/** The sum of the rated criteria; `null` while none is rated. */
export function totalCriteriaPoints(scores: CriterionScore[]) {
  const rated = scores.filter((score) => score.points !== null)

  return rated.length ? rated.reduce((sum, score) => sum + (score.points ?? 0), 0) : null
}

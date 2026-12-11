import { useMutation } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { parseWeight } from '@/features/manage-criteria/lib/format-weight'
import { type Criterion, editCriterionWeights } from '@/shared/api/assessments'
import { errorMessage } from '@/shared/api/errors'

/*
  Weights move on the page first, so the bar shows the new split while the
  slider is dragged; one save sends every changed weight together.
*/
export function useWeightDrafts(assessmentId: string, questionId: string, criteria: Criterion[] | undefined) {
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  // Drafts of removed criteria, or that now match the saved weight, drop out.
  useEffect(() => {
    if (!criteria) return
    setDrafts((current) => {
      const savedById = new Map(criteria.map((criterion) => [criterion.id, criterion.weight]))
      const kept = Object.entries(current).filter(
        ([id, text]) => savedById.has(id) && parseWeight(text) !== savedById.get(id)
      )
      return kept.length === Object.keys(current).length ? current : Object.fromEntries(kept)
    })
  }, [criteria])

  const changed = (criteria ?? []).filter((criterion) => criterion.id in drafts)

  const save = useMutation({
    mutationFn: () =>
      editCriterionWeights(
        assessmentId,
        questionId,
        changed.map((criterion) => ({ id: criterion.id, weight: parseWeight(drafts[criterion.id]) as number }))
      ),
    onSuccess: () => {
      toast.success(changed.length === 1 ? 'Peso salvo.' : `${changed.length} pesos salvos.`)
      setDrafts({})
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  /** The draft while it is a valid weight, else the saved one. */
  const weightOf = (criterion: Criterion) =>
    criterion.id in drafts ? (parseWeight(drafts[criterion.id]) ?? criterion.weight) : criterion.weight

  const textOf = (criterion: Criterion) => drafts[criterion.id]

  const isInvalid = (criterion: Criterion) => criterion.id in drafts && parseWeight(drafts[criterion.id]) === null

  const setDraft = (criterion: Criterion, text: string) =>
    setDrafts((current) => {
      if (parseWeight(text) === criterion.weight) {
        const { [criterion.id]: _dropped, ...rest } = current
        return rest
      }
      return { ...current, [criterion.id]: text }
    })

  const forget = (criterionId: string) =>
    setDrafts((current) => {
      const { [criterionId]: _dropped, ...rest } = current
      return rest
    })

  return {
    weightOf,
    textOf,
    isInvalid,
    setDraft,
    forget,
    changedCount: changed.length,
    hasInvalid: changed.some((criterion) => parseWeight(drafts[criterion.id]) === null),
    discard: () => setDrafts({}),
    save,
  }
}

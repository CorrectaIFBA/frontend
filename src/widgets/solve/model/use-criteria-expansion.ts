import { useState } from 'react'
import { criteriaOneAtATime, rememberCriteriaOneAtATime } from '@/shared/lib/solve-preferences'

/*
  Which criteria are open. All start folded. Opening one folds the others,
  unless faculty turned that off (kept in the browser); “expand all” opens
  every one, or folds them all once any is open.
*/
export function useCriteriaExpansion(criterionIds: string[]) {
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set())
  const [isOneAtATime, setOneAtATime] = useState(criteriaOneAtATime)
  const hasExpanded = criterionIds.some((criterionId) => expandedIds.has(criterionId))

  const toggle = (criterionId: string) =>
    setExpandedIds((current) => {
      if (current.has(criterionId)) {
        const next = new Set(current)

        next.delete(criterionId)

        return next
      }

      return isOneAtATime ? new Set([criterionId]) : new Set(current).add(criterionId)
    })

  const toggleAll = () => setExpandedIds(hasExpanded ? new Set() : new Set(criterionIds))

  const toggleOneAtATime = () => {
    setOneAtATime(!isOneAtATime)
    rememberCriteriaOneAtATime(!isOneAtATime)
  }

  return { expandedIds, hasExpanded, toggle, toggleAll, isOneAtATime, toggleOneAtATime }
}

export type CriteriaExpansion = ReturnType<typeof useCriteriaExpansion>

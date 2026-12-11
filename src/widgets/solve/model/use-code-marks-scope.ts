import { useState } from 'react'
import { type CodeMarksScope, codeMarksScope, rememberCodeMarksScope } from '@/shared/lib/solve-preferences'

// A choice made by hand holds for the rest of the page's life, across questions and students.
let isChosenByHandOnThisPage = false

/*
  Which criteria mark the code. A page that starts on “all”, until the
  scope is chosen by hand, shows only the opened criteria while any is open,
  and all of them again once every one is folded. A choice by hand is kept
  in the browser; the automatic switch is not.
*/
export function useCodeMarksScope(hasExpandedCriteria: boolean) {
  const [storedScope, setStoredScope] = useState(codeMarksScope)
  const [isChosenByHand, setChosenByHand] = useState(isChosenByHandOnThisPage)
  const scope: CodeMarksScope = !isChosenByHand && storedScope === 'all' && hasExpandedCriteria ? 'expanded' : storedScope

  const choose = (next: CodeMarksScope) => {
    isChosenByHandOnThisPage = true
    setChosenByHand(true)
    setStoredScope(next)
    rememberCodeMarksScope(next)
  }

  return [scope, choose] as const
}

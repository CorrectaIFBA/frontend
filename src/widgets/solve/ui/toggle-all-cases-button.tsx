import { ChevronsDownUp, ChevronsUpDown } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import type { OpenCasesState } from '@/widgets/solve/model/use-open-cases'

/** Opens every test case, or folds them all once any is open; the label shows on a wide enough column. */
export function ToggleAllCasesButton({ openCases }: { openCases: OpenCasesState }) {
  const toggleAllLabel = openCases.hasOpen ? 'Recolher todos' : 'Expandir todos'

  return (
    <Button
      aria-label={toggleAllLabel}
      disabled={!openCases.canToggleAll}
      onClick={openCases.toggleAll}
      size="xs"
      title={openCases.hasOpen ? 'Recolher todos os casos de teste' : 'Expandir todos os casos de teste'}
      variant="ghost-muted"
    >
      {openCases.hasOpen ? <ChevronsDownUp /> : <ChevronsUpDown />}
      <span className="hidden @xs:inline">{toggleAllLabel}</span>
    </Button>
  )
}

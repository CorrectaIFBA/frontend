import { ListChecks, PanelRightClose } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/shared/ui/button'
import type { OpenCasesState } from '@/widgets/solve/model/use-open-cases'
import { ToggleAllCasesButton } from '@/widgets/solve/ui/toggle-all-cases-button'

type TestcaseColumnHeaderProps = {
  /** `undefined` while the test cases load. */
  count: number | undefined
  openCases: OpenCasesState
  onFold: () => void
  /** Beside the count: how far the run has gone, while it runs. */
  progress?: ReactNode
}

export function TestcaseColumnHeader({ count, openCases, onFold, progress }: TestcaseColumnHeaderProps) {
  return (
    <div className="flex h-9 shrink-0 items-center gap-2 border-border border-b px-3 text-xs">
      <ListChecks className="size-4 text-muted-foreground" />
      <span className="font-semibold text-[13px]">Casos de teste</span>
      {count !== undefined ? <span className="text-muted-foreground">{count}</span> : null}
      {progress}
      <span className="ml-auto">
        <ToggleAllCasesButton openCases={openCases} />
      </span>
      <Button
        aria-label="Ocultar casos de teste"
        onClick={onFold}
        size="icon-xs"
        title="Ocultar casos de teste"
        variant="ghost-muted"
      >
        <PanelRightClose />
      </Button>
    </div>
  )
}

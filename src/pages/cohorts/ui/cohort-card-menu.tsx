import { Link } from '@tanstack/react-router'
import { Copy, Ellipsis, Settings2 } from 'lucide-react'
import { useState } from 'react'
import { CloneCohortDialog } from '@/features/clone-cohort'
import { STATUS_TRANSITIONS, type StatusTransition } from '@/features/manage-cohort'
import { type Cohort, changeCohortStatus, cohortAddress } from '@/shared/api/cohorts'
import { Button } from '@/shared/ui/button'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'

type CohortCardMenuProps = {
  cohort: Cohort
  owned: boolean
}

/* Faculty shortcuts, so common changes do not need a trip to the manage tab. */
export function CohortCardMenu({ cohort, owned }: CohortCardMenuProps) {
  const [isCloneOpen, setCloneOpen] = useState(false)
  const [transition, setTransition] = useState<StatusTransition | null>(null)
  const [isConfirmOpen, setConfirmOpen] = useState(false)
  const transitions = owned ? STATUS_TRANSITIONS[cohort.status] : []

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            aria-label={`Ações da turma ${cohort.name}`}
            className="bg-background/70 text-foreground backdrop-blur-sm hover:bg-background"
            size="icon-sm"
            variant="ghost"
          >
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem asChild>
            <Link params={{ cohortRef: cohortAddress(cohort) }} to="/classes/$cohortRef/manage">
              <Settings2 /> Gerenciar
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setCloneOpen(true)}>
            <Copy /> Clonar turma
          </DropdownMenuItem>
          {transitions.length > 0 ? <DropdownMenuSeparator /> : null}
          {transitions.map((option) => (
            <DropdownMenuItem
              key={option.target}
              onSelect={() => {
                setTransition(option)
                setConfirmOpen(true)
              }}
              variant={option.destructive ? 'destructive' : 'default'}
            >
              <option.icon /> {option.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <CloneCohortDialog cohort={cohort} onOpenChange={setCloneOpen} open={isCloneOpen} />

      {transition ? (
        <ConfirmDialog
          action={() => changeCohortStatus(cohort.id, transition.target)}
          confirmLabel={transition.label}
          description={transition.description}
          destructive={transition.destructive}
          notice={transition.notice}
          onOpenChange={setConfirmOpen}
          open={isConfirmOpen}
          successMessage={transition.success}
          title={transition.title}
        />
      ) : null}
    </>
  )
}

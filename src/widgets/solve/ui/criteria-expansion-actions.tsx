import { ChevronsDownUp, ChevronsUpDown, ListCollapse } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import type { CriteriaExpansion } from '@/widgets/solve/model/use-criteria-expansion'

/** In the criteria's header: open or fold every criterion, and whether opening one folds the others. */
export function CriteriaExpansionActions({ expansion }: { expansion: CriteriaExpansion }) {
  const toggleAllLabel = expansion.hasExpanded ? 'Recolher todos' : 'Expandir todos'
  const oneAtATimeLabel = expansion.isOneAtATime
    ? 'Abrindo um critério por vez: clique para manter vários abertos'
    : 'Mantendo vários critérios abertos: clique para abrir um por vez'

  return (
    <>
      <Button
        aria-label="Abrir um critério por vez"
        aria-pressed={expansion.isOneAtATime}
        className={cn(expansion.isOneAtATime && 'bg-accent text-foreground')}
        onClick={expansion.toggleOneAtATime}
        size="icon-xs"
        title={oneAtATimeLabel}
        variant="ghost-muted"
      >
        <ListCollapse />
      </Button>
      <Button
        aria-label={toggleAllLabel}
        onClick={expansion.toggleAll}
        size="xs"
        title={expansion.hasExpanded ? 'Recolher todos os critérios' : 'Expandir todos os critérios'}
        variant="ghost-muted"
      >
        {expansion.hasExpanded ? <ChevronsDownUp /> : <ChevronsUpDown />}
        <span className="hidden @xs:inline">{toggleAllLabel}</span>
      </Button>
    </>
  )
}

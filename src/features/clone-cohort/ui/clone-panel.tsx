import { Copy } from 'lucide-react'
import { useState } from 'react'
import { useCohortView } from '@/entities/cohort'
import { CloneCohortDialog } from '@/features/clone-cohort/ui/clone-cohort-dialog'
import { Button } from '@/shared/ui/button'
import { Panel } from '@/shared/ui/panel'
import { PanelHeading } from '@/shared/ui/panel-heading'

export function ClonePanel() {
  const { cohort } = useCohortView()
  const [isDialogOpen, setDialogOpen] = useState(false)

  return (
    <Panel>
      <PanelHeading title="Clonar turma" />
      <div className="flex flex-col gap-3 p-4">
        <p className="text-muted-foreground text-xs leading-relaxed">
          Reaproveite as atividades desta turma em outra, como no semestre seguinte.
        </p>
        <Button className="w-fit" onClick={() => setDialogOpen(true)} size="sm" variant="outline">
          <Copy /> Clonar turma
        </Button>
        <CloneCohortDialog cohort={cohort} onOpenChange={setDialogOpen} open={isDialogOpen} />
      </div>
    </Panel>
  )
}

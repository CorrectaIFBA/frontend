import { LoaderCircle } from 'lucide-react'
import { Button } from '@/shared/ui/button'

export type WeightSaveBarProps = {
  changedCount: number
  hasInvalid: boolean
  saving: boolean
  onDiscard: () => void
  onSave: () => void
}

export function WeightSaveBar({ changedCount, hasInvalid, saving, onDiscard, onSave }: WeightSaveBarProps) {
  return (
    <div className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2 border-border border-t bg-muted/40 px-4 py-2 text-xs">
      <span aria-live="polite" className={hasInvalid ? 'text-destructive' : 'text-muted-foreground'}>
        {hasInvalid
          ? 'Corrija os pesos marcados: use números maiores que 0.'
          : changedCount === 1
            ? '1 peso alterado'
            : `${changedCount} pesos alterados`}
      </span>
      <div className="ml-auto flex items-center gap-2">
        <Button disabled={saving} onClick={onDiscard} size="xs" variant="outline">
          Descartar
        </Button>
        <Button disabled={saving || hasInvalid} onClick={onSave} size="xs">
          {saving ? <LoaderCircle className="animate-spin" /> : null}
          {changedCount === 1 ? 'Salvar peso' : 'Salvar pesos'}
        </Button>
      </div>
    </div>
  )
}

import { Eraser } from 'lucide-react'
import { ConfirmNotice } from '@/shared/ui/confirm-notice'
import { SwitchOption } from '@/shared/ui/switch-option'

export type ClearGradesOptionProps = {
  studentName: string
  isChecked: boolean
  onCheckedChange: (isChecked: boolean) => void
}

/** The option to erase a student's grades with another change; once on, it spells out what is lost. */
export function ClearGradesOption({ studentName, isChecked, onCheckedChange }: ClearGradesOptionProps) {
  return (
    <div className="flex flex-col gap-2">
      <SwitchOption
        description={`Apaga a nota e o comentário de todas as questões de ${studentName}.`}
        icon={Eraser}
        isChecked={isChecked}
        isDestructive
        onCheckedChange={onCheckedChange}
        title="Apagar as notas atribuídas"
      />
      {isChecked ? (
        <ConfirmNotice
          message={
            <>
              Todas as notas e comentários de {studentName} nesta atividade serão apagados, e a nota final deixa de
              existir até uma nova correção. Nada é restaurado automaticamente: cada nota precisa ser atribuída de novo.
              O histórico de notas mantém os valores antigos só para consulta.
            </>
          }
          tone="irreversible"
        />
      ) : null}
    </div>
  )
}

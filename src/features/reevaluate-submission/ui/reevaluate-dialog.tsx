import { FlaskConical, LoaderCircle, RefreshCw, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { ClearGradesOption } from '@/entities/grade'
import { useReevaluateSubmission } from '@/features/reevaluate-submission/model/use-reevaluate-submission'
import { errorMessage } from '@/shared/api/errors'
import type { EvaluationPart } from '@/shared/api/workspaces'
import { Button } from '@/shared/ui/button'
import { DialogActions } from '@/shared/ui/dialog-actions'
import { FormAlert } from '@/shared/ui/form-alert'
import { FormDialog } from '@/shared/ui/form-dialog'
import { SwitchOption } from '@/shared/ui/switch-option'

export type ReevaluateDialogProps = {
  assessmentId: string
  studentProfileId: string
  studentName: string
  /** Called once the re-evaluation is accepted, so the page watches for the new results. */
  onRequested: () => void
}

/** Faculty choose what to evaluate again in a student's attempt: the test cases, the LLM's criteria, or both. */
export function ReevaluateDialog({ assessmentId, studentProfileId, studentName, onRequested }: ReevaluateDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [parts, setParts] = useState<Set<EvaluationPart>>(() => new Set(['TEST_CASES', 'CRITERIA']))
  const [clearsGrades, setClearsGrades] = useState(false)
  const mutation = useReevaluateSubmission(assessmentId, studentProfileId, () => {
    setIsOpen(false)
    onRequested()
  })

  const toggle = (part: EvaluationPart) => (isChecked: boolean) =>
    setParts((current) => {
      const next = new Set(current)

      if (isChecked) next.add(part)
      else next.delete(part)

      return next
    })

  return (
    <FormDialog
      description={`Avalia de novo o último envio de cada questão de ${studentName}. Os resultados atuais são substituídos à medida que os novos chegam.`}
      icon={RefreshCw}
      onOpenChange={(next) => {
        setIsOpen(next)
        if (!next) {
          mutation.reset()
          setClearsGrades(false)
        }
      }}
      open={isOpen}
      title="Reavaliar envio"
      trigger={
        <Button size="sm" variant="outline">
          <RefreshCw />
          Reavaliar
        </Button>
      }
    >
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          mutation.mutate({ parts: [...parts], clearsGrades })
        }}
      >
        <FormAlert message={mutation.isError ? errorMessage(mutation.error) : null} />

        <SwitchOption
          description="Compila o código e roda todos os casos de teste da questão como estão agora."
          icon={FlaskConical}
          isChecked={parts.has('TEST_CASES')}
          onCheckedChange={toggle('TEST_CASES')}
          title="Casos de teste"
        />
        <SwitchOption
          description="Pede à LLM uma nova correção dos critérios, com novas evidências."
          icon={Sparkles}
          isChecked={parts.has('CRITERIA')}
          onCheckedChange={toggle('CRITERIA')}
          title="Correção por LLM"
        />

        <ClearGradesOption isChecked={clearsGrades} onCheckedChange={setClearsGrades} studentName={studentName} />

        <DialogActions>
          <Button onClick={() => setIsOpen(false)} type="button" variant="outline">
            Cancelar
          </Button>
          <Button disabled={mutation.isPending || parts.size === 0} type="submit" variant={clearsGrades ? 'destructive' : 'default'}>
            {mutation.isPending ? <LoaderCircle className="animate-spin" /> : null}
            {parts.size === 2 ? 'Reavaliar ambos' : 'Reavaliar'}
            {clearsGrades ? ' e apagar notas' : ''}
          </Button>
        </DialogActions>
      </form>
    </FormDialog>
  )
}

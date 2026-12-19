import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { Copy, LoaderCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { cohortSchema, type CohortValues, CohortFields } from '@/entities/cohort'
import { type Cohort, cloneCohort, cohortAddress } from '@/shared/api/cohorts'
import { errorMessage } from '@/shared/api/errors'
import { applyFieldErrors } from '@/shared/lib/apply-field-errors'
import { Button } from '@/shared/ui/button'
import { DialogActions } from '@/shared/ui/dialog-actions'
import { Form } from '@/shared/ui/form'
import { FormAlert } from '@/shared/ui/form-alert'
import { FormDialog } from '@/shared/ui/form-dialog'

export type CloneCohortDialogProps = {
  cohort: Cohort
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CloneCohortDialog({ cohort, open, onOpenChange }: CloneCohortDialogProps) {
  const navigate = useNavigate()
  const form = useForm<CohortValues>({
    resolver: zodResolver(cohortSchema),
    defaultValues: { name: `${cohort.name} (cópia)`, slug: '', description: cohort.description ?? '' },
  })

  const mutation = useMutation({
    mutationFn: (values: CohortValues) =>
      cloneCohort(cohort.id, {
        name: values.name,
        slug: values.slug || undefined,
        description: values.description || undefined,
      }),
    onSuccess: (clone) => {
      onOpenChange(false)
      form.reset()
      toast.success('Turma clonada. Defina os prazos das atividades antes de publicá-las.')
      navigate({
        to: '/classes/$cohortRef/manage',
        params: { cohortRef: cohortAddress(clone) },
      })
    },
    onError: (error) => applyFieldErrors(form, error),
  })

  return (
    <FormDialog
      description="Cria uma turma nova com as mesmas atividades, em rascunho e sem prazo. Os estudantes e as entregas não vão junto."
      icon={Copy}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) mutation.reset()
      }}
      open={open}
      title="Clonar turma"
    >
      <Form {...form}>
        <form
          className="flex flex-col gap-4"
          noValidate
          onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        >
          <FormAlert message={mutation.isError ? errorMessage(mutation.error) : null} />
          <CohortFields autoFocus form={form} />
          <DialogActions>
            <Button onClick={() => onOpenChange(false)} type="button" variant="outline">
              Cancelar
            </Button>
            <Button disabled={mutation.isPending} type="submit">
              {mutation.isPending ? <LoaderCircle className="animate-spin" /> : null}
              Clonar turma
            </Button>
          </DialogActions>
        </form>
      </Form>
    </FormDialog>
  )
}

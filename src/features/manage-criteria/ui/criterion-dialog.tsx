import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ListChecks, LoaderCircle } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { DEFAULT_WEIGHT } from '@/features/manage-criteria/config/weight-range'
import { parseWeight } from '@/features/manage-criteria/lib/format-weight'
import {
  criterionSchema,
  type CriterionValues,
  criterionValues,
  MAX_TITLE_WORDS,
} from '@/features/manage-criteria/model/criterion-schema'
import { WeightControl } from '@/features/manage-criteria/ui/weight-control'
import { createCriterion, type Criterion, editCriterion } from '@/shared/api/assessments'
import { errorMessage } from '@/shared/api/errors'
import { applyFieldErrors } from '@/shared/lib/apply-field-errors'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { DialogActions } from '@/shared/ui/dialog-actions'
import { FormAlert } from '@/shared/ui/form-alert'
import { FormDialog } from '@/shared/ui/form-dialog'
import { Input } from '@/shared/ui/input'
import { Textarea } from '@/shared/ui/textarea'

export type CriterionDialogProps = {
  assessmentId: string
  questionId: string
  criterion?: Criterion
  /** The weight shown on the page, which may be an unsaved change. */
  currentWeight?: number
  onSaved?: () => void
  trigger: ReactNode
}

export function CriterionDialog({
  assessmentId,
  questionId,
  criterion,
  currentWeight,
  onSaved,
  trigger,
}: CriterionDialogProps) {
  const [open, setOpen] = useState(false)
  const form = useForm<CriterionValues>({
    resolver: zodResolver(criterionSchema),
    defaultValues: criterionValues(criterion, currentWeight),
  })

  const mutation = useMutation({
    mutationFn: (values: CriterionValues) => {
      const body = { title: values.title.trim(), description: values.description.trim(), weight: parseWeight(values.weight) as number }
      return criterion ? editCriterion(assessmentId, criterion, body) : createCriterion(assessmentId, questionId, body)
    },
    onSuccess: () => {
      toast.success(criterion ? 'Critério salvo.' : 'Critério adicionado.')
      onSaved?.()
      setOpen(false)
    },
    onError: (error) => applyFieldErrors(form, error),
  })

  return (
    <FormDialog
      description="A correção automática lê a descrição e confere se cada resposta a cumpre."
      icon={ListChecks}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) form.reset(criterionValues(criterion, currentWeight))
        else mutation.reset()
      }}
      open={open}
      title={criterion ? 'Editar critério' : 'Novo critério'}
      trigger={trigger}
    >
      <form className="flex flex-col gap-5" noValidate onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
        <Controller
          control={form.control}
          name="title"
          render={({ field, fieldState }) => (
            <label className="flex flex-col gap-1.5">
              <span className="font-medium text-sm">Título</span>
              <Input aria-invalid={Boolean(fieldState.error)} autoFocus placeholder="Fatorial recursivo" {...field} />
              <span className={cn('text-xs', fieldState.error ? 'text-destructive' : 'text-muted-foreground')}>
                {fieldState.error?.message ?? `Nome curto, de até ${MAX_TITLE_WORDS} palavras, mostrado nos resultados.`}
              </span>
            </label>
          )}
        />
        <Controller
          control={form.control}
          name="description"
          render={({ field, fieldState }) => (
            <label className="flex flex-col gap-1.5">
              <span className="font-medium text-sm">Descrição</span>
              <Textarea
                aria-invalid={Boolean(fieldState.error)}
                className="min-h-24"
                placeholder="Usa recursão para calcular o fatorial."
                rows={4}
                {...field}
              />
              <span className={cn('text-xs', fieldState.error ? 'text-destructive' : 'text-muted-foreground')}>
                {fieldState.error?.message ?? 'Uma exigência por critério, escrita como algo que dá para conferir.'}
              </span>
            </label>
          )}
        />
        <Controller
          control={form.control}
          name="weight"
          render={({ field, fieldState }) => (
            <div className="flex flex-col gap-1.5">
              <span className="font-medium text-sm">Peso</span>
              <WeightControl
                invalid={Boolean(fieldState.error)}
                label="Peso"
                onChange={field.onChange}
                text={field.value}
                weight={parseWeight(field.value) ?? DEFAULT_WEIGHT}
              />
              <span className={cn('text-xs', fieldState.error ? 'text-destructive' : 'text-muted-foreground')}>
                {fieldState.error?.message ??
                  'Quanto o critério vale perto dos outros. Peso 2 vale o dobro de peso 1.'}
              </span>
            </div>
          )}
        />
        <FormAlert message={mutation.isError ? errorMessage(mutation.error) : null} />
        <DialogActions>
          <Button onClick={() => setOpen(false)} type="button" variant="outline">
            Cancelar
          </Button>
          <Button disabled={mutation.isPending || (criterion && !form.formState.isDirty)} type="submit">
            {mutation.isPending ? <LoaderCircle className="animate-spin" /> : null}
            {criterion ? 'Salvar critério' : 'Adicionar critério'}
          </Button>
        </DialogActions>
      </form>
    </FormDialog>
  )
}

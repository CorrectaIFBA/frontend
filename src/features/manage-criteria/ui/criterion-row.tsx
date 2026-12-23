import { PencilLine, Trash2 } from 'lucide-react'
import { criterionTint } from '@/features/manage-criteria/lib/criterion-hue'
import { formatShare, formatWeight } from '@/features/manage-criteria/lib/format-weight'
import { CriterionDialog } from '@/features/manage-criteria/ui/criterion-dialog'
import { WeightControl } from '@/features/manage-criteria/ui/weight-control'
import { type Criterion, deleteCriterion } from '@/shared/api/assessments'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'

export type CriterionRowProps = {
  assessmentId: string
  criterion: Criterion
  number: number
  weight: number
  /** Set while the weight has an unsaved change. */
  draftText: string | undefined
  invalid: boolean
  share: number
  maximumGrade: number
  highlighted: boolean
  onHover: (criterionId: string | null) => void
  onWeightChange: (text: string) => void
  onSaved: () => void
}

export function CriterionRow({
  assessmentId,
  criterion,
  number,
  weight,
  draftText,
  invalid,
  share,
  maximumGrade,
  highlighted,
  onHover,
  onWeightChange,
  onSaved,
}: CriterionRowProps) {
  const changed = draftText !== undefined

  return (
    <li
      {...criterionTint(number - 1)}
      className={cn(
        'grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-3 px-4 py-3 transition-colors md:grid-cols-[auto_minmax(0,1fr)_16rem_auto] md:items-center',
        highlighted ? 'bg-(--criterion-fill)/8' : 'hover:bg-muted/30'
      )}
      onPointerEnter={() => onHover(criterion.id)}
      onPointerLeave={() => onHover(null)}
    >
      <span aria-hidden className="w-1 self-stretch rounded-full bg-(--criterion-fill)" />

      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-pretty font-medium text-[13px] leading-snug">{criterion.title}</p>
        <p className="line-clamp-3 whitespace-pre-wrap text-pretty text-[12px] text-muted-foreground leading-snug">
          {criterion.description}
        </p>
        <p className="text-muted-foreground text-xs tabular-nums">
          {formatShare(share)} da nota, {formatWeight(share * maximumGrade)} de {formatWeight(maximumGrade)} pontos
          {changed ? <span className="text-(--criterion-ink)"> (não salvo)</span> : null}
        </p>
      </div>

      <WeightControl
        className="col-start-2 md:col-start-auto"
        invalid={invalid}
        label={`Peso do critério ${number}`}
        onChange={onWeightChange}
        text={draftText ?? formatWeight(criterion.weight)}
        weight={weight}
      />

      <div className="col-start-2 flex items-center justify-end gap-0.5 md:col-start-auto">
        <CriterionDialog
          assessmentId={assessmentId}
          criterion={criterion}
          currentWeight={weight}
          onSaved={onSaved}
          questionId={criterion.questionId}
          trigger={
            <Button aria-label={`Editar critério ${number}`} size="icon-xs" variant="ghost-muted">
              <PencilLine />
            </Button>
          }
        />
        <ConfirmDialog
          action={() => deleteCriterion(assessmentId, criterion.questionId, criterion.id)}
          confirmLabel="Excluir"
          description={`${criterion.title}. O resultado deste critério também é removido dos envios já avaliados.`}
          destructive
          notice={{ tone: 'irreversible' }}
          successMessage="Critério excluído."
          title={`Excluir o critério ${number}?`}
          trigger={
            <Button aria-label={`Excluir critério ${number}`} size="icon-xs" variant="ghost-muted">
              <Trash2 />
            </Button>
          }
        />
      </div>
    </li>
  )
}

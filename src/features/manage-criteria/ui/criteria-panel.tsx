import { useQuery } from '@tanstack/react-query'
import { ListChecks, Plus } from 'lucide-react'
import { useState } from 'react'
import { weightShares } from '@/features/manage-criteria/lib/weight-shares'
import { useWeightDrafts } from '@/features/manage-criteria/model/use-weight-drafts'
import { CriterionDialog } from '@/features/manage-criteria/ui/criterion-dialog'
import { CriterionRow } from '@/features/manage-criteria/ui/criterion-row'
import { WeightBar } from '@/features/manage-criteria/ui/weight-bar'
import { WeightSaveBar } from '@/features/manage-criteria/ui/weight-save-bar'
import { criteriaQueryOptions } from '@/shared/api/assessments'
import { errorMessage } from '@/shared/api/errors'
import { Button } from '@/shared/ui/button'
import { Panel } from '@/shared/ui/panel'
import { PanelHeading } from '@/shared/ui/panel-heading'
import { PanelNote } from '@/shared/ui/panel-note'
import { Skeleton } from '@/shared/ui/skeleton'

export type CriteriaPanelProps = {
  assessmentId: string
  questionId: string
  maximumGrade: number
}

/*
  The criteria of one question, in the order they were added. The bar on
  top splits the question's grade between them by weight; it follows the
  sliders before the weights are saved.
*/
export function CriteriaPanel({ assessmentId, questionId, maximumGrade }: CriteriaPanelProps) {
  const query = useQuery(criteriaQueryOptions(assessmentId, questionId))
  const drafts = useWeightDrafts(assessmentId, questionId, query.data)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const criteria = query.data ?? []

  const heading = (
    <PanelHeading
      action={
        <CriterionDialog
          assessmentId={assessmentId}
          questionId={questionId}
          trigger={
            <Button size="xs" variant="outline">
              <Plus /> Adicionar critério
            </Button>
          }
        />
      }
      title="Critérios de correção"
    />
  )

  if (query.isError) {
    return (
      <Panel>
        {heading}
        <div className="p-4">
          <PanelNote>{errorMessage(query.error)}</PanelNote>
        </div>
      </Panel>
    )
  }

  if (query.isPending) {
    return (
      <Panel>
        {heading}
        <div className="flex flex-col gap-3 p-4">
          <Skeleton className="h-3 w-full rounded-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      </Panel>
    )
  }

  if (!criteria.length) {
    return (
      <Panel>
        {heading}
        <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
          <ListChecks className="size-5 text-muted-foreground" />
          <p className="font-medium text-sm">Nenhum critério</p>
          <p className="max-w-sm text-muted-foreground text-xs leading-relaxed">
            Descreva o que a correção automática deve conferir nas respostas. O peso de cada critério diz quanto
            ele vale na nota da questão.
          </p>
        </div>
      </Panel>
    )
  }

  const shares = weightShares(criteria, drafts.weightOf)
  const shareById = new Map(shares.map((entry) => [entry.criterion.id, entry.share]))

  return (
    <Panel>
      {heading}
      <WeightBar hoveredId={hoveredId} maximumGrade={maximumGrade} onHover={setHoveredId} shares={shares} />
      <ol className="divide-y divide-border">
        {criteria.map((criterion, index) => (
          <CriterionRow
            assessmentId={assessmentId}
            criterion={criterion}
            draftText={drafts.textOf(criterion)}
            highlighted={hoveredId === criterion.id}
            invalid={drafts.isInvalid(criterion)}
            key={criterion.id}
            maximumGrade={maximumGrade}
            number={index + 1}
            onHover={setHoveredId}
            onSaved={() => drafts.forget(criterion.id)}
            onWeightChange={(text) => drafts.setDraft(criterion, text)}
            share={shareById.get(criterion.id) ?? 0}
            weight={drafts.weightOf(criterion)}
          />
        ))}
      </ol>
      {drafts.changedCount ? (
        <WeightSaveBar
          changedCount={drafts.changedCount}
          hasInvalid={drafts.hasInvalid}
          onDiscard={drafts.discard}
          onSave={() => drafts.save.mutate()}
          saving={drafts.save.isPending}
        />
      ) : null}
    </Panel>
  )
}

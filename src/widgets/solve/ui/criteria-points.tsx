import { gradeFormat } from '@/entities/grade'

type CriteriaPointsProps = {
  points: number | null
  maximumGrade: number
}

/** The criteria's points over the question's grade, as the LLM rated them. */
export function CriteriaPoints({ points, maximumGrade }: CriteriaPointsProps) {
  if (points === null) return null

  return (
    <span className="ml-auto text-muted-foreground tabular-nums" title="Soma das notas dos critérios, pelo peso de cada um">
      <span className="font-semibold text-foreground">{gradeFormat.format(points)}</span> de {gradeFormat.format(maximumGrade)}
    </span>
  )
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { invalidateGrades } from '@/shared/api/grades'
import { type EvaluationPart, postReevaluation } from '@/shared/api/workspaces'

/** Asks for the attempt to be evaluated again, then has the results, and the grades when cleared, asked for afresh. */
export function useReevaluateSubmission(assessmentId: string, studentProfileId: string, onRequested: () => void) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ parts, clearsGrades }: { parts: EvaluationPart[]; clearsGrades: boolean }) =>
      postReevaluation(assessmentId, studentProfileId, parts, clearsGrades),
    onSuccess: ({ questionCount }, { clearsGrades }) => {
      if (clearsGrades) invalidateGrades(assessmentId)
      toast.success(questionCount === 1 ? 'A questão está sendo reavaliada.' : `${questionCount} questões estão sendo reavaliadas.`)
      queryClient.invalidateQueries({ queryKey: ['evaluations', 'results', assessmentId] })
      onRequested()
    },
  })
}

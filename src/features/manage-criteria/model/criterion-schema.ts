import { z } from 'zod'
import { DEFAULT_WEIGHT } from '@/features/manage-criteria/config/weight-range'
import { formatWeight, parseWeight } from '@/features/manage-criteria/lib/format-weight'
import type { Criterion } from '@/shared/api/assessments'

export const MAX_TITLE_WORDS = 10

export const criterionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Dê um nome curto ao critério.')
    .max(120, 'Use no máximo 120 caracteres.')
    .refine((text) => text.split(/\s+/).length <= MAX_TITLE_WORDS, `Use no máximo ${MAX_TITLE_WORDS} palavras.`),
  description: z.string().trim().min(1, 'Descreva o que a resposta precisa cumprir.'),
  weight: z.string().refine((text) => parseWeight(text) !== null, 'Use um número maior que 0.'),
})

export type CriterionValues = z.infer<typeof criterionSchema>

export function criterionValues(criterion?: Criterion, weight?: number): CriterionValues {
  return {
    title: criterion?.title ?? '',
    description: criterion?.description ?? '',
    weight: formatWeight(weight ?? criterion?.weight ?? DEFAULT_WEIGHT),
  }
}

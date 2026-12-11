import { CircleAlert, CircleCheck, CircleMinus, Info, type LucideIcon } from 'lucide-react'
import type { CriterionEvidenceType } from '@/shared/api/submission-results'
import type { CodeMarkTone } from '@/shared/editor/code-marks'

export const EVIDENCE_TYPES: Record<
  CriterionEvidenceType,
  { label: string; icon: LucideIcon; tone: string; markTone: CodeMarkTone }
> = {
  POSITIVE: { label: 'Ponto positivo', icon: CircleCheck, tone: 'text-success', markTone: 'success' },
  NEGATIVE: { label: 'Ponto negativo', icon: CircleMinus, tone: 'text-destructive', markTone: 'danger' },
  WARNING: { label: 'Atenção', icon: CircleAlert, tone: 'text-warning', markTone: 'warning' },
  INFO: { label: 'Observação', icon: Info, tone: 'text-[oklch(0.55_0.13_250)] dark:text-[oklch(0.75_0.11_250)]', markTone: 'info' },
}

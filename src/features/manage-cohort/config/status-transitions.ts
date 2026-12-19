import { Archive, type LucideIcon, Play, RotateCcw } from 'lucide-react'
import type { CohortState } from '@/shared/api/cohorts'
import type { ConfirmNoticeProps } from '@/shared/ui/confirm-notice'

export type StatusTransition = {
  target: CohortState
  label: string
  title: string
  description: string
  success: string
  icon: LucideIcon
  destructive?: boolean
  notice?: ConfirmNoticeProps
}

const ACTIVATE: StatusTransition = {
  target: 'ACTIVE',
  label: 'Ativar turma',
  title: 'Ativar turma?',
  description: 'Estudantes e docentes passam a poder entrar por código ou convite.',
  success: 'Turma ativada.',
  icon: Play,
  notice: { tone: 'attention', message: 'A turma não volta a ser rascunho. Depois de ativada, só pode ser arquivada.' },
}

const ARCHIVE: StatusTransition = {
  target: 'ARCHIVED',
  label: 'Arquivar',
  title: 'Arquivar turma?',
  description: 'A turma fica somente leitura. Você pode reativá-la depois.',
  success: 'Turma arquivada.',
  icon: Archive,
  destructive: true,
  notice: { tone: 'attention', message: 'Códigos e convites deixam de funcionar e ninguém mais entra na turma.' },
}

const REACTIVATE: StatusTransition = {
  target: 'ACTIVE',
  label: 'Reativar turma',
  title: 'Reativar turma?',
  description: 'A turma volta a aceitar membros e alterações.',
  success: 'Turma reativada.',
  icon: RotateCcw,
}

/** What the owner can move a cohort to from each status, in the order the buttons appear. */
export const STATUS_TRANSITIONS: Record<CohortState, StatusTransition[]> = {
  DRAFT: [ACTIVATE, ARCHIVE],
  ACTIVE: [ARCHIVE],
  ARCHIVED: [REACTIVATE],
}

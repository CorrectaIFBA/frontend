import { criterionHue } from '@/features/manage-criteria'
import type { CriterionEvidence, CriterionResult } from '@/shared/api/submission-results'
import type { CodeMark } from '@/shared/editor/code-marks'
import { EVIDENCE_TYPES } from '@/widgets/solve/config/evidence-types'

export type MarkedEvidence = {
  criterion: CriterionResult
  /** Place in the question's list of criteria; picks the colour. */
  criterionIndex: number
  evidence: CriterionEvidence
}

/*
  Every place an evidence points to, as a mark on the code: its type picks
  the ground and the icon, its criterion the colour of the line numbers.
  The lookup gives the hover card the evidence and criterion behind a mark.
*/
export function evidenceMarks(criteria: CriterionResult[]) {
  const marks: CodeMark[] = []
  const evidencesByMarkId = new Map<string, MarkedEvidence>()

  criteria.forEach((criterion, criterionIndex) => {
    const hue = criterionHue(criterionIndex)

    criterion.evidences.forEach((evidence, evidenceIndex) => {
      const id = `${criterionIndex}:${evidenceIndex}`

      evidencesByMarkId.set(id, { criterion, criterionIndex, evidence })
      for (const range of evidence.positions) {
        marks.push({ id, range, hue, tone: EVIDENCE_TYPES[evidence.type].markTone })
      }
    })
  })

  return { marks, evidencesByMarkId }
}

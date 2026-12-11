/* ---------------------------------------------------------------------------
   What the browser keeps for a session. Each read and write is guarded:
   storage may be full, blocked or gone, and the session must still work.
--------------------------------------------------------------------------- */

function read(storage: () => Storage, key: string) {
  try {
    return storage().getItem(key)
  } catch {
    return null
  }
}

function write(storage: () => Storage, key: string, value: string) {
  try {
    storage().setItem(key, value)
  } catch {
    // Without storage the value lives only as long as the page.
  }
}

export function lastQuestionSlug(sessionId: string) {
  return read(() => localStorage, `correcta:session-question:${sessionId}`)
}

export function rememberQuestion(sessionId: string, questionSlug: string) {
  write(() => localStorage, `correcta:session-question:${sessionId}`, questionSlug)
}

const draftKey = (sessionId: string, questionId: string) => `correcta:session-draft:${sessionId}:${questionId}`

/** Code written before workspace-service stored drafts, kept only in this browser. Read once to migrate it to the server. */
export function savedDraft(sessionId: string, questionId: string) {
  return read(() => localStorage, draftKey(sessionId, questionId))
}

/** Whether the student keeps the test cases column open. Open unless they hid it. */
export function testcasesPinned(): boolean {
  return read(() => localStorage, 'correcta:testcases-panel') !== 'hidden'
}

/** Width the student dragged the test cases column to, in pixels; `null` until they do. */
export function testcasesWidth(): number | null {
  const value = Number(read(() => localStorage, 'correcta:testcases-width'))
  return Number.isFinite(value) && value > 0 ? value : null
}

export function rememberTestcasesWidth(width: number) {
  write(() => localStorage, 'correcta:testcases-width', String(Math.round(width)))
}

export function rememberTestcasesPinned(pinned: boolean) {
  write(() => localStorage, 'correcta:testcases-panel', pinned ? 'pinned' : 'hidden')
}

/** Where the statement is folded: the student's coding and review pages, or faculty reviewing submissions. */
export type StatementScope = 'solve' | 'review'

/** Whether the statement was left folded; open until it is folded once. */
export function statementFolded(scope: StatementScope): boolean {
  return read(() => localStorage, `correcta:statement-folded:${scope}`) === 'folded'
}

export function rememberStatementFolded(scope: StatementScope, folded: boolean) {
  write(() => localStorage, `correcta:statement-folded:${scope}`, folded ? 'folded' : 'open')
}

/** Whether faculty locked the statement open, so it does not fold by itself. */
export function statementLocked(): boolean {
  return read(() => localStorage, 'correcta:review-statement-locked') === 'locked'
}

export function rememberStatementLocked(locked: boolean) {
  write(() => localStorage, 'correcta:review-statement-locked', locked ? 'locked' : 'unlocked')
}

/** Whether faculty keep the review column open. Folded until they open it. */
export function reviewColumnOpen(): boolean {
  return read(() => localStorage, 'correcta:review-column') === 'open'
}

export function rememberReviewColumnOpen(open: boolean) {
  write(() => localStorage, 'correcta:review-column', open ? 'open' : 'folded')
}

export type ReviewSection = 'testcases' | 'criteria' | 'submission'

/** The section of the review column opened last. */
export function reviewSection(): ReviewSection {
  const section = read(() => localStorage, 'correcta:review-section')

  return section === 'criteria' || section === 'submission' ? section : 'testcases'
}

export function rememberReviewSection(section: ReviewSection) {
  write(() => localStorage, 'correcta:review-section', section)
}

/** Width the statement column was dragged to, in pixels; `null` until it is. */
export function statementWidth(): number | null {
  const value = Number(read(() => localStorage, 'correcta:statement-width'))
  return Number.isFinite(value) && value > 0 ? value : null
}

export function rememberStatementWidth(width: number) {
  write(() => localStorage, 'correcta:statement-width', String(Math.round(width)))
}

/** Whether opening a criterion folds the others. On unless faculty turned it off. */
export function criteriaOneAtATime(): boolean {
  return read(() => localStorage, 'correcta:criteria-one-at-a-time') !== 'off'
}

export function rememberCriteriaOneAtATime(isOn: boolean) {
  write(() => localStorage, 'correcta:criteria-one-at-a-time', isOn ? 'on' : 'off')
}

/** Which criteria mark the reviewed code: all of them, or only those opened in the list. */
export type CodeMarksScope = 'all' | 'expanded'

export function codeMarksScope(): CodeMarksScope {
  return read(() => localStorage, 'correcta:code-marks-scope') === 'expanded' ? 'expanded' : 'all'
}

export function rememberCodeMarksScope(scope: CodeMarksScope) {
  write(() => localStorage, 'correcta:code-marks-scope', scope)
}

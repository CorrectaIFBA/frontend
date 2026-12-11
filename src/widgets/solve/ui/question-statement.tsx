import { Lock, LockOpen, PanelLeftClose } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { formatGrade } from '@/entities/assessment'
import type { AssessmentQuestion } from '@/shared/api/assessments'
import { copySelectionAsSnippet } from '@/shared/editor/copied-snippets'
import { cn } from '@/shared/lib/cn'
import { Markdown } from '@/shared/ui/markdown'
import type { StatementFoldCountdown as Countdown } from '@/widgets/solve/model/use-statement-fold'
import { StatementFoldCountdown } from '@/widgets/solve/ui/statement-fold-countdown'

type QuestionStatementProps = {
  question: AssessmentQuestion
  number: number
  /** Pixels on desktop; dragged by the handle beside it. */
  width: number
  onFold: () => void
  /** Keeps the statement open, with no countdown, until it is folded; absent where it never folds by itself. */
  onToggleLock?: () => void
  isLocked?: boolean
  /** Time left before the statement folds itself; `null` when it stays. */
  foldCountdown?: Countdown | null
  isFoldCountdownPaused?: boolean
  /** Pointer and input on the statement, which hold off its folding. */
  handlers?: Partial<Record<'onPointerEnter' | 'onPointerLeave' | 'onPointerDown' | 'onWheel' | 'onKeyDown', () => void>>
  /** Notes between the title and the statement. */
  children?: ReactNode
  /** Pinned under the statement, outside its scroll: the way to the other questions. */
  footer?: ReactNode
}

/*
  The statement column left of the editor. The statement scrolls; the footer
  stays at the bottom. Text copied from it may always be pasted into the
  editor, even where pasting is otherwise blocked.
*/
export function QuestionStatement({
  question,
  number,
  width,
  onFold,
  onToggleLock,
  isLocked = false,
  foldCountdown = null,
  isFoldCountdownPaused = false,
  handlers,
  children,
  footer,
}: QuestionStatementProps) {
  return (
    <aside
      className="flex max-h-[40svh] shrink-0 flex-col border-border border-b animate-in fade-in-0 slide-in-from-left-2 duration-200 ease-out motion-reduce:animate-none md:max-h-none md:w-(--statement-width) md:border-r md:border-b-0"
      onCopy={copySelectionAsSnippet}
      style={{ '--statement-width': `${width}px` } as CSSProperties}
      {...handlers}
    >
      {foldCountdown ? (
        <StatementFoldCountdown countdown={foldCountdown} isPaused={isFoldCountdownPaused} onEnd={onFold} />
      ) : null}
      <article className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 py-5">
        <div className="flex items-start gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-muted-foreground text-xs tabular-nums">
              Questão {number} · {formatGrade(Number(question.maximumGrade))}
            </span>
            <h2 className="font-semibold text-[17px] leading-snug tracking-[-0.02em]">{question.title}</h2>
          </div>
          {onToggleLock ? (
            <button
              aria-label={isLocked ? 'Destravar enunciado' : 'Manter enunciado aberto'}
              aria-pressed={isLocked}
              className={cn(
                '-mt-1 shrink-0 rounded-md p-1.5 transition-colors hover:bg-accent/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring',
                isLocked ? 'text-foreground' : 'text-muted-foreground'
              )}
              onClick={onToggleLock}
              title={isLocked ? 'Destravar: volta a minimizar sozinho' : 'Manter aberto até minimizar'}
              type="button"
            >
              {isLocked ? <Lock className="size-4" /> : <LockOpen className="size-4" />}
            </button>
          ) : null}
          <button
            aria-label="Minimizar enunciado"
            className="-mr-2 -mt-1 shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            onClick={onFold}
            title="Minimizar enunciado"
            type="button"
          >
            <PanelLeftClose className="size-4" />
          </button>
        </div>
        {children}
        <Markdown className="text-[14px]">{question.statement}</Markdown>
      </article>
      {footer}
    </aside>
  )
}

import { FileText } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { useStatementPeek } from '@/widgets/solve/model/use-statement-peek'
import { StatementFoldCountdown } from '@/widgets/solve/ui/statement-fold-countdown'

type FoldedStatementProps = {
  number: number
  onOpen: () => void
  /** The statement shown while peeking; `close` hides it again. */
  renderStatement: (close: () => void) => ReactNode
}

/*
  The statement folded to a bar beside the editor, or above it on small
  screens. On desktop, the pointer on the bar opens the statement beside it,
  pushing the editor aside, never over the code, until the pointer leaves
  both; then it fades out; a bar on top counts down
  to opening it.
*/
export function FoldedStatement({ number, onOpen, renderStatement }: FoldedStatementProps) {
  const peek = useStatementPeek()

  return (
    <div className="flex shrink-0" {...peek.handlers}>
      <button
        aria-label="Mostrar enunciado"
        className="flex h-9 w-full shrink-0 animate-in items-center gap-2 border-border border-b px-3 text-left text-muted-foreground text-xs fade-in-0 duration-200 ease-out transition-colors hover:bg-accent/50 hover:text-foreground motion-reduce:animate-none md:h-auto md:w-10 md:flex-col md:border-r md:border-b-0 md:px-0 md:py-3"
        onClick={onOpen}
        title="Mostrar enunciado"
        type="button"
      >
        <FileText className="size-4 shrink-0" />
        <span className="font-medium md:[writing-mode:vertical-rl]">Enunciado da questão {number}</span>
      </button>
      {peek.state !== 'hidden' ? (
        <div
          className={cn(
            'hidden flex-col md:flex',
            peek.state === 'closing' && 'pointer-events-none animate-out fade-out-0 fill-mode-forwards duration-200 ease-in'
          )}
          onAnimationEnd={(event) => {
            // Only the fade-out of this box; the statement and the countdown animate inside it.
            if (event.target === event.currentTarget && peek.state === 'closing') peek.onClosed()
          }}
        >
          {peek.state === 'shown' ? (
            <StatementFoldCountdown countdown={peek.countdown} isPaused={false} onEnd={onOpen} />
          ) : (
            <div className="h-0.5 shrink-0" />
          )}
          <div className="flex min-h-0 flex-1">{renderStatement(peek.close)}</div>
        </div>
      ) : null}
    </div>
  )
}

import type { StatementFoldCountdown as Countdown } from '@/widgets/solve/model/use-statement-fold'

type StatementFoldCountdownProps = {
  countdown: Countdown
  isPaused: boolean
  /** Fired when the bar runs empty. */
  onEnd: () => void
}

/** A thin bar on top of the statement that empties until the statement folds or opens by itself. */
export function StatementFoldCountdown({ countdown, isPaused, onEnd }: StatementFoldCountdownProps) {
  return (
    <div aria-hidden className="h-0.5 shrink-0 overflow-hidden bg-border/60">
      <div
        className="h-full origin-left bg-primary/70"
        // Remounted per countdown, so each one starts full.
        key={countdown.reason}
        onAnimationEnd={onEnd}
        style={{
          animation: `statement-fold-countdown ${countdown.durationMs}ms linear forwards`,
          animationPlayState: isPaused ? 'paused' : 'running',
        }}
      />
    </div>
  )
}

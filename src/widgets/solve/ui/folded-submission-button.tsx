import { Send } from 'lucide-react'

/** The hand-in's facts in the folded review column: opens the column on them. */
export function FoldedSubmissionButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      aria-label="Mostrar envio"
      className="flex h-9 w-full flex-1 items-center gap-2 border-border border-l px-3 text-left text-muted-foreground text-xs transition-colors hover:bg-accent/50 hover:text-foreground md:h-auto md:flex-none md:flex-col md:border-t md:border-l-0 md:px-0 md:py-3"
      onClick={onOpen}
      title="Mostrar envio"
      type="button"
    >
      <Send className="size-4 shrink-0" />
      <span className="font-medium md:[writing-mode:vertical-rl]">Envio</span>
    </button>
  )
}

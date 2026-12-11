import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

type ReviewSectionHeaderProps = {
  icon: LucideIcon
  label: string
  /** Beside the label: a count, a score, a progress. */
  meta?: ReactNode
  isOpen: boolean
  /** Opens a folded section; opening one folds the other. */
  onOpen: () => void
  /** Buttons at the right end, shown only while the section is open. */
  actions?: ReactNode
}

const ROW_CLASS = 'flex h-9 w-full shrink-0 items-center gap-2 border-border px-3 text-left text-xs'

/*
  The head of a section of the review column, the same open or folded: a
  chevron, the section's icon, its name and its meta, so the two sections
  read as one accordion. The chevron turns down on the open one.
*/
export function ReviewSectionHeader({ icon: Icon, label, meta, isOpen, onOpen, actions }: ReviewSectionHeaderProps) {
  const content = (
    <>
      <ChevronRight
        className={cn('size-3.5 shrink-0 text-muted-foreground transition-transform duration-200', isOpen && 'rotate-90')}
      />
      <Icon className={cn('size-4 shrink-0', isOpen ? 'text-foreground' : 'text-muted-foreground')} />
      <span className="font-semibold text-[13px]">{label}</span>
      {meta}
    </>
  )

  if (isOpen) {
    return (
      <div className={cn(ROW_CLASS, 'border-b bg-muted/30')}>
        {content}
        {actions ? <span className="ml-auto flex items-center gap-1">{actions}</span> : null}
      </div>
    )
  }

  return (
    <button
      aria-expanded={false}
      className={cn(ROW_CLASS, 'border-t transition-colors first:border-t-0 first:border-b hover:bg-accent/50')}
      onClick={onOpen}
      type="button"
    >
      {content}
    </button>
  )
}

import type { LucideIcon } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Switch } from '@/shared/ui/switch'

export type SwitchOptionProps = {
  icon?: LucideIcon
  title: string
  description: string
  isChecked: boolean
  onCheckedChange: (isChecked: boolean) => void
  /** Paints the option in the destructive colour, for an option that erases something. */
  isDestructive?: boolean
}

/** An option of a dialog as a bordered row that toggles as a whole, its switch on the right. */
export function SwitchOption({ icon: Icon, title, description, isChecked, onCheckedChange, isDestructive = false }: SwitchOptionProps) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-start gap-3 rounded-lg border border-border px-3.5 py-3 transition-colors hover:bg-muted/40',
        isDestructive
          ? 'has-[[data-state=checked]]:border-destructive/40 has-[[data-state=checked]]:bg-destructive/6'
          : 'has-[[data-state=checked]]:border-primary/40 has-[[data-state=checked]]:bg-primary/5'
      )}
    >
      {Icon ? <Icon className={cn('mt-0.5 size-4 shrink-0', isDestructive ? 'text-destructive' : 'text-muted-foreground')} /> : null}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={cn('font-medium text-sm', isDestructive && 'text-destructive')}>{title}</span>
        <span className="text-muted-foreground text-xs leading-relaxed">{description}</span>
      </span>
      <Switch
        checked={isChecked}
        className={cn('mt-0.5', isDestructive && 'data-[state=checked]:bg-destructive')}
        onCheckedChange={onCheckedChange}
      />
    </label>
  )
}

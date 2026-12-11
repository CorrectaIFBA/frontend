import { Highlighter } from 'lucide-react'
import type { CodeMarksScope } from '@/shared/lib/solve-preferences'
import { cn } from '@/shared/lib/cn'

type CodeMarksScopeToggleProps = {
  scope: CodeMarksScope
  onChange: (scope: CodeMarksScope) => void
}

const OPTIONS: { scope: CodeMarksScope; label: string; title: string }[] = [
  { scope: 'all', label: 'Todos', title: 'Destacar no código as evidências de todos os critérios' },
  { scope: 'expanded', label: 'Abertos', title: 'Destacar no código só as evidências dos critérios abertos na lista' },
]

/** Above the reviewed code: mark the evidences of every criterion, or only of the criteria opened in the list. */
export function CodeMarksScopeToggle({ scope, onChange }: CodeMarksScopeToggleProps) {
  return (
    <div aria-label="Destaques no código" className="flex items-center gap-1.5 text-muted-foreground" role="radiogroup">
      <Highlighter aria-hidden className="size-3.5" />
      <div className="flex rounded-md bg-muted/70 p-0.5">
        {OPTIONS.map((option) => (
          <button
            aria-checked={scope === option.scope}
            className={cn(
              'rounded-[5px] px-2 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-ring',
              scope === option.scope ? 'bg-background text-foreground shadow-xs' : 'hover:text-foreground'
            )}
            key={option.scope}
            onClick={() => onChange(option.scope)}
            role="radio"
            title={option.title}
            type="button"
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

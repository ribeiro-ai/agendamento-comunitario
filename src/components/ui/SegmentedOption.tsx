import type { InputHTMLAttributes } from 'react'
import { cn } from './cn'

export interface SegmentedOptionProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> {
  label: string
  /** Figma `Show Count` + `Count`. */
  count?: number
  checked: boolean
}

/**
 * Figma `Segmented Option` (4012:5844): 36px, pad 8/16, gap 6, radius lg; label sans/sm/Medium text/neutral/secondary;
 * contador sans/xs/Semibold. Active=true: action/selection + borda border/selection + text/on/selection Semibold.
 * Semântica: `<input type="radio">` nativo (o grupo é o `Segmented Control`, Fase 3).
 */
export function SegmentedOption({ label, count, checked, className, ...props }: SegmentedOptionProps) {
  return (
    <label
      className={cn(
        'inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-transparent px-4 py-2 text-sm font-medium text-secondary transition-colors',
        'has-focus-visible:shadow-ring-focus',
        checked
          ? 'border-selection bg-action-selection font-semibold text-on-selection hover:bg-action-selection-hover'
          : 'hover:bg-action-secondary has-focus-visible:bg-base',
        className,
      )}
    >
      <input type="radio" checked={checked} className="sr-only" {...props} />
      <span>{label}</span>
      {count !== undefined && <span className={cn('text-xs font-semibold', checked ? 'text-on-selection' : 'text-muted')}>{count}</span>}
    </label>
  )
}

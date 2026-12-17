import type { InputHTMLAttributes } from 'react'
import { UI_COPY } from '../../copy/ui'
import { cn } from './cn'
import { IconBuscar, IconFechar } from './icons'

export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'> {
  value: string
  onValueChange: (value: string) => void
  /** Figma `Show Clear` — visível quando há valor. */
  onClear?: () => void
  /** Mobile: `base` (16px) — abaixo disso o iOS dá zoom na tela ao focar e não desfaz ao sair. */
  textSize?: 'sm' | 'base'
}

/**
 * Figma `Search Input` (4011:36337): 44px, pad 12, gap 8, radius lg, surface/l1 + borda 1px; ícone Buscar 18;
 * texto sans/sm (placeholder Regular text/neutral/secondary · valor Medium text/neutral/primary); Limpar 16.
 * Estados: default | hover (surface/l2, borda strong) | focus (borda brand + ring/focus) | active (com valor).
 */
export function SearchInput({ value, onValueChange, onClear, textSize = 'sm', className, placeholder = UI_COPY.search.placeholder, ...props }: SearchInputProps) {
  const filled = value.length > 0
  return (
    <div
      className={cn(
        'group flex min-h-11 items-center gap-2 rounded-lg border border-default bg-surface-l1 p-3 text-secondary transition-colors',
        'hover:border-strong hover:bg-surface-l2 hover:text-primary',
        'focus-within:border-brand focus-within:bg-surface-l1 focus-within:text-on-selection focus-within:shadow-ring-focus',
        filled && 'text-primary',
        className,
      )}
    >
      <IconBuscar className="size-4.5" />
      <input
        type="search"
        aria-label={UI_COPY.search.label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className={cn(
          'min-w-0 flex-1 bg-transparent font-medium text-primary outline-none placeholder:font-normal placeholder:text-secondary [&::-webkit-search-cancel-button]:appearance-none',
          textSize === 'base' ? 'text-base' : 'text-sm',
        )}
        {...props}
      />
      {filled && onClear && (
        <button type="button" aria-label={UI_COPY.search.clear} onClick={onClear} className="inline-flex shrink-0 rounded-full text-secondary outline-none focus-visible:shadow-ring-focus">
          <IconFechar className="size-4" />
        </button>
      )}
    </div>
  )
}

import type { ButtonHTMLAttributes } from 'react'
import { cn, FOCUS_RING } from './cn'
import type { IconComponent } from './icons'

export interface SelectOptionProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'role'> {
  label: string
  selected: boolean
  /** Figma `Show Icon` + `Icon` (instance swap). */
  icon?: IconComponent
  /** Cor do ícone (padrão text/neutral/secondary; setores usam text/sector/*). */
  iconClassName?: string
}

/**
 * Figma `Select Option` (4011:33485): 48px, pad 12, gap 12, radius sm; ícone 20 text/neutral/secondary;
 * label sans/base/Medium (selected: Semibold text/on/selection). Estados: default | hover | selected | focus.
 * Semântica: item de menu de escolha única (`menuitemradio`) dentro do `Select Menu` (Fase 3).
 */
export function SelectOption({ label, selected, icon: Icon, iconClassName = 'text-secondary', className, ...props }: SelectOptionProps) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={selected}
      className={cn(
        'flex min-h-12 w-full items-center gap-3 rounded-sm p-3 text-left text-base font-medium text-primary transition-colors',
        selected ? 'bg-action-selection font-semibold text-on-selection' : 'hover:bg-action-secondary focus-visible:bg-action-secondary',
        FOCUS_RING,
        className,
      )}
      {...props}
    >
      {Icon && <Icon className={cn('size-5', iconClassName)} />}
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </button>
  )
}

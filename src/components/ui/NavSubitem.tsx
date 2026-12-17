import type { AnchorHTMLAttributes } from 'react'
import { cn, FOCUS_RING } from './cn'
import type { IconComponent } from './icons'

export interface NavSubitemProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> {
  label: string
  icon: IconComponent
  active?: boolean
  /** Cor do ícone (padrão text/neutral/secondary; `Nav Group` aplica text/sector/*). */
  iconClassName?: string
}

/**
 * Figma `Nav Subitem` (4011:28531): 44px, pad 12/8, gap 8, radius md; ícone 16 text/neutral/secondary (fixo em todos
 * os estados) + label sans/sm/Medium. Hover: label primary. Active: action/selection + label text/on/selection Semibold.
 */
export function NavSubitem({ label, icon: Icon, active = false, iconClassName = 'text-secondary', className, ...props }: NavSubitemProps) {
  return (
    <a
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex min-h-11 w-full items-center gap-2 rounded-md px-2 py-3 text-sm font-medium text-secondary transition-colors',
        active
          ? 'bg-action-selection font-semibold text-on-selection hover:bg-action-selection-hover'
          : 'hover:bg-action-secondary hover:text-primary focus-visible:bg-base',
        FOCUS_RING,
        className,
      )}
      {...props}
    >
      <Icon className={cn('size-4', iconClassName)} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </a>
  )
}

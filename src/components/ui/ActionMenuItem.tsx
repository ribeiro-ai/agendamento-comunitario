import type { ButtonHTMLAttributes } from 'react'
import { cn, FOCUS_RING, FOCUS_RING_DESTRUCTIVE } from './cn'
import type { IconComponent } from './icons'

export interface ActionMenuItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'role'> {
  label: string
  /** Figma `Show Icon` + `Icon` (instance swap). */
  icon?: IconComponent
  tone?: 'default' | 'destructive'
}

/**
 * Figma `Action Menu Item` (4011:35988): 48px, pad 12/16, gap 12, radius lg; ícone 20 + label sans/base/Medium.
 * Estados: default | hover | focus. Tone=destructive: text/status/destructive, hover surface/status/destructive-subtle.
 */
export function ActionMenuItem({ label, icon: Icon, tone = 'default', className, ...props }: ActionMenuItemProps) {
  const destructive = tone === 'destructive'
  return (
    <button
      type="button"
      role="menuitem"
      className={cn(
        'flex min-h-12 w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-base font-medium transition-colors',
        destructive
          ? cn('text-destructive hover:bg-status-destructive-subtle focus-visible:bg-status-destructive-subtle', FOCUS_RING_DESTRUCTIVE)
          : cn('text-primary hover:bg-action-secondary focus-visible:bg-action-secondary', FOCUS_RING),
        className,
      )}
      {...props}
    >
      {Icon && <Icon className="size-5" />}
      <span className="min-w-0 flex-1">{label}</span>
    </button>
  )
}

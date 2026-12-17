import type { ComponentPropsWithRef } from 'react'
import { cn, FOCUS_RING } from './cn'
import { IconCalendario, IconCaret } from './icons'

export interface DateTriggerProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  /** Data já formatada (dd/mm/aaaa). */
  date: string
  open: boolean
}

/**
 * Figma `Date Trigger` (4012:5880): 44px mín., pad 8/16, gap 8, radius lg, borda 1px; Calendário 18 + data
 * sans/sm/Semibold + Caret 12. Estados: default | hover | focus | open (borda brand + ring/focus).
 */
export function DateTrigger({ date, open, className, ...props }: DateTriggerProps) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-lg border border-default bg-base px-4 py-2 text-sm font-semibold text-primary transition-colors',
        open ? 'border-brand shadow-ring-focus' : 'hover:border-strong hover:bg-subtle focus-visible:border-brand',
        FOCUS_RING,
        className,
      )}
      {...props}
    >
      <IconCalendario className="size-4.5 text-secondary" />
      <span>{date}</span>
      <IconCaret className="size-3 text-secondary" />
    </button>
  )
}

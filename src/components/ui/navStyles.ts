import { cn, FOCUS_RING } from './cn'

/** Classes compartilhadas com o gatilho do `Nav Group` (mesmo visual, elemento `<button>`). */
export function navItemClass(active: boolean, collapsed: boolean, className?: string): string {
  return cn(
    'flex min-h-11 items-center gap-3 rounded-lg py-2.5 text-base font-medium text-secondary transition-colors',
    collapsed ? 'size-11 justify-center px-2.5' : 'w-full px-3',
    active
      ? 'bg-action-selection font-semibold text-on-selection hover:bg-action-selection-hover'
      : 'hover:bg-action-secondary hover:text-primary focus-visible:bg-base',
    FOCUS_RING,
    className,
  )
}

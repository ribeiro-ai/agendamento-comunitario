import { forwardRef, type ButtonHTMLAttributes } from 'react'
import type { SectorSlug } from '../../config/house'
import { cn, FOCUS_RING } from './cn'
import { IconCaret, IconCaretUp, IconFiltrar, SECTOR_ICON } from './icons'
import { SECTOR_STYLE } from './sectorStyles'

export interface SelectTriggerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label: string
  open: boolean
  /** Setor selecionado: substitui o ícone Filtrar pelo ícone colorido do setor. */
  sector?: SectorSlug | null
  /** Mobile `00 — Listagem do Dia`: só o ícone Filtrar (rótulo e caret ocultos no Figma; rótulo segue acessível). */
  compact?: boolean
}

/**
 * Figma `Select Trigger` (4011:33498): pad 12/16, gap 8, radius xl, borda 1px; Filtrar/Setor 18 + label sans/base/Regular + Caret 12.
 * Estados: default | hover | focus | open (borda brand + ring/focus + Caret Up).
 */
export const SelectTrigger = forwardRef<HTMLButtonElement, SelectTriggerProps>(function SelectTrigger(
  { label, open, sector = null, compact = false, className, ...props },
  ref,
) {
  const Caret = open ? IconCaretUp : IconCaret
  const Icon = sector ? SECTOR_ICON[sector] : IconFiltrar
  const iconClass = sector ? cn('size-4.5', SECTOR_STYLE[sector].text) : 'size-4.5 text-secondary'
  return (
    <button
      ref={ref}
      type="button"
      aria-haspopup="menu"
      aria-expanded={open}
      className={cn(
        'inline-flex max-w-full items-center gap-2 rounded-xl border border-default bg-base px-4 py-3 text-base text-primary transition-colors',
        open ? 'border-brand shadow-ring-focus' : 'hover:border-strong hover:bg-subtle focus-visible:border-brand',
        FOCUS_RING,
        className,
      )}
      {...props}
    >
      <Icon className={iconClass} />
      <span className={compact ? 'sr-only' : 'min-w-0 flex-1 truncate text-left'}>{label}</span>
      {!compact && <Caret className="size-3 text-secondary" />}
    </button>
  )
})

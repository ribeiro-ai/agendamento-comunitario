import type { CalendarEventType } from '../../domain/types'
import { EVENT_COLOR } from './calendarStyles'
import { cn } from './cn'

export interface CalendarEventChipProps {
  type: CalendarEventType
  title: string
  className?: string
}

/** Figma `Calendar Event Chip` (4012:6252): pad 2/6, gap 4, radius sm, marcador 8px, título sans/xs (trunca). Não interativo. */
export function CalendarEventChip({ type, title, className }: CalendarEventChipProps) {
  const idle = type === 'sem-atividade'
  return (
    <span className={cn('flex min-w-0 items-center gap-1 rounded-sm px-1.5 py-0.5', idle ? 'bg-status-warning-subtle' : 'bg-surface-l2', className)}>
      <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', EVENT_COLOR[type])} />
      <span className={cn('min-w-0 truncate text-xs', idle ? 'font-semibold text-warning' : 'font-medium text-primary')}>{title}</span>
    </span>
  )
}

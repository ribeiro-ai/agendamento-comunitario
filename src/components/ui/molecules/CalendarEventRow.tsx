import { motion } from 'motion/react'
import { MOLECULES_COPY } from '../../../copy/molecules'
import type { CalendarEvent } from '../../../domain/types'
import { listItemMotion } from '../../../styles/motion'
import { EVENT_COLOR } from '../calendarStyles'
import { cn } from '../cn'

export interface CalendarEventRowProps {
  event: CalendarEvent
  /** Figma `Show Hoje`. */
  today?: boolean
  /** Fundo alternado (override background/neutral/subtle descrito no Figma). */
  stripe?: 'base' | 'subtle'
  /** Posição na lista: entrada em cascata (`listItemMotion`) só na montagem do item. */
  cascadeIndex?: number
  className?: string
}

/**
 * Figma `Calendar Event Row` (4011:41564): pad 16/20, gap 16; data (dia sans/lg/Semibold + semana sans/xs/Medium muted, min 48);
 * barra 4×64 da cor do Tipo; tipo sans/xs/Semibold, título sans/base/Semibold (trunca), descrição sans/sm (cresce). `<li>` + `<time>`.
 */
export function CalendarEventRow({ event, today = false, stripe = 'base', cascadeIndex, className }: CalendarEventRowProps) {
  const [year, month, day] = event.date.split('-').map(Number)
  const weekday = new Date(year, month - 1, day).getDay()
  const copy = MOLECULES_COPY.calendar
  return (
    <motion.li {...(cascadeIndex === undefined ? {} : listItemMotion(cascadeIndex))} className={cn('flex gap-4 border-b border-subtle px-5 py-4', stripe === 'base' ? 'bg-base' : 'bg-subtle', className)}>
      <time dateTime={event.date} className="flex min-w-12 flex-col items-center">
        <span className="text-lg font-semibold text-primary tabular-nums">{String(day).padStart(2, '0')}</span>
        <span className="text-xs font-medium text-muted">{MOLECULES_COPY.weekdaysShort[weekday]}</span>
      </time>
      <span aria-hidden="true" className={cn('h-16 w-1 shrink-0 rounded-full', EVENT_COLOR[event.type])} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-xs font-semibold text-secondary">{copy.eventTypeLong[event.type]}</span>
        <div className="flex min-w-0 items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-base font-semibold text-primary">{event.title}</span>
          {today && <span className="shrink-0 rounded-full bg-status-brand px-2 py-0.5 text-xs font-semibold text-on-primary">{copy.today}</span>}
        </div>
        {event.description && <p className="text-sm text-secondary">{event.description}</p>}
      </div>
    </motion.li>
  )
}

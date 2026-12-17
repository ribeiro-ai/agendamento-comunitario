import { motion } from 'motion/react'
import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../../components/ui/cn'
import { CalendarDayCell } from '../../components/ui/molecules'
import { MOLECULES_COPY } from '../../copy/molecules'
import { PAGES_COPY } from '../../copy/pages'
import type { CalendarEvent, IsoDate } from '../../domain/types'
import { blockMotion } from '../../styles/motion'
import { monthKey, monthOf, monthWeeks, type MonthRef } from './calendarGrid'

/** Altura mínima do dia no Figma (`Calendar Day Cell`): com 6 semanas desse tamanho cabendo, mostra mais dias do mês seguinte. */
const DAY_HEIGHT = 96
const FULL_WEEKS = 6

export interface CalendarMonthProps {
  month: MonthRef
  events: readonly CalendarEvent[]
  today: IsoDate
  selected: IsoDate
  /** Eventos carregados: antes disso a grade fica invisível (o mês inicial depende deles). */
  ready: boolean
  onSelect: (date: IsoDate) => void
}

/** Grade do mês: as semanas dividem toda a altura livre; em tela baixa param no mínimo do dia e a página rola. */
export function CalendarMonth({ month, events, today, selected, ready, onSelect }: CalendarMonthProps) {
  const copy = PAGES_COPY.calendario
  const areaRef = useRef<HTMLDivElement>(null)
  const [roomy, setRoomy] = useState(false)
  useLayoutEffect(() => {
    const area = areaRef.current
    if (!area) return
    const measure = () => setRoomy(area.clientHeight >= DAY_HEIGHT * FULL_WEEKS)
    measure()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    observer?.observe(area)
    return () => observer?.disconnect()
  }, [])

  return (
    <>
      <div aria-hidden="true" className="grid grid-cols-7 border-b border-subtle bg-surface-l2">
        {MOLECULES_COPY.weekdaysShort.map((day) => (
          <span key={day} className="px-3 py-2 text-xs font-semibold text-muted">
            {day}
          </span>
        ))}
      </div>
      <div ref={areaRef} className="flex shrink-0 grow flex-col">
        {/* Semanas entram em sequência ao abrir, trocar de mês ou voltar da Lista. */}
        <div key={ready ? monthKey(month) : 'loading'} className={cn('flex grow flex-col', !ready && 'invisible')}>
          {monthWeeks(month, roomy ? FULL_WEEKS : 0).map((week, index) => (
            <motion.div key={week[0].iso} {...blockMotion(index)} className="grid grow grid-cols-7">
              {week.map((cell) => (
                <CalendarDayCell
                  key={cell.iso}
                  day={cell.day}
                  label={copy.dayLabel(cell.day, copy.months[monthOf(cell.iso).month], monthOf(cell.iso).year)}
                  events={cell.outside ? [] : events.filter((event) => event.date === cell.iso)}
                  outside={cell.outside}
                  today={cell.iso === today}
                  selected={cell.iso === selected}
                  onClick={() => onSelect(cell.iso)}
                />
              ))}
            </motion.div>
          ))}
        </div>
      </div>
    </>
  )
}

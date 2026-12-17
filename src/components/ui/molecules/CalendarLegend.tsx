import { UI_COPY } from '../../../copy/ui'
import { MOLECULES_COPY } from '../../../copy/molecules'
import type { CalendarEventType } from '../../../domain/types'
import { EVENT_COLOR } from '../calendarStyles'
import { cn } from '../cn'

const TYPES: CalendarEventType[] = ['hospital', 'mutirao', 'oficina', 'sem-atividade']

/** Figma `Calendar Legend` (4011:41443): pad 12/20, gap 16, quebra linha; borda superior border/subtle; marcador 8 + rótulo sans/xs/Medium secondary (gap 6). */
export function CalendarLegend({ className }: { className?: string }) {
  return (
    <ul aria-label={MOLECULES_COPY.calendar.legendLabel} className={cn('flex flex-wrap items-center gap-4 border-t border-subtle bg-base px-5 py-3', className)}>
      {TYPES.map((type) => (
        <li key={type} className="flex items-center gap-1.5 text-xs font-medium text-secondary">
          <span aria-hidden="true" className={cn('size-2 rounded-full', EVENT_COLOR[type])} />
          {UI_COPY.calendarEventType[type]}
        </li>
      ))}
    </ul>
  )
}

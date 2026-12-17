import { MOLECULES_COPY } from '../../../copy/molecules'
import { cn } from '../cn'
import { IconButtonNav } from '../IconButton'
import { SegmentedControl } from './SegmentedControl'

export type CalendarView = 'month' | 'list'

export interface CalendarToolbarProps {
  /** Figma `Mês` (ex.: "Fevereiro 2027"). */
  monthLabel: string
  /** Figma `Data` — "Hoje" no dia atual ou DD/MM. */
  dateLabel: string
  /** ISO da data ativa (`<time dateTime>`). */
  dateTime: string
  onPrevious: () => void
  onNext: () => void
  previousDisabled?: boolean
  nextDisabled?: boolean
  view: CalendarView
  onViewChange: (view: CalendarView) => void
  className?: string
}

/**
 * Figma `Calendar Toolbar` (4011:41405): pad 12/20, gap 8, surface/l1 + borda inferior border/subtle.
 * Setas navegam entre datas com eventos; visor é `<time aria-live="polite">` (não é botão); h2 do mês sans/lg/Semibold centralizado.
 */
export function CalendarToolbar(props: CalendarToolbarProps) {
  const { monthLabel, dateLabel, dateTime, onPrevious, onNext, previousDisabled, nextDisabled, view, onViewChange, className } = props
  const copy = MOLECULES_COPY.calendar
  return (
    <div className={cn('flex items-center gap-2 border-b border-subtle bg-surface-l1 px-5 py-3', className)}>
      <div className="flex items-center gap-2">
        <IconButtonNav label={copy.previousEvent} direction="previous" onClick={onPrevious} disabled={previousDisabled} />
        <time
          dateTime={dateTime}
          aria-live="polite"
          className="inline-flex min-h-11 min-w-24 items-center justify-center rounded-lg border border-default bg-base px-6 py-3 text-sm font-semibold text-primary"
        >
          {dateLabel}
        </time>
        <IconButtonNav label={copy.nextEvent} direction="next" onClick={onNext} disabled={nextDisabled} />
      </div>
      <h2 className="min-w-0 flex-1 text-center text-lg font-semibold text-primary">{monthLabel}</h2>
      <SegmentedControl
        legend={copy.viewLegend}
        name="calendar-view"
        options={[
          { value: 'month', label: copy.month },
          { value: 'list', label: copy.list },
        ]}
        value={view}
        onChange={onViewChange}
      />
    </div>
  )
}

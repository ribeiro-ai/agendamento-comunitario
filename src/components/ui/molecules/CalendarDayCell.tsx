import type { ButtonHTMLAttributes } from 'react'
import { MOLECULES_COPY } from '../../../copy/molecules'
import type { CalendarEventType } from '../../../domain/types'
import { CalendarEventChip } from '../CalendarEventChip'
import { cn, FOCUS_RING } from '../cn'

export interface CalendarDayCellProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  day: number
  /** Nome acessível completo da data (ex.: "18 de fevereiro de 2027"). */
  label: string
  events: readonly { id: string; type: CalendarEventType; title: string }[]
  today?: boolean
  selected?: boolean
  /** Dia de outro mês (State=outside): sem eventos. */
  outside?: boolean
}

/** [DADO AUSENTE]: quantos chips cabem antes do "+N mais" — Figma mostra 1 slot; adotado 2 (cabe na altura mínima de 96). */
const MAX_VISIBLE = 2

/**
 * Figma `Calendar Day Cell` (4012:6298): pad 8, gap 4, min 72 (Figma 96; reduzido para o mês caber em tela baixa, cresce com a altura livre), surface/l1, bordas direita/inferior border/subtle; número 28 circular sans/sm/Semibold.
 * today: número action/primary · selected: action/selection + border/selection · outside: número text/disabled + background/neutral/subtle (pedido do usuário 2026-12-15; Figma = muted) · hover: surface/l2 · focus: ring.
 */
export function CalendarDayCell({ day, label, events, today = false, selected = false, outside = false, className, ...props }: CalendarDayCellProps) {
  const visible = outside ? [] : events.slice(0, MAX_VISIBLE)
  const hidden = outside ? 0 : events.length - visible.length
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      aria-current={today ? 'date' : undefined}
      className={cn(
        'flex h-full min-h-18 w-full min-w-0 flex-col gap-1 border-r border-b p-2 text-left transition-colors',
        selected ? 'border border-selection bg-action-selection' : outside
            ? 'border-subtle bg-subtle hover:bg-surface-l2'
            : 'border-subtle bg-surface-l1 hover:bg-surface-l2',
        FOCUS_RING,
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          'inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums',
          today ? 'bg-action-primary text-on-primary' : selected ? 'text-on-selection' : outside ? 'text-disabled' : 'text-primary',
        )}
      >
        {day}
      </span>
      {visible.length > 0 && (
        <span className="flex w-full flex-col gap-0.5">
          {visible.map((event) => (
            <CalendarEventChip key={event.id} type={event.type} title={event.title} />
          ))}
        </span>
      )}
      {hidden > 0 && <span className="text-xs font-medium text-secondary">{MOLECULES_COPY.calendar.more(hidden)}</span>}
    </button>
  )
}

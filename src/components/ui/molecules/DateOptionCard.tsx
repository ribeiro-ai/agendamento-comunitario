import type { InputHTMLAttributes } from 'react'
import { MOLECULES_COPY } from '../../../copy/molecules'
import type { IsoDate } from '../../../domain/types'
import { formatDateBR } from '../../../domain/validation'
import { cn } from '../cn'

export interface DateOptionCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children' | 'value'> {
  date: IsoDate
  checked: boolean
}

/**
 * Figma `Date Option Card` (4011:40678): 110×96, radius lg; faixa do mês (pad 4/8, sans/sm/Semibold) + dia sans/4xl.
 * selected: action/selection + borda 2px brand, mês action/primary + text/neutral/inverse, dia Bold · default: base + border/strong, mês muted
 * · focus: borda brand + ring · disabled: border/default + text/neutral/disabled. Figma pede `role="radio"` → rádio nativo.
 * Dia selecionado no Figma usa `action/primary/default` (token de fundo) como cor de texto → aplicado `text-on-selection`.
 */
export function DateOptionCard({ date, checked, disabled, className, ...props }: DateOptionCardProps) {
  const [, month, day] = date.split('-').map(Number)
  return (
    <label
      className={cn(
        'flex h-24 min-w-0 flex-1 cursor-pointer flex-col overflow-hidden rounded-lg transition-colors has-focus-visible:shadow-ring-focus',
        checked ? 'border-2 border-brand bg-action-selection' : 'border bg-base has-focus-visible:border-brand',
        !checked && (disabled ? 'cursor-not-allowed border-default' : 'border-strong'),
        className,
      )}
    >
      <input type="radio" value={date} checked={checked} disabled={disabled} aria-label={formatDateBR(date)} className="sr-only" {...props} />
      <span
        aria-hidden="true"
        className={cn(
          'px-2 py-1 text-center text-sm font-semibold',
          checked ? 'bg-action-primary text-inverse' : cn('bg-muted', disabled ? 'text-disabled' : 'text-secondary'),
        )}
      >
        {MOLECULES_COPY.monthsShort[month - 1]}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'flex flex-1 items-center justify-center text-4xl tabular-nums',
          checked ? 'font-bold text-on-selection' : cn('font-medium', disabled ? 'text-disabled' : 'text-primary'),
        )}
      >
        {String(day).padStart(2, '0')}
      </span>
    </label>
  )
}

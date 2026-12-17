import { motion, useReducedMotion } from 'motion/react'
import { MOLECULES_COPY } from '../../../copy/molecules'
import type { DateSlot, IsoDate } from '../../../domain/types'
import { dateCardTransition } from '../../../styles/motion'
import { cn } from '../cn'
import { DateOptionCard } from './DateOptionCard'

export interface DateSelectorGroupProps {
  name: string
  /** Até 3 datas por linha (Figma). */
  slots: readonly DateSlot[]
  value: IsoDate | null
  onChange: (date: IsoDate) => void
  /** Tablet/Desktop: "Datas disponíveis para o setor" (4014:13169) no lugar do título Mobile. */
  legend?: string
  /** Mobile 3 por linha · Tablet/Desktop 6 (uma linha). */
  columns?: 3 | 6
  /** Troca de valor (ex.: setor) replays a cascata horizontal dos cards. */
  animationKey?: string | null
  className?: string
}

/**
 * Figma `Date Selector Group` (4035:43931): título sans/lg/Semibold + linha de `Date Option Card` (gap 12). `<fieldset>`/`<legend>`.
 * Cards entram da esquerda para a direita (fade + `x: -10 → 0`, `dateCardTransition`); imediatos com reduced motion.
 * [DADO AUSENTE]: Figma sem protótipo para a entrada das datas.
 */
export function DateSelectorGroup({ name, slots, value, onChange, legend = MOLECULES_COPY.dateSelector.title, columns = 3, animationKey = null, className }: DateSelectorGroupProps) {
  const reduce = useReducedMotion()
  return (
    <fieldset className={cn('flex flex-col gap-3', className)}>
      <legend className="mb-3 text-lg font-semibold text-primary">{legend}</legend>
      <div className={cn('grid gap-3', columns === 6 ? 'grid-cols-3 lg:grid-cols-6' : 'grid-cols-3')}>
        {slots.map((slot, index) => (
          <motion.div
            key={`${animationKey ?? ''}-${slot.date}`}
            className="flex min-w-0"
            initial={reduce ? false : { opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={dateCardTransition(index)}
          >
            <DateOptionCard name={name} date={slot.date} checked={slot.date === value} disabled={!slot.available} onChange={() => onChange(slot.date)} />
          </motion.div>
        ))}
      </div>
    </fieldset>
  )
}

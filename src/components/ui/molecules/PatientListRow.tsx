import { AnimatePresence, motion } from 'motion/react'
import { useId } from 'react'
import { MOLECULES_COPY } from '../../../copy/molecules'
import { ACCORDION_VARIANTS, listItemMotion } from '../../../styles/motion'
import { AttendanceBadge } from '../AttendanceBadge'
import { cn, FOCUS_RING } from '../cn'
import { IconCaret } from '../icons'
import { PatientRowDetails, type PatientRowDetailsProps } from './PatientRowDetails'

export interface PatientListRowProps extends PatientRowDetailsProps {
  name: string
  checkedIn?: boolean
  stripe?: 'base' | 'subtle'
  expanded: boolean
  onExpandedChange: (expanded: boolean) => void
  /** Só quando o check-in rápido está disponível hoje; define também a borda do badge. */
  onQuickCheckIn?: () => void
  /** Só quando o check-in de hoje já foi confirmado e pode ser desfeito direto no badge. */
  onUndoCheckIn?: () => void
  /** Subtítulo exibido apenas na linha recolhida (padrão: `maskedPhone`). */
  subtitle?: string
  /** Posição na lista: entrada em cascata (`listItemMotion`) só na montagem do item. */
  cascadeIndex?: number
  className?: string
}

/**
 * Figma `Patient List Row` (4011:33303): `<li>` pad 12/20, gap 16, borda inferior border/subtle, Stripe base|subtle.
 * Fechada: Attendance Badge md + nome sans/base/Semibold + subtítulo sans/sm muted (truncam) + `Icon Button / Expandir` (visual).
 * Expandida: pad 24/20, action/selection + border/selection; topo (gap 20) badge lg + "Nome" sans/sm + nome sans/2xl/Semibold; detalhes com `ACCORDION_VARIANTS`.
 * Interação: toda a área do cabeçalho (nome, espaço vazio e o círculo com caret) é um único `<button aria-expanded>`;
 * o check-in rápido (ícone do setor sem borda → Fast check-in 4014:15235) é um botão irmão à esquerda e não expande a linha.
 */
export function PatientListRow({ name, checkedIn = false, stripe = 'base', expanded, onExpandedChange, onQuickCheckIn, onUndoCheckIn, subtitle, cascadeIndex, className, ...details }: PatientListRowProps) {
  const detailsId = useId()
  const copy = MOLECULES_COPY.patientRow
  const quickCheckIn = Boolean(details.sector && !checkedIn && onQuickCheckIn)
  const quickUndo = Boolean(details.sector && checkedIn && onUndoCheckIn)
  const badgeAction = quickCheckIn ? onQuickCheckIn : quickUndo ? onUndoCheckIn : undefined
  const badge = <AttendanceBadge sector={details.sector} checkedIn={checkedIn} checkInAvailable={quickCheckIn} size={expanded ? 'lg' : 'md'} />
  return (
    <motion.li
      {...(cascadeIndex === undefined ? {} : listItemMotion(cascadeIndex))}
      className={cn(
        'flex flex-col border-b px-5 transition-colors',
        expanded ? 'border-selection bg-action-selection py-6' : cn('border-subtle py-3', stripe === 'base' ? 'bg-base' : 'bg-subtle'),
        className,
      )}
    >
      <div className={cn('flex items-center', expanded ? 'gap-5' : 'gap-4')}>
        {badgeAction && (
          <button
            type="button"
            aria-label={quickUndo ? copy.undoCheckIn(name) : copy.checkIn(name)}
            data-quick-check-in={quickCheckIn ? '' : undefined}
            data-quick-undo={quickUndo ? '' : undefined}
            onClick={(event) => {
              event.stopPropagation()
              badgeAction()
            }}
            className={cn('inline-flex shrink-0 cursor-pointer rounded-full transition-[transform,box-shadow] hover:scale-105 hover:shadow-md active:scale-95', FOCUS_RING)}
          >
            {badge}
          </button>
        )}
        <button
          type="button"
          aria-label={expanded ? copy.collapse(name) : copy.expand(name)}
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => onExpandedChange(!expanded)}
          className={cn('group flex min-w-0 flex-1 cursor-pointer items-center rounded-lg text-left', expanded ? 'gap-5' : 'gap-4', FOCUS_RING)}
        >
          {!badgeAction && badge}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            {expanded ? (
              <>
                <span className="text-sm text-secondary">{copy.nameLabel}</span>
                <span className="truncate text-2xl font-semibold text-primary">{name}</span>
              </>
            ) : (
              <>
                <span className="truncate text-base font-semibold text-primary">{name}</span>
                <span className="truncate text-sm text-muted">{subtitle ?? details.maskedPhone}</span>
              </>
            )}
          </span>
          {/* Figma `Icon Button / Expandir` (4011:33249): alvo 44×44, superfície 36×36 — aqui só visual (o botão é a fileira). */}
          <span aria-hidden="true" className="inline-flex size-11 shrink-0 items-center justify-center">
            <span className="inline-flex size-9 items-center justify-center rounded-full border border-default bg-base text-secondary transition-colors group-hover:border-strong group-hover:bg-subtle">
              <IconCaret className={cn('size-3 transition-transform', expanded && 'rotate-180')} />
            </span>
          </span>
        </button>
      </div>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div key="details" id={detailsId} variants={ACCORDION_VARIANTS} initial="collapsed" animate="expanded" exit="collapsed">
            <PatientRowDetails {...details} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  )
}

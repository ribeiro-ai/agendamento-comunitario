import { motion } from 'motion/react'
import type { SectorSlug } from '../../../config/house'
import { MOLECULES_COPY } from '../../../copy/molecules'
import { listItemMotion } from '../../../styles/motion'
import { AttendanceBadge } from '../AttendanceBadge'
import { cn, FOCUS_RING } from '../cn'

export interface PatientListRowMobileProps {
  name: string
  maskedPhone: string
  sector: SectorSlug | null
  checkedIn?: boolean
  stripe?: 'base' | 'subtle'
  /** Figma: "toque no badge confirma presença". Sem handler, o badge é só leitura. */
  onCheckIn?: () => void
  /** Com check-in feito: toque no badge abre "Desfazer check-in". */
  onUndoCheckIn?: () => void
  /** Figma `Mostrar badge`. */
  showBadge?: boolean
  /** Posição na lista: entrada em cascata (`listItemMotion`) só na montagem do item. */
  cascadeIndex?: number
  className?: string
}

/** Figma `Patient List Row — Mobile` (4035:42755): `<li>` pad 12/20, gap 16; nome sans/base/Semibold + subtítulo sans/sm muted; Attendance Badge lg. */
export function PatientListRowMobile({ name, maskedPhone, sector, checkedIn = false, stripe = 'base', onCheckIn, onUndoCheckIn, showBadge = true, cascadeIndex, className }: PatientListRowMobileProps) {
  const available = Boolean(sector && onCheckIn && !checkedIn)
  const onBadge = available ? onCheckIn : checkedIn ? onUndoCheckIn : undefined
  const badge = <AttendanceBadge sector={sector} checkedIn={checkedIn} checkInAvailable={available} size="lg" />
  return (
    <motion.li
      {...(cascadeIndex === undefined ? {} : listItemMotion(cascadeIndex))}
      className={cn('flex items-center gap-4 border-b border-subtle px-5 py-3', stripe === 'base' ? 'bg-base' : 'bg-subtle', className)}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="line-clamp-2 text-base font-semibold text-primary">{name}</span>
        <span className="truncate text-sm text-muted">{maskedPhone}</span>
      </div>
      {showBadge &&
        (onBadge ? (
          <button type="button" aria-label={checkedIn ? MOLECULES_COPY.patientRow.undoCheckIn(name) : MOLECULES_COPY.patientRow.checkIn(name)} onClick={onBadge} className={cn('rounded-full', FOCUS_RING)}>
            {badge}
          </button>
        ) : (
          badge
        ))}
    </motion.li>
  )
}

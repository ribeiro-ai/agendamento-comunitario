import { getSector, type SectorSlug } from '../../config/house'
import { UI_COPY } from '../../copy/ui'
import { cn } from './cn'
import { IconUsuario, SECTOR_ICON } from './icons'
import { SECTOR_STYLE } from './sectorStyles'

export interface AttendanceBadgeProps {
  /** `null` = Figma Sector="Sem agendamento". */
  sector: SectorSlug | null
  checkedIn?: boolean
  /** Check-in rápido disponível (agendamento do dia, sem check-in): única condição que mostra a borda do setor. */
  checkInAvailable?: boolean
  size?: 'md' | 'lg'
  className?: string
}

/**
 * Figma `Attendance Badge` (4011:33240): círculo 40|44px, ícone 18|20px.
 * Borda 1px do setor só quando o check-in rápido está disponível (`checkInAvailable`); check-in feito ou agendamento
 * de outra data = sem borda (regra invertida em relação ao Figma CheckedIn=true, decisão do usuário 2026-12-14).
 */
export function AttendanceBadge({ sector, checkedIn = false, checkInAvailable = false, size = 'md', className }: AttendanceBadgeProps) {
  const box = size === 'md' ? 'size-10' : 'size-11'
  const icon = size === 'md' ? 'size-4.5' : 'size-5'
  if (!sector) {
    return (
      <span className={cn('inline-flex shrink-0 items-center justify-center rounded-full bg-muted text-muted', box, className)}>
        <IconUsuario className={icon} />
        <span className="sr-only">{UI_COPY.attendance.noBooking}</span>
      </span>
    )
  }
  const style = SECTOR_STYLE[sector]
  const Icon = SECTOR_ICON[sector]
  const { label } = getSector(sector)
  return (
    <span
      data-checked-in={checkedIn || undefined}
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full', box, style.surface, style.text, checkInAvailable && !checkedIn && cn('border', style.border), className)}
    >
      <Icon className={icon} />
      <span className="sr-only">{checkedIn ? UI_COPY.attendance.checkedIn(label) : UI_COPY.attendance.scheduled(label)}</span>
    </span>
  )
}

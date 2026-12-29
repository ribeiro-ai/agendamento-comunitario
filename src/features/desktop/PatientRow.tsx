import { createPortal } from 'react-dom'
import { IconButtonMore } from '../../components/ui/IconButton'
import { useFloatingMenu } from '../../components/ui/useFloatingMenu'
import { PatientListRow, RowActionMenu, type RowMenuAction } from '../../components/ui/molecules'
import { MOLECULES_COPY } from '../../copy/molecules'
import type { PatientListItem } from '../../domain/types'
import { formatDateBR, maskIdentifierSummary } from '../../domain/validation'

export interface PatientRowProps {
  item: PatientListItem
  serviceDay: string
  stripe: 'base' | 'subtle'
  expanded: boolean
  onExpandedChange: (expanded: boolean) => void
  onAction: (action: RowMenuAction | 'new-booking' | 'undo-check-in', item: PatientListItem) => void
  /** Setores — Setor aberto: subtítulo = motivo do atendimento (4014:15531). */
  subtitle?: 'phone' | 'theme'
  /** Posição na lista (cascata de entrada). */
  index?: number
}

/**
 * Linha da tabela Tablet/Desktop: `Patient List Row` + `Icon Button / Mais opções` + `Row Action Menu` (em portal para não ser cortado pelo accordion).
 * Matriz do menu conforme o Figma (`4014:15260`, `4014:15277`, `4014:15294`):
 * - Com agendamento no dia sem check-in: check-in, editar, reagendar, cancelar.
 * - Com agendamento em outra data ou já com check-in: editar, reagendar, cancelar.
 * - Sem agendamento ativo: editar, agendar.
 */
export function PatientRow({ item, serviceDay, stripe, expanded, onExpandedChange, onAction, subtitle = 'phone', index }: PatientRowProps) {
  const menu = useFloatingMenu({ estimatedHeight: 230 })
  const { patient, activeBooking: booking } = item
  // Regra única: check-in só para agendamento do dia ainda sem check-in — vale para o avatar (borda + clique) e para o menu.
  const canCheckIn = Boolean(booking && booking.date === serviceDay && !booking.checkedInAt)
  const canUndoCheckIn = Boolean(booking && booking.date === serviceDay && booking.checkedInAt)
  const actions: RowMenuAction[] = booking
    ? [...(canCheckIn ? (['check-in'] as const) : []), 'edit-patient', 'reschedule', 'cancel-booking']
    : ['edit-patient', 'new-booking']
  const warning = booking && booking.date !== serviceDay ? MOLECULES_COPY.patientRow.bookingDateWarning(formatDateBR(booking.date)) : null

  return (
    <PatientListRow
      name={patient.fullName}
      checkedIn={Boolean(booking?.checkedInAt)}
      stripe={stripe}
      cascadeIndex={index}
      expanded={expanded}
      onExpandedChange={onExpandedChange}
      onQuickCheckIn={canCheckIn ? () => onAction('check-in', item) : undefined}
      onUndoCheckIn={canUndoCheckIn ? () => onAction('undo-check-in', item) : undefined}
      maskedPhone={maskIdentifierSummary(patient.phoneLast4, patient.contactKind)}
      subtitle={subtitle === 'theme' && booking?.theme ? booking.theme : undefined}
      birthDate={formatDateBR(patient.birthDate)}
      sector={booking?.sector ?? null}
      theme={booking?.theme ?? null}
      warning={warning}
      onSchedule={booking ? undefined : () => onAction('new-booking', item)}
      actions={
        <div>
          <IconButtonMore ref={menu.triggerRef} label={MOLECULES_COPY.patientRow.more(patient.fullName)} open={menu.open} onClick={menu.toggle} />
          {menu.open &&
            createPortal(
              <div ref={menu.menuRef} className="fixed z-50" style={menu.menuStyle}>
                <RowActionMenu
                  actions={actions}
                  onAction={(action) => {
                    menu.close()
                    onAction(action, item)
                  }}
                  onClose={menu.close}
                />
              </div>,
              document.body,
            )}
        </div>
      }
    />
  )
}

import { MOLECULES_COPY } from '../../../copy/molecules'
import type { PatientAction } from '../../../domain/types'
import { ActionMenuItem } from '../ActionMenuItem'
import { cn } from '../cn'
import { IconCalendarPlus, IconCancelarAgendamento, IconEditarCadastro, IconFazerCheckIn, IconReagendar, type IconComponent } from '../icons'
import { useMenuKeyboard } from '../useMenuKeyboard'

export type RowMenuAction = PatientAction

const ICON: Record<RowMenuAction, IconComponent> = {
  'check-in': IconFazerCheckIn,
  'edit-patient': IconEditarCadastro,
  'new-booking': IconCalendarPlus,
  reschedule: IconReagendar,
  'cancel-booking': IconCancelarAgendamento,
}

export interface RowActionMenuProps {
  /** Ordem do Figma; filtrar conforme o estado do agendamento. */
  actions?: readonly RowMenuAction[]
  onAction: (action: RowMenuAction) => void
  onClose?: () => void
  className?: string
}

/** Figma `Row Action Menu` (4011:35882): pad 4, gap 4, 256px, radius xl, background/neutral/base + border/default + shadow/lg; `<div role="menu">`. */
export function RowActionMenu({ actions = ['check-in', 'edit-patient', 'reschedule', 'cancel-booking'], onAction, onClose, className }: RowActionMenuProps) {
  const { ref, onKeyDown } = useMenuKeyboard<HTMLDivElement>(onClose)
  return (
    <div
      ref={ref}
      role="menu"
      tabIndex={-1}
      aria-label={MOLECULES_COPY.rowActionMenu.label}
      onKeyDown={onKeyDown}
      className={cn('flex w-64 flex-col gap-1 rounded-xl border border-default bg-base p-1 shadow-lg', className)}
    >
      {actions.map((action) => (
        <ActionMenuItem
          key={action}
          tabIndex={-1}
          label={MOLECULES_COPY.rowActionMenu[action]}
          icon={ICON[action]}
          tone={action === 'cancel-booking' ? 'destructive' : 'default'}
          onClick={() => onAction(action)}
        />
      ))}
    </div>
  )
}

import { useState } from 'react'
import { useAppState } from '../../app/appState'
import type { Route } from '../../app/route'
import { useTiming } from '../../app/timing'
import { Button } from '../../components/ui/Button'
import { IconCheck, IconVoltar } from '../../components/ui/icons'
import type { RowMenuAction } from '../../components/ui/molecules'
import { DialogLayer, MODAL_CARD, ModalConfirm } from '../../components/ui/organisms'
import { FLOWS_COPY } from '../../copy/flows'
import { PAGES_COPY } from '../../copy/pages'
import { withMinDuration } from '../../domain/async'
import type { PatientListItem } from '../../domain/types'
import { formatDateBR } from '../../domain/validation'
import { useServices } from '../../services'

type Pending = { kind: 'check-in' | 'undo-check-in' | 'cancel'; item: PatientListItem } | null

/**
 * Ações do `Row Action Menu` (Busca/Assistência/Home): check-in abre `Modal — Confirmação` (4014:15240);
 * editar/reagendar/agendar abrem o formulário `Agendar`; cancelar pede confirmação (reuso do Mobile 04).
 * [DADO AUSENTE]: "Editar cadastro" Tablet/Desktop sem tela própria — abre o formulário com a ficha preenchida (ação "Salvar").
 */
export function usePatientActions(navigate: (route: Route) => void) {
  const services = useServices()
  const timing = useTiming()
  const { touch } = useAppState()
  const [pending, setPending] = useState<Pending>(null)
  const [busy, setBusy] = useState(false)
  /** Falha da última tentativa; limpa ao abrir, fechar ou tentar de novo. */
  const [error, setError] = useState(false)
  const open = (next: Pending) => {
    setError(false)
    setPending(next)
  }
  const close = () => open(null)

  const run = async (task: () => Promise<unknown>) => {
    setBusy(true)
    setError(false)
    try {
      await withMinDuration(task(), timing.minButtonActionMs)
      touch()
      close()
    } catch {
      // [DADO AUSENTE]: tela de erro no Tablet/Desktop — o modal permanece aberto com mensagem `role="alert"`.
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  const onAction = (action: RowMenuAction | 'new-booking' | 'undo-check-in', item: PatientListItem) => {
    if (action === 'check-in') open({ kind: 'check-in', item })
    else if (action === 'undo-check-in') open({ kind: 'undo-check-in', item })
    else if (action === 'cancel-booking') open({ kind: 'cancel', item })
    else if (action === 'edit-patient') navigate({ name: 'agendar', patientId: item.patient.id, edit: true })
    else if (action === 'reschedule') navigate({ name: 'agendar', patientId: item.patient.id, reschedule: true })
    else navigate({ name: 'agendar', patientId: item.patient.id })
  }

  const booking = pending?.item.activeBooking ?? null
  const copy = PAGES_COPY.cancel
  const undoCopy = FLOWS_COPY.undoCheckIn
  const dialogs = (
    <>
      <ModalConfirm
        open={pending?.kind === 'check-in' && booking !== null}
        name={pending?.item.patient.fullName ?? ''}
        sector={booking?.sector ?? 'bem-estar'}
        date={booking ? formatDateBR(booking.date) : ''}
        busy={busy}
        error={error ? FLOWS_COPY.checkIn.error : null}
        onCancel={close}
        onConfirm={() => booking && run(() => services.dayList.checkIn(booking.id))}
      />
      <DialogLayer open={pending?.kind === 'undo-check-in' && booking !== null} onClose={close} describedBy className={MODAL_CARD}>
        {({ titleId, descriptionId }) => (
          <>
            <div className="flex flex-col gap-2">
              <h2 id={titleId} className="text-lg font-semibold text-primary">
                {undoCopy.title}
              </h2>
              <p id={descriptionId} className="text-sm text-secondary">
                {undoCopy.description}
              </p>
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {undoCopy.error}
              </p>
            )}
            <div className="flex items-center justify-end gap-4">
              <Button variant="secondary" icon={IconVoltar} onClick={close}>
                {undoCopy.back}
              </Button>
              <Button variant="destructive" icon={IconCheck} disabled={busy} onClick={() => booking && run(() => services.dayList.undoCheckIn(booking.id))} data-autofocus>
                {undoCopy.confirm}
              </Button>
            </div>
          </>
        )}
      </DialogLayer>
      <DialogLayer open={pending?.kind === 'cancel' && booking !== null} onClose={close} describedBy className={MODAL_CARD}>
        {({ titleId, descriptionId }) => (
          <>
            <div className="flex flex-col gap-2">
              <h2 id={titleId} className="text-lg font-semibold text-primary">
                {copy.title}
              </h2>
              <p id={descriptionId} className="text-sm text-secondary">
                {copy.description(pending?.item.patient.fullName ?? '')}
              </p>
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {copy.error}
              </p>
            )}
            {/* Ações à direita, como `Modal — Confirmação`/`Descartar` (primaryAxisAlignItems MAX). */}
            <div className="flex items-center justify-end gap-4">
              <Button variant="secondary" icon={IconVoltar} onClick={close}>
                {copy.back}
              </Button>
              <Button variant="destructive" icon={IconCheck} disabled={busy} onClick={() => booking && run(() => services.bookings.cancel(booking.id))} data-autofocus>
                {copy.confirm}
              </Button>
            </div>
          </>
        )}
      </DialogLayer>
    </>
  )
  return { onAction, dialogs }
}

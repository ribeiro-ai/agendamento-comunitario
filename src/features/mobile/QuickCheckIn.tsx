import { useEffect, useRef, useState } from 'react'
import { useAppState } from '../../app/appState'
import { useTiming } from '../../app/timing'
import { Button } from '../../components/ui/Button'
import { IconCancelarAgendamento, IconFazerCheckIn, IconVoltar } from '../../components/ui/icons'
import { AppointmentSummaryCard } from '../../components/ui/molecules'
import { DialogLayer, MOBILE_DIALOG } from '../../components/ui/organisms'
import { FLOWS_COPY } from '../../copy/flows'
import { withMinDuration } from '../../domain/async'
import type { PatientListItem } from '../../domain/types'
import { useServices } from '../../services'
import { FlowHeading, StackedActions } from './flowParts'
import { OutcomeStep } from './ResultSteps'

export interface QuickCheckInTarget {
  /** check-in = confirmar presença · undo = desfazer um check-in já feito. */
  kind: 'check-in' | 'undo'
  item: PatientListItem
}

/**
 * Figma `00b — Listagem · Check-in Rápido` (4035:42998): toque no badge abre a confirmação com resumo Variant=Tema.
 * Sucesso: mesmo conteúdo de `02b — Confirmação` ("Check-in confirmado", 4033:42254) dentro do diálogo.
 * [DADO AUSENTE]: tela de erro do check-in rápido — em falha, o diálogo permanece aberto com mensagem `role="alert"`.
 * [DADO AUSENTE]: "Desfazer check-in" sem tela no Figma — pedido do usuário (2026-12-15); reusa este diálogo com `Button` Destructive.
 */
export function QuickCheckIn({ target, onClose }: { target: QuickCheckInTarget | null; onClose: () => void }) {
  const services = useServices()
  const timing = useTiming()
  const { touch } = useAppState()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const [done, setDone] = useState(false)
  const doneRef = useRef<HTMLDivElement>(null)
  /** O botão focado some ao concluir: o foco vai para o título do sucesso (leitor de tela anuncia). */
  useEffect(() => {
    if (done) doneRef.current?.querySelector<HTMLElement>('[data-flow-title]')?.focus()
  }, [done])
  const close = () => {
    setError(false)
    setDone(false)
    onClose()
  }
  const item = target?.item ?? null
  const booking = item?.activeBooking ?? null
  const undo = target?.kind === 'undo'
  const copy = undo ? FLOWS_COPY.undoCheckIn : FLOWS_COPY.checkIn
  const confirm = async () => {
    if (!booking) return
    setBusy(true)
    setError(false)
    try {
      await withMinDuration(undo ? services.dayList.undoCheckIn(booking.id) : services.dayList.checkIn(booking.id), timing.minButtonActionMs)
      touch()
      setDone(true)
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }
  const summary = item && booking && (
    <AppointmentSummaryCard name={item.patient.fullName} sector={booking.sector} detail={booking.theme ? { kind: 'theme', value: booking.theme } : null} />
  )
  return (
    <DialogLayer open={Boolean(item && booking)} onClose={close} describedBy={!done} className={MOBILE_DIALOG}>
      {({ titleId, descriptionId }) =>
        done ? (
          <div ref={doneRef}>
            <OutcomeStep
              titleId={titleId}
              tone="positive"
              title={undo ? FLOWS_COPY.undoCheckIn.done : FLOWS_COPY.done.checkedIn}
              actions={
                <Button icon={IconVoltar} onClick={close}>
                  {FLOWS_COPY.active.backToList}
                </Button>
              }
            >
              {summary}
            </OutcomeStep>
          </div>
        ) : (
          <>
            {/* `Conteúdo` (4035:43209): gap 20; DialogCard (4035:43208) gap 32 até `Ações`. */}
            <div className="flex flex-col gap-5">
              <FlowHeading titleId={titleId} title={copy.title} descriptionId={descriptionId} description={copy.description} />
              {summary}
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {copy.error}
              </p>
            )}
            <StackedActions>
              <Button variant={undo ? 'destructive' : 'primary'} icon={undo ? IconCancelarAgendamento : IconFazerCheckIn} onClick={confirm} disabled={busy} data-autofocus>
                {copy.confirm}
              </Button>
              <Button variant="secondary" icon={IconVoltar} onClick={close}>
                {copy.back}
              </Button>
            </StackedActions>
          </>
        )
      }
    </DialogLayer>
  )
}

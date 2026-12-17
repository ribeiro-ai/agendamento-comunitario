import { AnimatePresence, motion } from 'motion/react'
import { useId, useRef } from 'react'
import { getSector } from '../../config/house'
import { Button } from '../../components/ui/Button'
import { IconCancelarAgendamento, IconCheck, IconCaretRight, IconFazerCheckIn, IconReagendar, IconVoltar } from '../../components/ui/icons'
import { AppointmentSummaryCard } from '../../components/ui/molecules'
import { DialogShell } from '../../components/ui/organisms'
import { FLOWS_COPY } from '../../copy/flows'
import { formatDateBR } from '../../domain/validation'
import { STEP_VARIANTS } from '../../styles/motion'
import { FlowHeading, RowActions, StackedActions } from './flowParts'
import { IdentifyStep } from './IdentifyStep'
import { OutcomeStep, ProgressStep } from './ResultSteps'
import { ScheduleStep } from './ScheduleStep'
import { useMobileFlow, type FlowStep, type Summary } from './useMobileFlow'

const dateCard = ({ name, booking }: Summary) => (
  <AppointmentSummaryCard name={name} sector={booking.sector} detail={{ kind: 'date', value: formatDateBR(booking.date) }} />
)

/** Fluxos Mobile-v1.6 (`4014:19583`) dentro do `Dialog Shell — Mobile`, no corpo da tela (pad 16). */
export function MobileFlow({ from, onExit }: { from: 'header' | 'lista'; onExit: () => void }) {
  const flow = useMobileFlow()
  const { step, form } = flow
  const titleId = useId()
  const bodyRef = useRef<HTMLDivElement>(null)
  /** Troca de etapa: foco vai para o título da nova etapa (leitor de tela anuncia o contexto). */
  const focusTitle = (definition: unknown) => {
    if (definition === 'center') bodyRef.current?.querySelector<HTMLElement>('[data-flow-title]')?.focus()
  }
  const C = FLOWS_COPY
  const home = (
    <Button icon={IconVoltar} onClick={onExit}>
      {C.done.home}
    </Button>
  )

  const render = (s: FlowStep) => {
    switch (s.k) {
      case 'identify':
        return <IdentifyStep titleId={titleId} form={form} from={from} busy={flow.busy} onBack={onExit} onContinue={flow.lookup} />
      case 'schedule':
        return (
          <ScheduleStep
            titleId={titleId}
            form={form}
            mode={s.mode}
            onBack={() => (s.mode === 'edit' && s.patient ? flow.go({ k: 'active', item: s.patient }, -1) : flow.go({ k: 'identify' }, -1))}
            onConfirm={() => flow.submit(s.patient, s.mode)}
          />
        )
      case 'progress':
        return <ProgressStep titleId={titleId} {...C.progress[s.kind]} />
      case 'booked':
        return (
          <OutcomeStep titleId={titleId} tone="positive" title={C.done.booked} actions={home}>
            {dateCard(s.summary)}
          </OutcomeStep>
        )
      case 'checked-in':
        return (
          <OutcomeStep titleId={titleId} tone="positive" title={C.done.checkedIn} actions={home}>
            <AppointmentSummaryCard name={s.summary.name} sector={s.summary.booking.sector} detail={s.summary.booking.theme ? { kind: 'theme', value: s.summary.booking.theme } : null} />
          </OutcomeStep>
        )
      case 'updated': {
        const { name, booking } = s.summary
        return (
          <OutcomeStep
            titleId={titleId}
            tone="positive"
            title={C.done.updated}
            description={C.done.updatedSummary(name, getSector(booking.sector).label, formatDateBR(booking.date), booking.theme)}
            actions={home}
          />
        )
      }
      case 'cancelled':
        return <OutcomeStep titleId={titleId} tone="positive" title={C.done.cancelled} description={C.done.cancelledDescription} actions={home} />
      case 'error':
        return (
          <OutcomeStep
            titleId={titleId}
            tone="destructive"
            title={s.kind === 'consult' ? C.errors.consultTitle : C.errors.registerTitle}
            description={s.kind === 'consult' ? C.errors.consultDescription : C.errors.registerDescription}
            actions={
              <>
                <Button icon={IconReagendar} onClick={s.retry}>
                  {C.errors.retry}
                </Button>
                <Button variant="secondary" icon={IconVoltar} onClick={onExit}>
                  {C.done.home}
                </Button>
              </>
            }
          >
            {s.summary && dateCard(s.summary)}
          </OutcomeStep>
        )
      case 'active': {
        const booking = s.item.activeBooking
        if (!booking) return null
        const today = booking.date === flow.serviceDay
        const name = s.item.patient.fullName
        return (
          <div className="flex flex-col gap-5">
            <FlowHeading titleId={titleId} title={today ? C.active.todayTitle(name) : C.active.futureTitle(name)} />
            {today ? (
              <AppointmentSummaryCard name={name} sector={booking.sector} detail={booking.theme ? { kind: 'theme', value: booking.theme } : null} />
            ) : (
              dateCard({ name, booking })
            )}
            <StackedActions>
              {today && !booking.checkedInAt ? (
                <Button icon={IconFazerCheckIn} onClick={() => flow.checkIn(s.item)} disabled={flow.busy}>
                  {C.active.checkIn}
                </Button>
              ) : (
                <Button icon={IconReagendar} onClick={() => flow.go({ k: 'edit-confirm', item: s.item })}>
                  {C.active.reschedule}
                </Button>
              )}
              <Button variant="destructive" icon={IconCancelarAgendamento} onClick={() => flow.go({ k: 'cancel-confirm', item: s.item })}>
                {C.active.cancel}
              </Button>
              <Button variant="secondary" icon={IconVoltar} onClick={onExit}>
                {C.active.backToList}
              </Button>
            </StackedActions>
          </div>
        )
      }
      case 'edit-confirm':
      case 'cancel-confirm': {
        const edit = s.k === 'edit-confirm'
        const back = () => flow.go({ k: 'active', item: s.item }, -1)
        return (
          <div className="flex flex-col gap-5">
            <FlowHeading
              titleId={titleId}
              title={edit ? C.editConfirm.title : C.cancelConfirm.title}
              description={edit ? C.editConfirm.description : C.cancelConfirm.description(s.item.patient.fullName)}
            />
            <RowActions>
              <Button variant="secondary" icon={IconVoltar} onClick={back}>
                {C.editConfirm.back}
              </Button>
              {edit ? (
                <Button icon={IconCaretRight} iconPosition="right" onClick={() => flow.startEdit(s.item)}>
                  {C.editConfirm.next}
                </Button>
              ) : (
                <Button variant="destructive" icon={IconCheck} onClick={() => flow.cancel(s.item)}>
                  {C.cancelConfirm.confirm}
                </Button>
              )}
            </RowActions>
          </div>
        )
      }
    }
  }

  return (
    // Figma `Corpo` (4035:43286): VERTICAL, pad 16, centralizado nos 2 eixos (card HUG, sem esticar).
    <div className="flex flex-1 flex-col items-center justify-center-safe p-4">
      <DialogShell aria-labelledby={titleId}>
        <div ref={bodyRef}>
          <AnimatePresence mode="wait" initial={false} custom={flow.direction}>
            <motion.div key={step.k} custom={flow.direction} variants={STEP_VARIANTS} initial="enter" animate="center" exit="exit" onAnimationComplete={focusTitle}>
              {render(step)}
            </motion.div>
          </AnimatePresence>
        </div>
      </DialogShell>
    </div>
  )
}

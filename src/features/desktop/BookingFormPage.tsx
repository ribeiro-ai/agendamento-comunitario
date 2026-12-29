import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import type { Route } from '../../app/route'
import { useTiming } from '../../app/timing'
import { useCountdown } from '../../app/useCountdown'
import { getSector } from '../../config/house'
import { cn } from '../../components/ui/cn'
import { Button } from '../../components/ui/Button'
import { IconCaretRight, IconVoltar, SECTOR_ICON } from '../../components/ui/icons'
import { SECTOR_STYLE } from '../../components/ui/sectorStyles'
import { DateSelectorGroup, SelectField, SelectMenu, TextField } from '../../components/ui/molecules'
import { ModalConfirm, ModalDiscard, ModalFeedback } from '../../components/ui/organisms'
import { Reveal } from '../../components/ui/Reveal'
import { PAGES_COPY } from '../../copy/pages'
import { formatDateBR, THEME_MAX_LENGTH, validateTheme } from '../../domain/validation'
import { blockMotion, SIDE_FADE_VARIANTS } from '../../styles/motion'
import { useDesktopBooking } from './useDesktopBooking'
import { usePinBooking } from './usePinBooking'
import { useRevealDates } from './useRevealDates'

/** Caminho de chegada: define a ação do rodapé (Agendar · Salvar · Reagendar) e o ponto de partida da tela. */
export type BookingIntent = 'book' | 'edit' | 'reschedule'

/**
 * Figma "Novo cadastro — Validação de campos" / "Agendar — Novo agendamento" (4014:13169): FormCard radius xl, background/neutral/subtle + border/subtle;
 * FormBody pad 16/20 gap 16 ("Ficha do usuário": grid 2 col, gap 12/40 · "Agendamento": borda superior, pt 16, grid gap 16/40 · datas);
 * FormFooter pad 16/20, borda superior, Voltar ↔ Agendar. Overlays: `Select Menu` Formulário, `Modal — Descartar`, `Modal — Confirmação`, `Modal — Feedback`.
 */
export function BookingFormPage({ patientId, intent = 'book', navigate }: { patientId: string | null; intent?: BookingIntent; navigate: (route: Route) => void }) {
  const copy = PAGES_COPY.form
  const timing = useTiming()
  const home = () => navigate({ name: 'home' })
  const { form, patient, state, setState, request, send } = useDesktopBooking(patientId, intent === 'edit', home)
  const [selectOpen, setSelectOpen] = useState(false)
  const [discardOpen, setDiscardOpen] = useState(false)
  const done = state.k === 'done'
  const countdown = useCountdown(done, timing.checkInAutoReturnMs, home)
  const { values, errors } = form
  const bodyRef = useRef<HTMLDivElement>(null)
  const bookingRef = useRef<HTMLElement>(null)
  const rescheduling = intent === 'reschedule'
  // Reagendar só segue com setor, motivo do atendimento ou data diferentes do agendamento atual (decisão do usuário 2026-12-15).
  const submitLabel = { book: copy.submit, edit: copy.save, reschedule: copy.reschedule }[intent]
  usePinBooking(bodyRef, bookingRef, rescheduling && patient !== null && form.slots.length > 0)
  useRevealDates(bodyRef, {
    ready: Boolean(values.sector) && validateTheme(values.theme, form.requiresTheme) === null && form.slots.length > 0 && !values.date,
    sector: values.sector,
  })
  const helper = (filled: boolean, base: string) => (filled ? copy.filledHelper : base)
  const sectorLabel = values.sector ? getSector(values.sector).label : ''
  const SectorIcon = values.sector ? SECTOR_ICON[values.sector] : null
  const dateLabel = values.date ? formatDateBR(values.date) : ''

  return (
    <form
      noValidate
      aria-label={copy.patientBlock}
      className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-subtle bg-subtle"
      onSubmit={(event) => {
        event.preventDefault()
        request()
      }}
    >
      <div ref={bodyRef} className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-5">
        <section aria-labelledby="ficha" className="flex flex-col gap-4">
          <motion.h2 id="ficha" {...blockMotion(0)} className="text-2xl font-bold text-primary">
            {copy.patientBlock}
          </motion.h2>
          <div className="grid grid-cols-1 gap-x-10 gap-y-3 lg:grid-cols-2">
            <motion.div {...blockMotion(1)} className="lg:col-span-2">
              <TextField
                label={copy.name}
                placeholder={copy.namePlaceholder}
                value={values.name}
                helper={helper(Boolean(values.name), copy.nameHelper)}
                error={errors.name}
                filled={rescheduling}
                autoComplete="name"
                {...form.name}
              />
            </motion.div>
            <motion.div {...blockMotion(2)} className="flex flex-col gap-1.5">
              {form.contactKind === 'cpfPrefix' ? (
                <TextField
                  label={copy.cpfPrefix}
                  placeholder={copy.cpfPrefixPlaceholder}
                  value={values.cpfPrefix}
                  helper={helper(Boolean(values.cpfPrefix), copy.cpfPrefixHelper)}
                  error={errors.cpfPrefix}
                  filled={rescheduling}
                  inputMode="numeric"
                  {...form.cpfPrefix}
                />
              ) : (
                <TextField
                  label={copy.whatsapp}
                  placeholder={copy.whatsappPlaceholder}
                  value={values.whatsapp}
                  helper={helper(Boolean(values.whatsapp), copy.whatsappHelper)}
                  error={errors.whatsapp}
                  filled={rescheduling}
                  inputMode="tel"
                  {...form.whatsapp}
                />
              )}
              <button
                type="button"
                onClick={form.toggleContactKind}
                className="self-start rounded-md text-xs font-medium text-link underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                {form.contactKind === 'cpfPrefix' ? copy.switchToWhatsapp : copy.switchToCpf}
              </button>
            </motion.div>
            <motion.div {...blockMotion(3)}>
              <TextField
                label={copy.birth}
                placeholder={copy.birthPlaceholder}
                value={values.birth}
                helper={helper(Boolean(values.birth), copy.birthHelper)}
                error={errors.birth}
                filled={rescheduling}
                inputMode="numeric"
                {...form.birth}
              />
            </motion.div>
          </div>
        </section>
        <motion.section ref={bookingRef} aria-labelledby="agendamento" {...blockMotion(4)} className="flex flex-col border-t border-subtle pt-6">
          <h2 id="agendamento" className="text-2xl font-bold text-primary">
            {copy.bookingBlock}
          </h2>
          {/* gap 16 como margem/padding para o bloco de datas colapsar junto com a altura (`Reveal`). */}
          <div className="mt-4 grid grid-cols-1 gap-x-10 gap-y-4 lg:grid-cols-2">
            <SelectField
              label={copy.sector}
              placeholder={copy.sectorPlaceholder}
              valueLabel={values.sector ? sectorLabel : null}
              valueIcon={SectorIcon && values.sector ? <SectorIcon className={cn('size-4.5 shrink-0', SECTOR_STYLE[values.sector].text)} /> : undefined}
              open={selectOpen}
              onOpenChange={setSelectOpen}
              helper={helper(Boolean(values.sector), copy.sectorHelper)}
              error={errors.sector}
            >
              <SelectMenu
                variant="form"
                fullWidth
                className="rounded-t-none"
                value={values.sector}
                onSelect={(sector) => {
                  if (sector) form.selectSector(sector)
                  setSelectOpen(false)
                }}
                onClose={() => setSelectOpen(false)}
              />
            </SelectField>
            {/* 2ª coluna do grid: entra ao lado do `Setor` com fade + x (sem animar altura nem recortar). */}
            <AnimatePresence initial={false}>
              {form.requiresTheme && (
                <motion.div key="theme" variants={SIDE_FADE_VARIANTS} initial="hidden" animate="shown" exit="hidden">
                  <TextField label={copy.theme} placeholder={copy.themePlaceholder} value={values.theme} maxLength={THEME_MAX_LENGTH} helper={helper(Boolean(values.theme), copy.themeHelper)} error={errors.theme} {...form.theme} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Reveal show={Boolean(values.sector)}>
            <div className="flex flex-col gap-2 pt-4">
              <DateSelectorGroup name="desktop-date" legend={copy.dates} columns={6} animationKey={values.sector} slots={form.slots} value={values.date} onChange={form.selectDate} />
              {errors.date && <p className="text-sm text-destructive">{errors.date}</p>}
            </div>
          </Reveal>
        </motion.section>
      </div>
      <motion.div {...blockMotion(5)} className="flex items-center justify-between gap-4 border-t border-subtle px-5 py-4">
        <Button variant="secondary" icon={IconVoltar} onClick={() => (form.dirty ? setDiscardOpen(true) : home())}>
          {copy.back}
        </Button>
        {state.k === 'save-error' && (
          <p role="alert" className="text-sm text-destructive">
            {copy.saveError}
          </p>
        )}
        <Button type="submit" icon={IconCaretRight} iconPosition="right" disabled={state.k === 'saving' || (rescheduling && !form.bookingDirty)}>
          {submitLabel}
        </Button>
      </motion.div>

      <ModalDiscard open={discardOpen} onKeepEditing={() => setDiscardOpen(false)} onDiscard={home} />
      <ModalConfirm
        open={state.k === 'confirm' || state.k === 'sending'}
        busy={state.k === 'sending'}
        name={values.name || (patient?.patient.fullName ?? form.identity().fullName)}
        sector={values.sector ?? 'bem-estar'}
        date={dateLabel}
        copy={{ ...PAGES_COPY.confirmBooking, booking: PAGES_COPY.confirmBooking.detail }}
        onCancel={() => setState({ k: 'idle' })}
        onConfirm={send}
      />
      {state.k === 'done' ? (
        <ModalFeedback open tone="positive" countdown={countdown} onClose={home} name={state.name} sector={getSector(state.booking.sector).label} date={formatDateBR(state.booking.date)} />
      ) : (
        <ModalFeedback
          open={state.k === 'error'}
          tone="destructive"
          onClose={() => setState({ k: 'idle' })}
          onRetry={send}
          name={values.name || (patient?.patient.fullName ?? form.identity().fullName)}
          sector={sectorLabel}
          date={dateLabel}
        />
      )}
    </form>
  )
}

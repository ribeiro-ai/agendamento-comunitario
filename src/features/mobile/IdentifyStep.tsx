import { Button } from '../../components/ui/Button'
import { IconCaretRight, IconFechar, IconVoltar } from '../../components/ui/icons'
import { StepProgress, TextField } from '../../components/ui/molecules'
import { FLOWS_COPY } from '../../copy/flows'
import type { BookingForm } from '../booking/useBookingForm'
import { RowActions } from './flowParts'

export interface IdentifyStepProps {
  titleId: string
  form: BookingForm
  /** header = "Limpar" (01 · Novo Agendamento) · lista = "Voltar" (00 — Identificação via busca, 4035:43745). */
  from: 'header' | 'lista'
  busy: boolean
  onBack: () => void
  onContinue: () => void
}

/** Figma `01 — Identificação (1/2)` (4032:41236): `Step Progress` 1 + 3 `Text Field` (gap 32 no card) + ações gap 12 + aviso xs muted. */
export function IdentifyStep({ titleId, form, from, busy, onBack, onContinue }: IdentifyStepProps) {
  const copy = FLOWS_COPY.identify
  const { values, errors } = form
  return (
    <form
      noValidate
      className="flex flex-col gap-8"
      onSubmit={(event) => {
        event.preventDefault()
        onContinue()
      }}
    >
      {/* `Conteúdo` (4032:41238): gap 20 entre Step Progress e campos; card gap 32 até `Ações e aviso`. */}
      <div className="flex flex-col gap-5">
        <StepProgress step={1} titleId={titleId} />
        <TextField label={copy.name} value={values.name} helper={copy.nameHelper} error={errors.name} autoComplete="name" {...form.name} />
        <div className="flex flex-col gap-1.5">
          {form.contactKind === 'cpfPrefix' ? (
            <TextField
              label={copy.cpfPrefix}
              placeholder={copy.cpfPrefixPlaceholder}
              value={values.cpfPrefix}
              helper={copy.cpfPrefixHelper}
              error={errors.cpfPrefix}
              inputMode="numeric"
              {...form.cpfPrefix}
            />
          ) : (
            <TextField
              label={copy.whatsapp}
              value={values.whatsapp}
              helper={copy.whatsappHelper}
              error={errors.whatsapp}
              inputMode="tel"
              autoComplete="tel-national"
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
        </div>
        <TextField label={copy.birth} value={values.birth} placeholder={copy.birthPlaceholder} helper={copy.birthHelper} error={errors.birth} inputMode="numeric" {...form.birth} />
      </div>
      {/* `Ações e aviso` (4032:41446): gap 8; aviso textAlign LEFT. */}
      <div className="flex flex-col gap-2">
        <RowActions>
          {from === 'header' ? (
            <Button variant="secondary" icon={IconFechar} onClick={form.clearIdentity}>
              {copy.clear}
            </Button>
          ) : (
            <Button variant="secondary" icon={IconVoltar} onClick={onBack}>
              {copy.back}
            </Button>
          )}
          <Button type="submit" icon={IconCaretRight} iconPosition="right" disabled={busy} aria-busy={busy}>
            {copy.next}
          </Button>
        </RowActions>
        <p className="text-xs text-muted">{copy.notice}</p>
      </div>
    </form>
  )
}

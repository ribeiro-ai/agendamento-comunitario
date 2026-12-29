import { Button } from '../../components/ui/Button'
import { IconCaretRight, IconFechar, IconVoltar } from '../../components/ui/icons'
import { ContactField, StepProgress, TextField } from '../../components/ui/molecules'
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
        <ContactField
          contactKind={form.contactKind}
          onContactKindChange={form.selectContactKind}
          activeKindLabel={form.contactKind === 'cpfPrefix' ? copy.contactKindShortDocument : copy.contactKindShortWhatsapp}
          selectorAriaLabel={copy.contactKindAria}
          kindOptions={{ whatsapp: copy.contactKindOptionWhatsapp, document: copy.contactKindOptionDocument }}
          label={form.contactKind === 'cpfPrefix' ? copy.cpfPrefix : copy.whatsapp}
          placeholder={form.contactKind === 'cpfPrefix' ? copy.cpfPrefixPlaceholder : undefined}
          value={form.contactKind === 'cpfPrefix' ? values.cpfPrefix : values.whatsapp}
          helper={form.contactKind === 'cpfPrefix' ? copy.cpfPrefixHelper : copy.whatsappHelper}
          error={form.contactKind === 'cpfPrefix' ? errors.cpfPrefix : errors.whatsapp}
          inputMode={form.contactKind === 'cpfPrefix' ? 'numeric' : 'tel'}
          autoComplete={form.contactKind === 'cpfPrefix' ? undefined : 'tel-national'}
          {...(form.contactKind === 'cpfPrefix' ? form.cpfPrefix : form.whatsapp)}
        />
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

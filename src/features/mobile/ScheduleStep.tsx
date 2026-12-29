import { useState } from 'react'
import { getSector } from '../../config/house'
import { cn } from '../../components/ui/cn'
import { Button } from '../../components/ui/Button'
import { IconCheck, IconVoltar, SECTOR_ICON } from '../../components/ui/icons'
import { SECTOR_STYLE } from '../../components/ui/sectorStyles'
import { DateSelectorGroup, SelectField, StepProgress, TextField } from '../../components/ui/molecules'
import { BottomSheetSector } from '../../components/ui/organisms'
import { Reveal } from '../../components/ui/Reveal'
import { FLOWS_COPY } from '../../copy/flows'
import { THEME_MAX_LENGTH } from '../../domain/validation'
import type { BookingForm } from '../booking/useBookingForm'
import { FlowHeading, RowActions } from './flowParts'

export interface ScheduleStepProps {
  titleId: string
  form: BookingForm
  /** new = `01 — Agendamento (2/2)` · edit = `03 — Alteração de agendamento`. */
  mode: 'new' | 'edit'
  onBack: () => void
  onConfirm: () => void
}

/**
 * Figma `01 — Agendamento (2/2)` (4032:41270): `Select Field` Setor (abre `Bottom Sheet — Setor`), "Motivo do atendimento" (só setores que exigem)
 * e `Date Selector Group`. [DADO AUSENTE]: campo "Motivo do atendimento" oculto para Reabilitação/Assistência Social (regra `requiresTheme`).
 */
export function ScheduleStep({ titleId, form, mode, onBack, onConfirm }: ScheduleStepProps) {
  const copy = FLOWS_COPY.schedule
  const [sheetOpen, setSheetOpen] = useState(false)
  const { values, errors } = form
  const SectorIcon = values.sector ? SECTOR_ICON[values.sector] : null
  return (
    <form
      noValidate
      className="flex flex-col gap-8"
      onSubmit={(event) => {
        event.preventDefault()
        onConfirm()
      }}
    >
      {mode === 'new' ? <StepProgress step={2} titleId={titleId} /> : <FlowHeading titleId={titleId} title={FLOWS_COPY.edit.title} />}
      {/* Campos condicionais com `Reveal`; o espaçamento de 20 fica dentro do bloco (pt-5) para colapsar junto com a altura. */}
      <div className="flex flex-col">
        <SelectField
          label={copy.sector}
          placeholder={copy.sectorPlaceholder}
          valueLabel={values.sector ? getSector(values.sector).label : null}
          valueIcon={SectorIcon && values.sector ? <SectorIcon className={cn('size-4.5 shrink-0', SECTOR_STYLE[values.sector].text)} /> : undefined}
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          error={errors.sector}
        />
        <Reveal show={form.requiresTheme}>
          <TextField className="pt-5" label={copy.theme} value={values.theme} maxLength={THEME_MAX_LENGTH} helper={copy.themeHelper} error={errors.theme} {...form.theme} />
        </Reveal>
        <Reveal show={Boolean(values.sector)}>
          <div className="flex flex-col gap-2 pt-5">
            <DateSelectorGroup name="mobile-date" animationKey={values.sector} slots={form.slots} value={values.date} onChange={form.selectDate} />
            {errors.date && <p className="text-sm text-destructive">{errors.date}</p>}
          </div>
        </Reveal>
      </div>
      <RowActions>
        <Button variant="secondary" icon={IconVoltar} onClick={onBack}>
          {copy.back}
        </Button>
        <Button type="submit" icon={IconCheck}>
          {copy.confirm}
        </Button>
      </RowActions>
      <BottomSheetSector
        open={sheetOpen}
        value={values.sector}
        onSelect={(sector) => {
          form.selectSector(sector)
          setSheetOpen(false)
        }}
        onClose={() => setSheetOpen(false)}
      />
    </form>
  )
}

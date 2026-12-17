import type { SectorSlug } from '../../../config/house'
import { MOLECULES_COPY } from '../../../copy/molecules'
import { cn } from '../cn'
import { SummaryRow } from './SummaryRow'

export interface AppointmentSummaryCardProps {
  name: string
  sector: SectorSlug
  /** Variant=Data | Tema; `null` = `Mostrar agendamento` desligado. */
  detail: { kind: 'date' | 'theme'; value: string } | null
  className?: string
}

/** Figma `Appointment Summary Card` (4035:43802): radius lg, background/neutral/subtle + borda border/default; 2–3 `Summary Row`. Somente leitura. */
export function AppointmentSummaryCard({ name, sector, detail, className }: AppointmentSummaryCardProps) {
  const copy = MOLECULES_COPY.summary
  return (
    <dl className={cn('flex flex-col overflow-hidden rounded-lg border border-default bg-subtle', className)}>
      <SummaryRow label={copy.name} value={name} />
      <SummaryRow label={copy.sector} sector={sector} divider={detail !== null} />
      {detail && <SummaryRow label={detail.kind === 'date' ? copy.date : copy.theme} value={detail.value} divider={false} />}
    </dl>
  )
}

import type { SectorSlug } from '../../../config/house'
import { cn } from '../cn'
import { SectorLabel } from '../SectorLabel'

export interface SummaryRowProps {
  label: string
  /** Tipo=Texto → `value`; Tipo=Setor → `sector`. */
  value?: string
  sector?: SectorSlug
  divider?: boolean
  className?: string
}

/** Figma `Summary Row` (4011:40267): p 16, gap 16 (Setor: 12), min 56; rótulo sans/sm secondary; valor sans/base/Semibold à direita (trunca). Usar dentro de `<dl>`. */
export function SummaryRow({ label, value, sector, divider = true, className }: SummaryRowProps) {
  return (
    <div className={cn('flex min-h-14 items-center p-4', sector ? 'gap-3' : 'gap-4', divider && 'border-b border-default', className)}>
      <dt className="shrink-0 text-sm text-secondary">{label}</dt>
      <dd className="flex min-w-0 flex-1 justify-end">
        {sector ? <SectorLabel sector={sector} /> : <span className="truncate text-right text-base font-semibold text-primary">{value}</span>}
      </dd>
    </div>
  )
}

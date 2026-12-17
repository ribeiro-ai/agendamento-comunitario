import type { ButtonHTMLAttributes } from 'react'
import type { SectorSlug } from '../../../config/house'
import { MOLECULES_COPY } from '../../../copy/molecules'
import { cn, FOCUS_RING } from '../cn'
import { IconCaretRight } from '../icons'
import { OccupancyRing, type OccupancyRingProps } from '../OccupancyRing'
import { SectorLabel } from '../SectorLabel'
import { SECTOR_STYLE } from '../sectorStyles'

export interface SectorCardProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  sector: SectorSlug
  present: number
  absent: number
  scheduled: number
  /** Dados do `Occupancy Ring` exposto. [DADO AUSENTE]: fórmula de ocupação (capacidade por setor). */
  ring: Pick<OccupancyRingProps, 'scheduledRatio' | 'presentRatio' | 'percent'>
  /** Figma `Show Chevron`. */
  showChevron?: boolean
}

/**
 * Figma `Sector Card` (4014:9015): pad 20, gap 16, radius lg, background/neutral/base + borda border/sector/*.
 * hover: background/neutral/subtle · focus: borda border/status/brand + ring/focus. Métricas gap 20 (marcador 8 + valor sans/base + rótulo sans/sm).
 * Clique via `onClick` (no app: Visão geral → Setor aberto 4014:15531 · Setor aberto → volta à Visão geral).
 */
export function SectorCard({ sector, present, absent, scheduled, ring, showChevron = true, className, ...props }: SectorCardProps) {
  const style = SECTOR_STYLE[sector]
  const copy = MOLECULES_COPY.sectorCard
  return (
    <button
      type="button"
      className={cn(
        'flex w-full items-center gap-4 rounded-lg border bg-base p-5 text-left transition-colors hover:bg-subtle focus-visible:border-brand',
        style.border,
        FOCUS_RING,
        className,
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-3">
        <SectorLabel sector={sector} size="lg" />
        <span className="flex flex-wrap items-center gap-5 tabular-nums">
          <span className="flex min-w-32 items-center gap-2">
            <span aria-hidden="true" className={cn('size-2 rounded-full', style.bar)} />
            <span className="text-base font-semibold text-primary">{present}</span>
            <span className="text-sm text-secondary">{copy.present}</span>
          </span>
          <span className="flex min-w-28 items-center gap-2">
            <span aria-hidden="true" className={cn('size-2 rounded-full', style.barSubtle)} />
            <span className="text-base font-medium text-secondary">{absent}</span>
            <span className="text-sm text-muted">{copy.absent}</span>
          </span>
          <span className="flex min-w-32 items-center gap-2">
            {/* Figma: marcador usa text/neutral/disabled (token de texto) como preenchimento. */}
            <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: 'var(--fg-disabled)' }} />
            <span className="text-base text-muted">{scheduled}</span>
            <span className="text-sm text-muted">{copy.scheduled}</span>
          </span>
        </span>
      </span>
      <span className="flex items-center gap-4">
        <OccupancyRing sector={sector} {...ring} />
        {showChevron && <IconCaretRight className="size-5 text-muted" />}
      </span>
    </button>
  )
}

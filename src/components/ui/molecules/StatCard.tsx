import { MOLECULES_COPY } from '../../../copy/molecules'
import { cn } from '../cn'

export interface StatCardProps {
  label: string
  value: number
  /** Figma `Show Meta`: "<strong>presentes</strong> presentes de <strong>agendados</strong> agendados". */
  meta?: { present: number; scheduled: number }
  className?: string
}

/**
 * Figma `Stat Card` (4011:41301): pad 16/20, gap 16, min 160, radius lg, surface/l2 + border/subtle.
 * Rótulo 14/Medium secondary · Número 28/Bold primary (à direita) · Meta 12 primary. Textos sem Text Style no Figma (valores RAW = text-sm/3xl/xs).
 */
export function StatCard({ label, value, meta, className }: StatCardProps) {
  const copy = MOLECULES_COPY.statCard
  return (
    <dl
      className={cn(
        'grid min-w-40 grid-flow-col items-center justify-between gap-x-4 gap-y-1 rounded-lg border border-subtle bg-surface-l2 px-5 py-4',
        meta && 'grid-rows-2',
        className,
      )}
    >
      <dt className="text-sm font-medium text-secondary">{label}</dt>
      {meta && (
        <dd className="text-xs text-primary tabular-nums">
          <strong className="font-bold">{meta.present}</strong> {copy.presentOf} <strong className="font-bold">{meta.scheduled}</strong> {copy.scheduledSuffix}
        </dd>
      )}
      <dd className={cn('text-right text-3xl font-bold text-primary tabular-nums', meta && 'row-span-2')}>{value}</dd>
    </dl>
  )
}

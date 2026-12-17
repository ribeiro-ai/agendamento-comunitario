import type { ReactNode } from 'react'
import { ORGANISMS_COPY } from '../../../copy/organisms'
import { cn } from '../cn'
import { EmptyState } from '../molecules/EmptyState'

export interface TableCardProps {
  /** Figma `Show Header`: normalmente `Table Header` Filtro por setor. */
  header?: ReactNode
  /** Linhas `Patient List Row` (`<li>`). Sem linhas = Estado "Vazio". */
  children?: ReactNode
  empty: boolean
  onNewPatient?: () => void
  /** Troca o texto do `Empty State — Busca` (ex.: Setores, sem busca por nome). */
  emptyMessage?: string
  className?: string
}

/**
 * Figma `TableCard` (4011:38304): `<section>` radius xl, background/neutral/base + border/subtle, conteúdo recortado.
 * Com resultados: lista rolável de `Patient List Row` (Stripe alternado) · Vazio: `Empty State — Busca`.
 */
export function TableCard({ header, children, empty, onNewPatient, emptyMessage, className }: TableCardProps) {
  return (
    <section aria-label={ORGANISMS_COPY.tableCard.label} className={cn('flex min-h-0 flex-col overflow-hidden rounded-xl border border-subtle bg-base', className)}>
      {header}
      {empty ? <EmptyState variant="search" onAction={onNewPatient} message={emptyMessage} /> : <ul className="min-h-0 flex-1 overflow-y-auto">{children}</ul>}
    </section>
  )
}

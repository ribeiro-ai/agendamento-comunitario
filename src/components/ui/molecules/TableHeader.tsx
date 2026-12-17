import type { ReactNode } from 'react'
import { MOLECULES_COPY } from '../../../copy/molecules'
import { cn } from '../cn'

export interface TableHeaderProps {
  /** Filtro por setor (Home/Buscar/Assistência) · Presença e Data (Setores). */
  variant: 'sector-filter' | 'presence-date'
  /** sector-filter: `Select Trigger` (+ `Select Menu`) · presence-date: `Segmented Control` e `Date Trigger`. */
  children: ReactNode
  className?: string
}

/**
 * Figma `Table Header` (4011:33278): pad 12/20, background/neutral/subtle + borda inferior border/subtle.
 * sector-filter: gap 16, rótulo "Filtrar por serviço" sans/sm/Medium muted (preenche) · presence-date: gap 12, itens nas pontas.
 */
export function TableHeader({ variant, children, className }: TableHeaderProps) {
  const filter = variant === 'sector-filter'
  return (
    <div className={cn('flex items-center border-b border-subtle bg-subtle px-5 py-3', filter ? 'gap-4' : 'justify-between gap-3', className)}>
      {filter && <span className="min-w-0 flex-1 text-sm font-medium text-muted">{MOLECULES_COPY.tableHeader.sectorFilter}</span>}
      {children}
    </div>
  )
}

import { MOLECULES_COPY } from '../../../copy/molecules'
import { Button } from '../Button'
import { cn } from '../cn'
import { IconBuscar, IconCalendario, IconUserPlus, IconVoltar } from '../icons'

export interface EmptyStateProps {
  /** search = `Empty State — Busca` (4011:36348) · today = `Empty State — Mobile` (4035:44005). */
  variant: 'search' | 'today'
  /** Figma `Show CTA` / `Mostrar ação`: o botão só aparece com handler. */
  onAction?: () => void
  /** Texto único no lugar do título e da descrição da variante (lista vazia sem busca por nome). */
  message?: string
  className?: string
}

const VARIANTS = {
  search: { icon: IconBuscar, actionIcon: IconUserPlus, copy: MOLECULES_COPY.emptySearch, box: 'bg-base px-6 py-12' },
  today: { icon: IconCalendario, actionIcon: IconVoltar, copy: MOLECULES_COPY.emptyToday, box: 'p-6' },
} as const

/** Ícone 20 em círculo 48 (background/neutral/subtle + border/subtle), título sans/lg/Semibold, descrição sans/sm, gap 16, centralizado. */
export function EmptyState({ variant, onAction, message, className }: EmptyStateProps) {
  const { icon: Icon, actionIcon, copy, box } = VARIANTS[variant]
  return (
    <div className={cn('flex flex-col items-center gap-4 text-center', box, className)}>
      <span className="inline-flex size-12 items-center justify-center rounded-full border border-subtle bg-subtle text-secondary">
        <Icon className="size-5" />
      </span>
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-primary">{message ?? copy.title}</h2>
        {message === undefined && <p className="text-sm text-secondary">{copy.description}</p>}
      </div>
      {onAction && (
        <Button icon={actionIcon} onClick={onAction}>
          {copy.action}
        </Button>
      )}
    </div>
  )
}

import { cn } from './cn'
import { IconCheck, IconExclamacao } from './icons'

export interface StatusIconProps {
  tone: 'positive' | 'destructive'
  className?: string
}

/**
 * Figma `Status Icon` (4011:41218): círculo 48px, borda 1px de status, ícone 28px.
 * Decorativo: o título do `Modal — Feedback` comunica o resultado.
 */
export function StatusIcon({ tone, className }: StatusIconProps) {
  const positive = tone === 'positive'
  const Icon = positive ? IconCheck : IconExclamacao
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-12 shrink-0 items-center justify-center rounded-full border',
        positive ? 'border-positive bg-status-positive-subtle text-positive' : 'border-destructive bg-status-destructive-subtle text-destructive',
        className,
      )}
    >
      <Icon className="size-7" />
    </span>
  )
}

import { UI_COPY } from '../../copy/ui'
import { cn } from './cn'

export interface CountdownIndicatorProps {
  /** Segundos restantes exibidos no texto. */
  seconds: number
  /** Fração restante (0–1) desenhada no anel. Figma mostra 0.75 (−90° → 180°). */
  progress: number
  /** Texto fixo no lugar da contagem (Mobile "Registrando…": "Aguarde um instante..."). */
  text?: string
  className?: string
}

const RADIUS = 7
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/**
 * Figma `Countdown Indicator` (4011:41224): anel 16px (trilha border/subtle 2px + progresso border/strong 2px, ponta
 * arredondada) + texto sans/sm/Regular text/neutral/secondary, gap 8.
 */
export function CountdownIndicator({ seconds, progress, text, className }: CountdownIndicatorProps) {
  const clamped = Math.min(1, Math.max(0, progress))
  return (
    <div role="timer" className={cn('inline-flex items-center gap-2 text-sm text-secondary', className)}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="size-4 shrink-0 -rotate-90">
        <circle cx="8" cy="8" r={RADIUS} fill="none" strokeWidth="2" style={{ stroke: 'var(--bd-subtle)' }} />
        <circle
          cx="8"
          cy="8"
          r={RADIUS}
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={`${CIRCUMFERENCE * clamped} ${CIRCUMFERENCE}`}
          style={{ stroke: 'var(--bd-strong)' }}
        />
      </svg>
      <span>{text ?? UI_COPY.countdown(seconds)}</span>
    </div>
  )
}

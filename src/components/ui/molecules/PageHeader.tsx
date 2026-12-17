import { cn } from '../cn'

export interface PageHeaderProps {
  title: string
  subtitle: string
  /** Figma `Show Dado dinâmico` + `Dado dinâmico` (ex.: data do dia). */
  highlight?: string
  className?: string
}

/** Figma `Page Header` (4011:38372): pb 16, gap 4; título sans/2xl/Bold; subtítulo sans/base/Medium secondary + dado sans/base/Semibold primary (gap 4). */
export function PageHeader({ title, subtitle, highlight, className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-col gap-1 pb-4', className)}>
      <h1 className="text-2xl font-bold text-primary">{title}</h1>
      <p className="flex flex-wrap gap-1 text-base">
        <span className="font-medium text-secondary">{subtitle}</span>
        {highlight && <span className="font-semibold text-primary">{highlight}</span>}
      </p>
    </header>
  )
}

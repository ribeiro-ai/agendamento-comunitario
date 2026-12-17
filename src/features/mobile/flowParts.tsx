import type { ReactNode } from 'react'
import { cn } from '../../components/ui/cn'

/** Título sans/xl/Semibold + descrição sans/sm secondary (Dialog Card Mobile, gap 8). */
export function FlowHeading({ titleId, title, descriptionId, description, align = 'start' }: {
  titleId?: string
  title: string
  descriptionId?: string
  description?: ReactNode
  align?: 'start' | 'center'
}) {
  return (
    <div className={cn('flex flex-col gap-2', align === 'center' && 'items-center text-center')}>
      <h2 id={titleId} tabIndex={-1} className="text-xl font-semibold text-primary outline-none" data-flow-title>
        {title}
      </h2>
      {description && (
        <p id={descriptionId} className="text-sm text-secondary">
          {description}
        </p>
      )}
    </div>
  )
}

/** Botões empilhados em largura total, gap 10 (Figma `Ações` Mobile). */
export function StackedActions({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-2.5 *:w-full">{children}</div>
}

/** Botões lado a lado, gap 12 (Identificação/Agendamento). */
export function RowActions({ children }: { children: ReactNode }) {
  return <div className="flex gap-3 *:flex-1">{children}</div>
}

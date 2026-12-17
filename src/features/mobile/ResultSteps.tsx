import type { ReactNode } from 'react'
import { BrandLogo } from '../../components/ui/BrandLogo'
import { CountdownIndicator } from '../../components/ui/CountdownIndicator'
import { StatusIcon } from '../../components/ui/StatusIcon'
import { FLOWS_COPY } from '../../copy/flows'
import { FlowHeading, StackedActions } from './flowParts'

/**
 * Figma "Registrando / Atualizando / Cancelando agendamento..." (4032:41299, 4017:40888, 4017:40861):
 * `Brand Logo` lg + título + descrição + `Countdown Indicator` com texto fixo, centralizados.
 * [DADO AUSENTE]: progresso real do anel — mantido o valor do Figma (0.75).
 */
export function ProgressStep({ titleId, title, description }: { titleId: string; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center gap-5 py-4" aria-live="polite">
      <BrandLogo size="lg" decorative />
      <FlowHeading titleId={titleId} title={title} description={description} align="center" />
      <CountdownIndicator seconds={0} progress={0.75} text={FLOWS_COPY.progress.wait} />
    </div>
  )
}

/**
 * Figma "Agendamento confirmado / atualizado / cancelado", "Check-in confirmado" e "05 · Estados de Erro":
 * `Status Icon` + título + descrição/resumo + ações empilhadas.
 */
export function OutcomeStep({ titleId, tone, title, description, children, actions }: {
  titleId: string
  tone: 'positive' | 'destructive'
  title: string
  description?: ReactNode
  children?: ReactNode
  actions: ReactNode
}) {
  return (
    <div className="flex flex-col gap-5" role={tone === 'destructive' ? 'alert' : undefined}>
      <div className="flex flex-col items-center gap-4">
        <StatusIcon tone={tone} />
        <FlowHeading titleId={titleId} title={title} description={description} align="center" />
      </div>
      {children}
      <StackedActions>{actions}</StackedActions>
    </div>
  )
}

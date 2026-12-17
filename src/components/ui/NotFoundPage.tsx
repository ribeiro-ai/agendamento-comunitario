import { Button } from './Button'
import { StatusIcon } from './StatusIcon'

export interface NotFoundPageProps {
  path: string
  onGoHome: () => void
}

/** Tela de rota não encontrada (404) para URLs inválidas no Desktop e Mobile. */
export function NotFoundPage({ path, onGoHome }: NotFoundPageProps) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-12 text-center">
      <StatusIcon tone="destructive" />
      <div className="flex max-w-md flex-col gap-2">
        <p className="text-xs font-semibold tracking-wider text-muted uppercase">Erro 404</p>
        <h1 className="text-2xl font-semibold text-primary">Página não encontrada</h1>
        <p className="text-sm text-secondary">
          O endereço <code className="rounded-sm bg-muted px-1.5 py-0.5 text-xs text-primary">{path}</code> não corresponde a nenhuma seção da secretaria.
        </p>
      </div>
      <Button onClick={onGoHome}>Voltar para o início</Button>
    </section>
  )
}

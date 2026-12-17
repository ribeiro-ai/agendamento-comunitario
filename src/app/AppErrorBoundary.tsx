import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '../components/ui/Button'
import { StatusIcon } from '../components/ui/StatusIcon'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

/** Impede tela branca em falhas inesperadas de renderização. */
export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Em produção, reportar para telemetria/observabilidade.
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-subtle px-6 py-12 text-center">
        <StatusIcon tone="destructive" />
        <div className="flex max-w-md flex-col gap-2">
          <h1 className="text-2xl font-semibold text-primary">Algo deu errado</h1>
          <p className="text-sm text-secondary">Ocorreu um erro inesperado ao exibir esta tela. Recarregue para voltar ao início.</p>
        </div>
        <Button onClick={() => window.location.assign('/')}>Recarregar página</Button>
      </main>
    )
  }
}

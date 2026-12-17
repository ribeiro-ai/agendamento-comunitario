import { MotionConfig } from 'motion/react'
import { useState } from 'react'
import { AppErrorBoundary } from './app/AppErrorBoundary'
import { AppStateProvider } from './app/AppStateProvider'
import { useRoute } from './app/route'
import { TimingContext, type Timing } from './app/timing'
import { MD_QUERY, useMediaQuery } from './app/useMediaQuery'
import { PortfolioBar } from './components/PortfolioBar'
import { DesktopApp } from './features/desktop/DesktopApp'
import { MobileApp } from './features/mobile/MobileApp'
import { createServices, ServicesProvider } from './services'
import type { AppServices } from './services/contracts'
import { FEEDBACK_TIMING } from './styles/motion'

export interface AppProps {
  /** Injeção para testes; padrão = `createServices()` (`VITE_DATA_MODE`). */
  services?: AppServices
  timing?: Timing
  /** Relógio (testes). */
  now?: () => Date
}

function Shell() {
  const { route, navigate } = useRoute()
  const wide = useMediaQuery(MD_QUERY)
  return wide ? <DesktopApp route={route} navigate={navigate} /> : <MobileApp route={route} navigate={navigate} />
}

/** Raiz: serviços + estado compartilhado + motion com `prefers-reduced-motion`. Mobile < md · Tablet/Desktop ≥ md. */
const systemNow = () => new Date()

export function App({ services, timing = FEEDBACK_TIMING, now = systemNow }: AppProps) {
  const [resolved] = useState(() => services ?? createServices())
  return (
    <AppErrorBoundary>
      <ServicesProvider services={resolved}>
        <TimingContext.Provider value={timing}>
          <AppStateProvider now={now}>
            <MotionConfig reducedMotion="user">
              <div className="flex min-h-dvh flex-col md:h-dvh md:overflow-hidden">
                <PortfolioBar />
                <Shell />
              </div>
            </MotionConfig>
          </AppStateProvider>
        </TimingContext.Provider>
      </ServicesProvider>
    </AppErrorBoundary>
  )
}

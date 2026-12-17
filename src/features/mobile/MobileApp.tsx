import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { routeHref, type Route } from '../../app/route'
import { LiquidBackground } from '../../components/ui/LiquidBackground'
import { NotFoundPage } from '../../components/ui/NotFoundPage'
import { MobileHeader } from '../../components/ui/organisms'
import { SURFACE_VARIANTS } from '../../styles/motion'
import { MobileFlow } from './MobileFlow'
import { MobileHome } from './MobileHome'

/**
 * Casca Mobile-v1.6 (< md): `Mobile Header — Secretaria` + corpo translúcido sobre o `LiquidBackground`
 * (Figma 4035:42409/4032:41236: raiz surface/l2 + gradiente radial translúcido; sem fundo opaco na raiz para não cobrir o canvas).
 * [DADO AUSENTE]: Busca, Assistência, Setores e Calendário não têm telas Mobile — rotas desses módulos abrem a Listagem do Dia.
 */
export function MobileApp({ route, navigate }: { route: Route; navigate: (route: Route) => void }) {
  const [session, setSession] = useState(0)
  const [homeSession, setHomeSession] = useState(0)
  const start = (from: 'header' | 'lista') => {
    setSession((value) => value + 1)
    navigate({ name: 'fluxo', from })
  }
  const inFlow = route.name === 'fluxo'
  const isNotFound = route.name === 'not-found'
  const goHome = () => {
    setHomeSession((value) => value + 1)
    document.documentElement.scrollTop = 0
  }
  const viewKey = inFlow ? `fluxo-${session}-${route.from}` : isNotFound ? `404-${route.path}` : `home-${homeSession}`
  return (
    <div data-testid="mobile-shell" className="relative isolate flex min-h-0 flex-1 flex-col">
      <LiquidBackground />
      {/* Ação ativa em todas as etapas do fluxo, aberto pelo header ou pela lista (decisão do usuário 2026-12-15; no Figma, `00 — Identificação clique icon from search` fica default). */}
      <MobileHeader action="button" actionActive={inFlow} homeHref={routeHref({ name: 'home' })} onHome={goHome} onNewBooking={() => start('header')} />
      <main className="flex min-h-0 flex-1 flex-col">
        {/* Sem `initial={false}`: ele bloqueia também as entradas dos filhos (cascata das listas, arcos dos setores) na 1ª página aberta. */}
        <AnimatePresence mode="wait">
          <motion.div
            key={viewKey}
            variants={SURFACE_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
            className="flex min-h-0 flex-1 flex-col"
          >
            {inFlow ? (
              <MobileFlow from={route.from} onExit={() => navigate({ name: 'home' })} />
            ) : isNotFound ? (
              <NotFoundPage path={route.path} onGoHome={() => navigate({ name: 'home' })} />
            ) : (
              <MobileHome onNewBooking={() => start('lista')} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

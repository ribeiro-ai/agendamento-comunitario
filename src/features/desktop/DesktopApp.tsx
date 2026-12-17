import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import { routeHref, type Route } from '../../app/route'
import { LG_QUERY, useMediaQuery } from '../../app/useMediaQuery'
import { LiquidBackground } from '../../components/ui/LiquidBackground'
import { NotFoundPage } from '../../components/ui/NotFoundPage'
import { PageHeader } from '../../components/ui/molecules'
import { Sidebar, type SidebarItem } from '../../components/ui/organisms'
import { PAGES_COPY } from '../../copy/pages'
import { SURFACE_VARIANTS } from '../../styles/motion'
import { BookingFormPage } from './BookingFormPage'
import { CalendarPage } from './CalendarPage'
import { PatientsPage } from './PatientsPage'
import { SectorsPage } from './SectorsPage'
import { useMainScroll } from './useMainScroll'

const ROUTE_OF: Record<SidebarItem, Route> = {
  buscar: { name: 'busca' },
  agendar: { name: 'agendar', patientId: null },
  assistencia: { name: 'assistencia' },
  calendario: { name: 'calendario' },
  configuracoes: { name: 'configuracoes' },
}

/** [DADO AUSENTE]: item ativo da Sidebar na Home e no Setor aberto — Home sem item; Setores destaca o subitem do setor. */
function activeItem(route: Route): SidebarItem | null {
  switch (route.name) {
    case 'busca':
      return 'buscar'
    case 'agendar':
      return 'agendar'
    case 'assistencia':
    case 'calendario':
    case 'configuracoes':
      return route.name
    default:
      return null
  }
}

function Page({ route, navigate }: { route: Route; navigate: (route: Route) => void }) {
  switch (route.name) {
    case 'busca':
    case 'assistencia':
      return <PatientsPage key={route.name} variant={route.name} navigate={navigate} />
    case 'agendar':
      return <BookingFormPage key={routeHref(route)} patientId={route.patientId} intent={route.edit ? 'edit' : route.reschedule ? 'reschedule' : 'book'} navigate={navigate} />
    case 'setores':
      return <SectorsPage sector={route.sector} navigate={navigate} />
    case 'calendario':
      return <CalendarPage />
    case 'configuracoes':
      return <PageHeader {...PAGES_COPY.configuracoes} />
    case 'not-found':
      return <NotFoundPage path={route.path} onGoHome={() => navigate({ name: 'home' })} />
    default:
      return <PatientsPage key="home" variant="home" navigate={navigate} />
  }
}

/**
 * Casca Tablet/Desktop-v1.4 (≥ md) — `Home — Desktop` (4014:15204), `Home — Paisagem` (4014:10823), `Home — Retrato` (4014:10830):
 * raiz pad 24 nos 4 lados (decisão do usuário 2026-12-15; Figma = 16) sobre o `LiquidBackground` (sem fundo opaco) → `Content` (4014:15205): radius 3xl nos 4 cantos,
 * borda 1px border/subtle (Inside), sombra do Effect Style `glass/shell` (`shadow-glass`), clip → `Sidebar` + MainContent
 * (pad 24 — 24/16 no Tablet retrato — gap 20, background/neutral/base).
 * Sem o `backdrop-blur-glass` do `glass/shell`: Sidebar e MainContent são opacos (o desfoque não aparece) e, sobre o fundo animado,
 * ele era refeito na tela inteira a cada quadro, pesando nas animações do tablet.
 * A página não rola (`md:overflow-hidden` no `<html>`): a rolagem em qualquer ponto vai para o conteúdo (`useMainScroll`).
 * Sidebar recolhida por padrão abaixo de `lg` (Tablet retrato 834px, `4014:10830`); o usuário pode alternar.
 */
export function DesktopApp({ route, navigate }: { route: Route; navigate: (route: Route) => void }) {
  const rootRef = useRef<HTMLDivElement>(null)
  useMainScroll(rootRef)
  const wide = useMediaQuery(LG_QUERY)
  const [collapsedChoice, setCollapsedChoice] = useState<boolean | null>(null)
  const [sectorsOpen, setSectorsOpen] = useState(route.name === 'setores')
  const collapsed = collapsedChoice ?? !wide
  const pageKey = route.name === 'agendar' ? routeHref(route) : route.name
  return (
    <div ref={rootRef} className="relative isolate flex h-dvh p-6 text-primary">
      <LiquidBackground />
      <div data-testid="app-shell" className="flex min-w-0 flex-1 overflow-hidden rounded-3xl border border-subtle shadow-glass">
        <Sidebar
          collapsed={collapsed}
          onCollapsedChange={setCollapsedChoice}
          sectorsOpen={sectorsOpen}
          onSectorsOpenChange={setSectorsOpen}
          active={activeItem(route)}
          activeSector={route.name === 'setores' ? route.sector : null}
          sectorsHref={routeHref({ name: 'setores', sector: null })}
          activeSectorsOverview={route.name === 'setores' && route.sector === null}
          hrefFor={(item) => routeHref(ROUTE_OF[item])}
          sectorHref={(sector) => routeHref({ name: 'setores', sector })}
          homeHref={routeHref({ name: 'home' })}
        />
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-base">
          {/* Sem `initial={false}`: ele bloqueia também as entradas dos filhos (cascata das listas, arcos dos setores) na 1ª página aberta. */}
          <AnimatePresence mode="wait">
            <motion.div
              key={pageKey}
              variants={SURFACE_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-6 lg:px-6"
            >
              <Page route={route} navigate={navigate} />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

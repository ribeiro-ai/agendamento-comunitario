import { motion } from 'motion/react'
import type { SectorSlug } from '../../../config/house'
import { ORGANISMS_COPY } from '../../../copy/organisms'
import { SIDEBAR_TRANSITION } from '../../../styles/motion'
import { BrandLogo } from '../BrandLogo'
import { cn, FOCUS_RING } from '../cn'
import { IconAgendar, IconAssistencia, IconBuscar, IconCalendario, IconConfiguracoes, IconExpandirMenu, IconMinimizarMenu, type IconComponent } from '../icons'
import { NavGroup } from '../molecules/NavGroup'
import { NavItem, NavItemContent } from '../NavItem'
import { navItemClass } from '../navStyles'
import { ScrollArea } from '../ScrollArea'

export type SidebarItem = 'buscar' | 'agendar' | 'assistencia' | 'calendario' | 'configuracoes'

const MAIN: { id: SidebarItem; icon: IconComponent }[] = [
  { id: 'buscar', icon: IconBuscar },
  { id: 'agendar', icon: IconAgendar },
  { id: 'assistencia', icon: IconAssistencia },
]

/** Figma: 288px (Collapsed=false) · 77px (Collapsed=true). */
const WIDTH = { expanded: 288, collapsed: 77 } as const

export interface SidebarProps {
  collapsed: boolean
  onCollapsedChange: (collapsed: boolean) => void
  sectorsOpen: boolean
  onSectorsOpenChange: (open: boolean) => void
  /** Página atual (Nav Item Active). */
  active: SidebarItem | null
  activeSector?: SectorSlug | null
  sectorsHref?: string
  activeSectorsOverview?: boolean
  /** Href de cada item (rotas por hash em `app/route.ts`, resolvidas pelo consumidor). */
  hrefFor: (item: SidebarItem) => string
  sectorHref: (sector: SectorSlug) => string
  /** Destino da marca (Brand Logo + título); padrão = Home `#/`. */
  homeHref?: string
  className?: string
}

/**
 * Figma `Sidebar` (4011:29112): pad 24/16, gap 32, background/neutral/subtle + borda direita border/subtle; largura animada com `SIDEBAR_TRANSITION`.
 * Marca (Brand Logo md + "Secretaria" sans/xl/Semibold + "Atendimento Comunitário" sans/xs muted) · navegação (pt 16, gap 8, borda superior border/default)
 * · rodapé (gap 4: Configurações + Minimizar menu).
 */
export function Sidebar(props: SidebarProps) {
  const { collapsed, onCollapsedChange, sectorsOpen, onSectorsOpenChange, active, activeSector = null, sectorsHref, activeSectorsOverview = false, hrefFor, sectorHref, homeHref = '#/', className } = props
  const copy = ORGANISMS_COPY.sidebar
  const item = (id: SidebarItem, icon: IconComponent) => (
    <NavItem key={id} href={hrefFor(id)} label={copy.items[id]} icon={icon} active={active === id} collapsed={collapsed} />
  )
  const toggleLabel = collapsed ? copy.expand : copy.collapse
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? WIDTH.collapsed : WIDTH.expanded }}
      transition={SIDEBAR_TRANSITION}
      className={cn('flex h-full shrink-0 flex-col gap-8 overflow-hidden border-r border-subtle bg-subtle px-4 py-6', className)}
    >
      <header className="flex">
        {/* Figma `header - Marca` (4011:28979: pad 0/8, gap 16 · recolhida 4011:29046: pad 0) — link para a Home. */}
        <a
          href={homeHref}
          aria-label={copy.homeLink}
          title={collapsed ? copy.homeLink : undefined}
          className={cn('flex min-w-0 flex-1 items-center gap-4 rounded-lg', !collapsed && 'px-2', FOCUS_RING)}
        >
          <BrandLogo size="md" decorative />
          {!collapsed && (
            <span className="flex min-w-0 flex-col gap-1">
              <span className="truncate text-xl font-semibold text-primary">{copy.title}</span>
              <span className="truncate text-xs text-muted">{copy.subtitle}</span>
            </span>
          )}
        </a>
      </header>
      <nav aria-label={copy.navLabel} className="flex min-h-0 flex-1 flex-col border-t border-default pt-4">
        {/* Rolagem com folga compensada (-mx/-my + px/py 6/4) para o `FOCUS_RING` (spread 4px) não ser cortado em nenhum lado. */}
        <ScrollArea frameClassName="-mx-1.5 -my-1 flex-1" className="px-1.5 py-1" contentClassName="flex flex-col gap-2">
          {MAIN.map(({ id, icon }) => item(id, icon))}
          <NavGroup
            open={sectorsOpen}
            onOpenChange={onSectorsOpenChange}
            collapsed={collapsed}
            sectorsHref={sectorsHref}
            activeOverview={activeSectorsOverview}
            activeSector={activeSector}
            hrefFor={sectorHref}
          />
          {item('calendario', IconCalendario)}
        </ScrollArea>
      </nav>
      <footer className="flex flex-col gap-1">
        {item('configuracoes', IconConfiguracoes)}
        <button
          type="button"
          aria-expanded={!collapsed}
          aria-label={collapsed ? toggleLabel : undefined}
          title={collapsed ? toggleLabel : undefined}
          onClick={() => onCollapsedChange(!collapsed)}
          className={navItemClass(false, collapsed)}
        >
          <NavItemContent label={toggleLabel} icon={collapsed ? IconExpandirMenu : IconMinimizarMenu} collapsed={collapsed} />
        </button>
      </footer>
    </motion.aside>
  )
}

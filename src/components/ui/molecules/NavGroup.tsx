import { AnimatePresence, motion } from 'motion/react'
import { useId } from 'react'
import { SECTORS, type SectorSlug } from '../../../config/house'
import { MOLECULES_COPY } from '../../../copy/molecules'
import { CARET_TRANSITION, SUBMENU_ITEM_VARIANTS, SUBMENU_VARIANTS } from '../../../styles/motion'
import { cn, FOCUS_RING } from '../cn'
import { IconCaret, IconSetores, SECTOR_ICON } from '../icons'
import { NavItemContent } from '../NavItem'
import { navItemClass } from '../navStyles'
import { NavSubitem } from '../NavSubitem'
import { SECTOR_STYLE } from '../sectorStyles'

export interface NavGroupProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  collapsed?: boolean
  /** Página Visão Geral de Setores (`#/setores`). */
  sectorsHref?: string
  activeOverview?: boolean
  /** Setor da página atual (Nav Subitem Active). */
  activeSector?: SectorSlug | null
  hrefFor: (sector: SectorSlug) => string
}

/**
 * Figma `Nav Group` (4011:29915): `Nav Item` "Setores" (link para visão geral + botão caret `<button aria-expanded>` para submenu)
 * + submenu (pad 2/0/4/32, gap 2) com 5 `Nav Subitem`, ícones em text/sector/*.
 * Clicar em "Setores" navega para `#/setores` e alterna o submenu (abre fechado · fecha aberto), igual ao caret.
 * Abertura/fechamento com `SUBMENU_VARIANTS` (altura + opacidade, micro-stagger nos itens) e caret girando 180° (`CARET_TRANSITION`).
 * [DADO AUSENTE]: Figma mostra o submenu também com Collapsed=true; adotado ocultar (sidebar recolhida tem 44px úteis) e navegar direto.
 */
export function NavGroup({ open, onOpenChange, collapsed = false, sectorsHref = '#/setores', activeOverview = false, activeSector = null, hrefFor }: NavGroupProps) {
  const submenuId = useId()
  const copy = MOLECULES_COPY.navGroup
  const showSubmenu = open && !collapsed
  return (
    <div className="flex flex-col gap-1">
      {collapsed ? (
        <a
          href={sectorsHref}
          aria-current={activeOverview ? 'page' : undefined}
          aria-label={copy.sectors}
          title={copy.sectors}
          className={navItemClass(activeOverview, true)}
        >
          <NavItemContent label={copy.sectors} icon={IconSetores} collapsed />
        </a>
      ) : (
        <div
          className={cn(
            'flex min-h-11 w-full items-center rounded-lg transition-colors',
            activeOverview ? 'bg-action-selection text-on-selection hover:bg-action-selection-hover' : 'text-secondary hover:bg-action-secondary hover:text-primary',
          )}
        >
          <a
            href={sectorsHref}
            aria-current={activeOverview ? 'page' : undefined}
            onClick={() => onOpenChange(!open)}
            className={cn('flex min-w-0 flex-1 items-center gap-3 rounded-lg py-2.5 pl-3 pr-1 text-base', activeOverview ? 'font-semibold' : 'font-medium', FOCUS_RING)}
          >
            <IconSetores className="size-4.5" />
            <span className="min-w-0 flex-1 truncate text-left">{copy.sectors}</span>
          </a>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={showSubmenu ? submenuId : undefined}
            aria-label={copy.toggle}
            onClick={() => onOpenChange(!open)}
            className={cn('inline-flex size-11 shrink-0 items-center justify-center rounded-lg', FOCUS_RING)}
          >
            <motion.span aria-hidden="true" className="inline-flex" initial={false} animate={{ rotate: open ? 180 : 0 }} transition={CARET_TRANSITION}>
              <IconCaret className="size-3" />
            </motion.span>
          </button>
        </div>
      )}
      <AnimatePresence initial={false}>
        {showSubmenu && (
          // Altura animada no wrapper (sem padding) para o submenu colapsar até 0; padding do Figma no `<ul>`.
          <motion.div key="submenu" variants={SUBMENU_VARIANTS} initial="collapsed" animate="expanded" exit="collapsed">
            <ul id={submenuId} className="flex flex-col gap-0.5 pt-0.5 pb-1 pl-8">
              {SECTORS.map((sector) => (
                <motion.li key={sector.slug} variants={SUBMENU_ITEM_VARIANTS}>
                  <NavSubitem
                    href={hrefFor(sector.slug)}
                    label={sector.label}
                    icon={SECTOR_ICON[sector.slug]}
                    iconClassName={SECTOR_STYLE[sector.slug].text}
                    active={activeSector === sector.slug}
                  />
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

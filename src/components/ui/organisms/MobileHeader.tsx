import { motion } from 'motion/react'
import { ORGANISMS_COPY } from '../../../copy/organisms'
import { TOPBAR_VARIANTS } from '../../../styles/motion'
import { BrandLogo } from '../BrandLogo'
import { cn, FOCUS_RING } from '../cn'
import { IconButtonHeaderAction } from '../IconButton'
import { IconCalendarPlus } from '../icons'

export interface MobileHeaderProps {
  /** button = `Icon Button / Header Action` (hover/active/focus) · icon = frame 44×44 sem estados no Figma. */
  action?: 'button' | 'icon'
  /** `Header Action` State=active: fluxo aberto por ele em andamento (só em `action="button"`). */
  actionActive?: boolean
  /** Figma `Mostrar ação`: sem handler, sem ação. */
  onNewBooking?: () => void
  /** Destino da `Marca` (4035:44129); padrão = Home `#/`. */
  homeHref?: string
  /** Toque na `Marca`: reinicia a Home mesmo quando ela já está aberta (o link sozinho não muda nada). */
  onHome?: () => void
  className?: string
}

/**
 * Figma `Mobile Header — Secretaria` (4035:44354): 64px (mín. 56), pad 0/16, gap 12, itens nas pontas, surface/l3 + borda inferior border/subtle.
 * Brand Logo md + título sans/lg/Semibold + ação Calendar Plus 24. Entrada com `TOPBAR_VARIANTS`.
 * [DADO AUSENTE]: diferença de comportamento entre Action=icon e Action=button — ambos viram `<button>`; `icon` sem fundo de hover/active.
 */
export function MobileHeader({ action = 'button', actionActive = false, onNewBooking, homeHref = '#/', onHome, className }: MobileHeaderProps) {
  const copy = ORGANISMS_COPY.mobileHeader
  return (
    <motion.header
      variants={TOPBAR_VARIANTS}
      initial="enter"
      animate="center"
      className={cn('flex h-16 min-h-14 items-center justify-between gap-3 border-b border-subtle bg-surface-l3 px-4', className)}
    >
      <a href={homeHref} onClick={onHome} aria-label={copy.homeLink} className={cn('inline-flex shrink-0 rounded-full', FOCUS_RING)}>
        <BrandLogo size="md" decorative />
      </a>
      <h1 className="text-lg font-semibold text-primary">{copy.title}</h1>
      {onNewBooking ? (
        action === 'button' ? (
          <IconButtonHeaderAction label={copy.newBooking} active={actionActive} onClick={onNewBooking} />
        ) : (
          <button
            type="button"
            aria-label={copy.newBooking}
            onClick={onNewBooking}
            className="inline-flex size-11 items-center justify-center rounded-sm text-secondary outline-none focus-visible:shadow-ring-focus"
          >
            <IconCalendarPlus className="size-6" />
          </button>
        )
      ) : (
        <span aria-hidden="true" className="size-11" />
      )}
    </motion.header>
  )
}

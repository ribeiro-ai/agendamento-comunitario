import { useState, type ComponentPropsWithRef } from 'react'
import { cn, FOCUS_RING } from './cn'
import { IconCalendarPlus, IconCaretLeft, IconCaretRight, IconFechar, IconMaisOpcoes, type IconComponent } from './icons'

type Native = Omit<ComponentPropsWithRef<'button'>, 'children'>

/** Botão só-ícone: o nome acessível é obrigatório (`label`). */
interface IconButtonBaseProps extends Native {
  label: string
}

const SQUARE = cn(
  'inline-flex size-11 shrink-0 items-center justify-center rounded-md transition-colors',
  FOCUS_RING,
)

/** Estado default/hover/focus dos botões quadrados (borda 1px border/default, surface/l1). */
const IDLE = 'border border-default bg-surface-l1 text-primary enabled:hover:bg-action-secondary-hover focus-visible:border-brand'

/**
 * Figma `Icon Button / Mais opções` (4011:40010): 44×44, radius md, ícone 20px.
 * Estado `open` = `aria-expanded` (fill action/selection, borda brand 2px).
 * Ícone padrão: micro-onda nos 3 pontos 1× ao montar (linha expandida) e a cada `mouseenter` — nunca no clique nem no retorno de foco.
 */
export function IconButtonMore({ label, open, icon: Icon = IconMaisOpcoes, className, onMouseEnter, ...props }: IconButtonBaseProps & { open: boolean; icon?: IconComponent }) {
  const [wave, setWave] = useState(0)
  const replay = () => setWave((value) => value + 1)
  return (
    <button
      type="button"
      aria-label={label}
      aria-haspopup="menu"
      aria-expanded={open}
      className={cn(SQUARE, open ? 'border-2 border-brand bg-action-selection text-on-selection' : IDLE, className)}
      onMouseEnter={(event) => {
        replay()
        onMouseEnter?.(event)
      }}
      {...props}
    >
      {Icon === IconMaisOpcoes ? <IconMaisOpcoes wave={wave} className="size-5" /> : <Icon className="size-5" />}
    </button>
  )
}

/** Figma `Icon Button / Navegação` (4012:6239): 44×44, radius md, Caret Left/Right 18px. Estados: default | hover | focus | disabled. */
export function IconButtonNav({ label, direction, className, ...props }: IconButtonBaseProps & { direction: 'previous' | 'next' }) {
  const Icon = direction === 'previous' ? IconCaretLeft : IconCaretRight
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        SQUARE,
        IDLE,
        'disabled:cursor-not-allowed disabled:border-subtle disabled:bg-action-secondary-disabled disabled:text-disabled',
        className,
      )}
      {...props}
    >
      <Icon className="size-4.5" />
    </button>
  )
}

/** Botões 44×44 sem superfície (Figma: radius sm, sem fill; hover action/secondary/hover; focus = borda 1px brand, sem ring). */
const GHOST_BASE = 'inline-flex size-11 shrink-0 items-center justify-center rounded-sm border border-transparent outline-none transition-colors focus-visible:border-brand focus-visible:text-primary'
const GHOST = cn(GHOST_BASE, 'text-secondary hover:bg-action-secondary-hover hover:text-primary')

/** Figma `Icon Button / Fechar` (4035:44120): Fechar 16. Estados default | hover | focus. */
export function IconButtonClose({ label, className, ...props }: IconButtonBaseProps) {
  return (
    <button type="button" aria-label={label} className={cn(GHOST, className)} {...props}>
      <IconFechar className="size-4" />
    </button>
  )
}

/**
 * Figma `Icon Button / Header Action` (4035:44113): ícone 24 (Calendar Plus). Estados default | hover | active (action/secondary/active, text/neutral/primary) | focus.
 * `active` mantém o estado ligado enquanto a tela que o botão abre está aberta.
 */
export function IconButtonHeaderAction({ label, icon: Icon = IconCalendarPlus, active = false, className, ...props }: IconButtonBaseProps & { icon?: IconComponent; active?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={cn(active ? cn(GHOST_BASE, 'bg-action-secondary-active text-primary') : cn(GHOST, 'active:bg-action-secondary-active'), className)}
      {...props}
    >
      <Icon className="size-6" />
    </button>
  )
}

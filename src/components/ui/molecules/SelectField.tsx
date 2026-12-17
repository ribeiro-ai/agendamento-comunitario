import { motion } from 'motion/react'
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { MESSAGE_TRANSITION } from '../../../styles/motion'
import { cn } from '../cn'
import { IconCaret, IconCaretUp } from '../icons'

export interface SelectFieldProps {
  label: string
  placeholder: string
  /** Rótulo do valor escolhido; `null` = placeholder (State=default). */
  valueLabel: string | null
  /** Ícone do valor escolhido (ex.: ícone colorido do setor). */
  valueIcon?: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  helper?: string
  error?: string | null
  /** Menu (`Select Menu` Ativo=Formulário) exibido acoplado abaixo/acima via portal quando aberto. */
  children?: ReactNode
  className?: string
}

/** `Select Menu` Formulário com os 5 setores (266px) + folga até a borda da tela. */
const MENU_HEIGHT = 266
const VIEWPORT_GAP = 8

interface DropdownPos {
  top?: number
  bottom?: number
  left: number
  width: number
  /** Espaço livre até a borda da tela: acima disso o menu rola por dentro. */
  maxHeight?: number
  placement: 'bottom' | 'top'
}

/**
 * Figma `Select Field` (4011:40657): mesmo esqueleto do `Text Field` + Caret 16 secondary.
 * filled: ícone + valor primary · open: borda 2px brand + Caret Up + menu em portal encostado na caixa.
 */
export function SelectField({ label, placeholder, valueLabel, valueIcon, open, onOpenChange, helper, error, children, className }: SelectFieldProps) {
  const id = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<DropdownPos>({ top: 0, left: 0, width: 0, placement: 'bottom' })
  const message = error ?? helper
  const Caret = open ? IconCaretUp : IconCaret
  const hasMenu = open && Boolean(children)

  useLayoutEffect(() => {
    if (!hasMenu || !triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_GAP
    const spaceAbove = rect.top - VIEWPORT_GAP
    if (spaceBelow >= MENU_HEIGHT || spaceBelow >= spaceAbove) {
      setPos({ top: rect.bottom - 1, left: rect.left, width: rect.width, maxHeight: spaceBelow, placement: 'bottom' })
    } else {
      setPos({ bottom: window.innerHeight - rect.top - 1, left: rect.left, width: rect.width, maxHeight: spaceAbove, placement: 'top' })
    }
  }, [hasMenu])

  useEffect(() => {
    if (!hasMenu) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
      onOpenChange(false)
    }
    const onScroll = (event: Event) => {
      const target = event.target as Node | null
      if (target && menuRef.current?.contains(target)) return
      onOpenChange(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [hasMenu, onOpenChange])

  return (
    <div className={cn('relative flex flex-col gap-1', className)}>
      <span id={`${id}-label`} className="text-base font-semibold text-primary">
        {label}
      </span>
      <button
        ref={triggerRef}
        type="button"
        id={`${id}-trigger`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-trigger`}
        aria-describedby={message ? `${id}-message` : undefined}
        onClick={() => onOpenChange(!open)}
        className={cn(
          'flex w-full items-center gap-2 rounded-xl bg-base px-4 py-3 text-left text-base outline-none transition-colors focus-visible:shadow-ring-focus',
          hasMenu && (pos.placement === 'bottom' ? 'rounded-b-none' : 'rounded-t-none'),
          open ? 'border-2 border-brand' : error ? 'border border-destructive' : 'border border-default focus-visible:border-brand',
        )}
      >
        {valueLabel && valueIcon}
        <span className={cn('min-w-0 flex-1 truncate', valueLabel ? 'text-primary' : 'text-muted')}>{valueLabel ?? placeholder}</span>
        <Caret className="size-4 text-secondary" />
      </button>
      {hasMenu &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-50 flex flex-col"
            style={{ top: pos.top, bottom: pos.bottom, left: pos.left, width: pos.width, maxHeight: pos.maxHeight }}
          >
            {children}
          </div>,
          document.body,
        )}
      {error ? (
        <motion.p id={`${id}-message`} role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={MESSAGE_TRANSITION} className="text-xs text-destructive">
          {error}
        </motion.p>
      ) : (
        helper && (
          <p id={`${id}-message`} className="text-xs text-muted">
            {helper}
          </p>
        )
      )}
    </div>
  )
}

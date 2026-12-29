import { motion } from 'motion/react'
import { useEffect, useId, useLayoutEffect, useRef, useState, type InputHTMLAttributes } from 'react'
import { createPortal } from 'react-dom'
import type { ContactKind } from '../../../domain/types'
import { MESSAGE_TRANSITION } from '../../../styles/motion'
import { cn, FOCUS_RING } from '../cn'
import { IconCaret, IconCaretUp } from '../icons'
import { SelectOption } from '../SelectOption'
import { useMenuKeyboard } from '../useMenuKeyboard'

export interface ContactFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'children'> {
  label: string
  value: string
  onValueChange: (value: string) => void
  contactKind: ContactKind
  onContactKindChange: (kind: ContactKind) => void
  /** Rótulo curto exibido no seletor interno ao lado da seta (ex.: "WhatsApp" / "Documento"). */
  activeKindLabel: string
  selectorAriaLabel: string
  kindOptions: {
    whatsapp: string
    document: string
  }
  helper?: string
  error?: string | null
  filled?: boolean
}

const MENU_HEIGHT = 120
const VIEWPORT_GAP = 8

interface DropdownPos {
  top?: number
  bottom?: number
  left: number
  width: number
  placement: 'bottom' | 'top'
}

/**
 * Campo de identificação com alternância integrada (WhatsApp ↔ 5 primeiros dígitos do documento),
 * seguindo o mesmo esqueleto de `TextField` e o padrão de dropdown + portal de `SelectField`.
 */
export function ContactField({
  label,
  value,
  onValueChange,
  contactKind,
  onContactKindChange,
  activeKindLabel,
  selectorAriaLabel,
  kindOptions,
  helper,
  error,
  filled = false,
  disabled,
  className,
  id,
  ...inputProps
}: ContactFieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const messageId = `${inputId}-message`
  const message = error ?? helper

  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<DropdownPos>({ top: 0, left: 0, width: 0, placement: 'bottom' })

  const closeMenu = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }
  const { ref: listRef, onKeyDown } = useMenuKeyboard<HTMLDivElement>(closeMenu)
  const Caret = open ? IconCaretUp : IconCaret

  useLayoutEffect(() => {
    if (!open || !boxRef.current) return
    const rect = boxRef.current.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_GAP
    const spaceAbove = rect.top - VIEWPORT_GAP
    if (spaceBelow >= MENU_HEIGHT || spaceBelow >= spaceAbove) {
      setPos({ top: rect.bottom + 4, left: rect.left, width: rect.width, placement: 'bottom' })
    } else {
      setPos({ bottom: window.innerHeight - rect.top + 4, left: rect.left, width: rect.width, placement: 'top' })
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (boxRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setOpen(false)
    }
    const onScroll = (event: Event) => {
      const target = event.target as Node | null
      if (target && menuRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open])

  const handleSelect = (next: ContactKind) => {
    onContactKindChange(next)
    setOpen(false)
  }

  return (
    <div className={cn('relative flex flex-col gap-1', className)}>
      <label htmlFor={inputId} className={cn('text-base font-semibold', disabled ? 'text-disabled' : 'text-primary')}>
        {label}
      </label>
      <div
        ref={boxRef}
        className={cn(
          'flex w-full items-center rounded-xl border transition-colors',
          disabled
            ? 'cursor-not-allowed border-subtle bg-muted'
            : open
              ? 'border-brand bg-base shadow-ring-focus'
              : error
                ? 'border-destructive bg-base focus-within:shadow-ring-focus'
                : filled
                  ? 'border-subtle bg-subtle focus-within:border-brand focus-within:bg-base focus-within:shadow-ring-focus'
                  : 'border-default bg-base focus-within:border-brand focus-within:shadow-ring-focus',
        )}
      >
        <input
          id={inputId}
          value={value}
          disabled={disabled}
          onChange={(event) => onValueChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'min-w-0 flex-1 bg-transparent px-4 py-3 text-base outline-none placeholder:text-muted',
            disabled ? 'cursor-not-allowed text-disabled placeholder:text-disabled' : 'text-primary',
          )}
          {...inputProps}
        />
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={selectorAriaLabel}
          onClick={() => setOpen((current) => !current)}
          className={cn(
            'inline-flex shrink-0 items-center gap-1.5 self-stretch rounded-r-xl border-l border-subtle px-3 text-sm font-medium transition-colors',
            disabled
              ? 'cursor-not-allowed text-disabled'
              : open
                ? 'text-primary'
                : 'text-secondary hover:bg-subtle hover:text-primary',
            FOCUS_RING,
          )}
        >
          <span>{activeKindLabel}</span>
          <Caret className="size-3.5 text-secondary" />
        </button>
      </div>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-50 flex flex-col"
            style={{ top: pos.top, bottom: pos.bottom, left: pos.left, width: pos.width }}
          >
            <div
              ref={listRef}
              role="menu"
              tabIndex={-1}
              aria-label={selectorAriaLabel}
              onKeyDown={onKeyDown}
              className="flex flex-col gap-1 overflow-hidden rounded-xl border border-brand bg-base p-2 shadow-lg outline-none"
            >
              <SelectOption
                tabIndex={-1}
                label={kindOptions.whatsapp}
                selected={contactKind === 'whatsapp'}
                onClick={() => handleSelect('whatsapp')}
              />
              <SelectOption
                tabIndex={-1}
                label={kindOptions.document}
                selected={contactKind === 'cpfPrefix'}
                onClick={() => handleSelect('cpfPrefix')}
              />
            </div>
          </div>,
          document.body,
        )}
      {error ? (
        <motion.p key="error" id={messageId} role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={MESSAGE_TRANSITION} className="text-xs text-destructive">
          {error}
        </motion.p>
      ) : (
        helper && (
          <p id={messageId} className={cn('text-xs', disabled ? 'text-disabled' : 'text-muted')}>
            {helper}
          </p>
        )
      )}
    </div>
  )
}

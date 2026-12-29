import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'

export interface FloatingMenuOptions {
  /** Altura estimada do menu: se não couber abaixo do gatilho, abre acima. Omitido = sempre abaixo. */
  estimatedHeight?: number
  /** Distância entre gatilho e menu (px). */
  offset?: number
  /** Quando `overlap`, o topo do menu substitui o próprio gatilho (ex.: `SelectMenu` variant="filter"). */
  anchor?: 'below' | 'overlap'
}

/**
 * Menu flutuante em portal (`createPortal` + `position: fixed`) ancorado à direita do gatilho.
 * Fecha com clique fora, scroll, `Esc` (via `close`) e `Tab`/`Shift+Tab` — nesses dois últimos o foco volta ao gatilho,
 * em vez de escapar para o fim do `document.body`.
 */
export function useFloatingMenu<T extends HTMLElement = HTMLButtonElement>({ estimatedHeight, offset = 8, anchor = 'below' }: FloatingMenuOptions = {}) {
  const [open, setOpen] = useState(false)
  const [style, setStyle] = useState<CSSProperties>({ top: 0, right: 0 })
  const triggerRef = useRef<T>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    const right = Math.max(8, window.innerWidth - rect.right)
    if (anchor === 'overlap') {
      const maxTop = estimatedHeight !== undefined ? Math.max(8, window.innerHeight - estimatedHeight - 8) : rect.top
      setStyle({ top: Math.min(rect.top, maxTop), left: rect.left, width: rect.width })
      return
    }
    const fitsBelow = estimatedHeight === undefined || window.innerHeight - rect.bottom >= estimatedHeight
    setStyle(fitsBelow ? { top: rect.bottom + offset, right } : { bottom: window.innerHeight - rect.top + offset, right })
  }, [open, estimatedHeight, offset, anchor])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setOpen(false)
    }
    const onScroll = () => setOpen(false)
    // `Tab`/`Shift+Tab` dentro do portal: fecha e devolve o foco ao gatilho (o foco não escapa para o fim do body).
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !menuRef.current?.contains(event.target as Node | null)) return
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open])

  /** Fecha e devolve o foco ao gatilho (Esc, Tab, escolha de item). */
  const close = useCallback(() => {
    setOpen(false)
    triggerRef.current?.focus()
  }, [])

  const toggle = useCallback(() => setOpen((value) => !value), [])

  return { open, toggle, close, triggerRef, menuRef, menuStyle: style }
}

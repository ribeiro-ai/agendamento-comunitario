import { useEffect, useRef, type KeyboardEvent } from 'react'

const ITEM = '[role^="menuitem"]:not(:disabled)'

/** Teclado de `role="menu"`: foco inicial (item marcado ou primeiro), ↑/↓ circular, Home/End e Esc fecha. */
export function useMenuKeyboard<T extends HTMLElement>(onClose?: () => void) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const root = ref.current
    const initial = root?.querySelector<HTMLElement>(`${ITEM}[aria-checked="true"]`) ?? root?.querySelector<HTMLElement>(ITEM)
    initial?.focus()
  }, [])
  const onKeyDown = (event: KeyboardEvent<T>) => {
    const items = [...(ref.current?.querySelectorAll<HTMLElement>(ITEM) ?? [])]
    const index = items.indexOf(document.activeElement as HTMLElement)
    const go = (next: number) => {
      event.preventDefault()
      items[(next + items.length) % items.length]?.focus()
    }
    if (event.key === 'ArrowDown') go(index + 1)
    else if (event.key === 'ArrowUp') go(index - 1)
    else if (event.key === 'Home') go(0)
    else if (event.key === 'End') go(items.length - 1)
    else if (event.key === 'Escape' && onClose) {
      event.preventDefault()
      event.stopPropagation()
      onClose()
    }
  }
  return { ref, onKeyDown }
}

import { useEffect, type RefObject } from 'react'

/**
 * Fecha o menu ancorado em `rootRef` (gatilho + menu) ao tocar fora ou rolar a página.
 * Só conta rolagem feita pelo usuário (`touchmove`/`wheel`): o recolher do teclado no celular também rola a página e fecharia o menu na abertura.
 */
export function useDismissMenu(rootRef: RefObject<HTMLElement | null>, open: boolean, onDismiss: () => void) {
  useEffect(() => {
    if (!open) return
    let userScrolling = false
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node && rootRef.current?.contains(event.target))) onDismiss()
    }
    const onGesture = () => {
      userScrolling = true
    }
    const onScroll = (event: Event) => {
      // Rolagem dentro do próprio menu não fecha.
      if (event.target instanceof Element && rootRef.current?.contains(event.target)) return
      if (userScrolling) onDismiss()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('touchmove', onGesture, { passive: true })
    document.addEventListener('wheel', onGesture, { passive: true })
    document.addEventListener('scroll', onScroll, { passive: true, capture: true })
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('touchmove', onGesture)
      document.removeEventListener('wheel', onGesture)
      document.removeEventListener('scroll', onScroll, { capture: true })
    }
  }, [rootRef, open, onDismiss])
}

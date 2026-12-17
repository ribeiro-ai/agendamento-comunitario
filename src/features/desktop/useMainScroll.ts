import { useEffect, type RefObject } from 'react'

function canScroll(element: Element): boolean {
  return element.scrollHeight > element.clientHeight && /auto|scroll/.test(getComputedStyle(element).overflowY)
}

/** A área que já rola sozinha sob o ponteiro (lista, formulário, menu lateral cheio) fica com a rolagem nativa. */
function scrollsNatively(target: EventTarget | null, root: HTMLElement): boolean {
  for (let node = target instanceof Element ? target : null; node && node !== root; node = node.parentElement) {
    if (canScroll(node)) return true
  }
  return false
}

/** A área rolável mais interna do `<main>` (a lista); sem lista longa, a própria página. */
function mainScroller(root: HTMLElement): Element | null {
  return [...root.querySelectorAll('main *')].filter(canScroll).at(-1) ?? null
}

/** Roda do mouse, trackpad ou arraste em qualquer ponto da casca Tablet/Desktop rola o conteúdo principal. */
export function useMainScroll(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let lastTouchY: number | null = null
    const onWheel = (event: WheelEvent) => {
      // `ctrlKey` = zoom (pinça no trackpad).
      if (event.ctrlKey || event.deltaY === 0 || scrollsNatively(event.target, root)) return
      const scroller = mainScroller(root)
      if (!scroller) return
      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? parseFloat(getComputedStyle(scroller).lineHeight) || 1 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? scroller.clientHeight : 1
      scroller.scrollTop += event.deltaY * unit
    }
    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches.length === 1 && !scrollsNatively(event.target, root) ? event.touches[0] : undefined
      lastTouchY = touch ? touch.clientY : null
    }
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0]
      if (lastTouchY === null || !touch || event.touches.length > 1) return
      const scroller = mainScroller(root)
      if (scroller) scroller.scrollTop += lastTouchY - touch.clientY
      lastTouchY = touch.clientY
    }
    root.addEventListener('wheel', onWheel, { passive: true })
    root.addEventListener('touchstart', onTouchStart, { passive: true })
    root.addEventListener('touchmove', onTouchMove, { passive: true })
    return () => {
      root.removeEventListener('wheel', onWheel)
      root.removeEventListener('touchstart', onTouchStart)
      root.removeEventListener('touchmove', onTouchMove)
    }
  }, [rootRef])
}

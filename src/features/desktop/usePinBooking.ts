import { useEffect, type RefObject } from 'react'

/** Tempo para ficha, datas e altura do `Reveal` assentarem depois de carregar. */
const PIN_MS = 1200

/**
 * Reagendar: a tela já abre com o bloco "Agendamento" no topo da área rolável e fica presa nele enquanto o conteúdo assenta.
 * Qualquer gesto do usuário solta na hora. Se a ficha inteira cabe na tela, não há o que rolar.
 */
export function usePinBooking(scrollerRef: RefObject<HTMLElement | null>, sectionRef: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const scroller = scrollerRef.current
    const section = sectionRef.current
    if (!active || !scroller || !section) return
    // offsetTop ignora o deslocamento da animação de entrada.
    const pin = () => {
      scroller.scrollTop = section.offsetTop - scroller.offsetTop
    }
    pin()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(pin) : null
    observer?.observe(section)
    const gestures = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
    const release = () => {
      observer?.disconnect()
      window.clearTimeout(timer)
      gestures.forEach((name) => window.removeEventListener(name, release, true))
    }
    const timer = window.setTimeout(release, PIN_MS)
    gestures.forEach((name) => window.addEventListener(name, release, { capture: true, passive: true }))
    return release
  }, [scrollerRef, sectionRef, active])
}

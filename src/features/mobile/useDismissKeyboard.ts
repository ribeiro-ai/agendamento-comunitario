import { useEffect, type RefObject } from 'react'

/**
 * Recolhe o teclado (tira o foco do campo em `boxRef`) ao tocar fora, ao arrastar para rolar ou quando o campo sai da tela.
 * Não reage ao `scroll` em si: o iOS rola a página sozinho ao focar, e isso fecharia o teclado na abertura.
 */
export function useDismissKeyboard(boxRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const blurIf = (shouldBlur: (box: HTMLElement) => boolean) => {
      const box = boxRef.current
      const active = document.activeElement
      if (box && active instanceof HTMLInputElement && box.contains(active) && shouldBlur(box)) active.blur()
    }
    const onOutside = (event: Event) => blurIf((box) => !(event.target instanceof Node && box.contains(event.target)))
    const onScroll = () => blurIf((box) => box.getBoundingClientRect().bottom < 0)
    document.addEventListener('pointerup', onOutside)
    document.addEventListener('touchmove', onOutside, { passive: true })
    document.addEventListener('scroll', onScroll, { passive: true, capture: true })
    return () => {
      document.removeEventListener('pointerup', onOutside)
      document.removeEventListener('touchmove', onOutside)
      document.removeEventListener('scroll', onScroll, { capture: true })
    }
  }, [boxRef])
}

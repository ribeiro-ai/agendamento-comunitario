import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, type RefObject } from 'react'

/** Setor sem motivo do atendimento: espera a altura do bloco de datas (`Reveal`) assentar. */
const SETTLE_MS = 700
/** Saída do campo: deixa o toque/clique que tirou o foco terminar antes de mover a tela. */
const LEAVE_MS = 200

export interface RevealDatesOptions {
  /** Setor escolhido, motivo do atendimento preenchido (se exigido), datas carregadas e nenhuma escolhida. */
  ready: boolean
  /** A rolagem acontece 1× por setor escolhido. */
  sector: string | null
}

const isTyping = () => document.activeElement instanceof HTMLInputElement && document.activeElement.type !== 'radio'

/**
 * Rola o formulário até as datas quando elas ficam fora da tela (tablet). Nunca com um campo de texto em foco:
 * só depois que o usuário sai dele (decisão do usuário 2026-12-15).
 */
export function useRevealDates(scrollerRef: RefObject<HTMLElement | null>, { ready, sector }: RevealDatesOptions) {
  const reduce = useReducedMotion()
  const revealed = useRef<string | null>(null)
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!ready || !scroller || revealed.current === sector) return
    const reveal = () => {
      if (isTyping() || revealed.current === sector) return
      revealed.current = sector
      const top = scroller.scrollHeight - scroller.clientHeight
      if (top > scroller.scrollTop) scroller.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' })
    }
    let timer = window.setTimeout(reveal, SETTLE_MS)
    const onFocusOut = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(reveal, LEAVE_MS)
    }
    scroller.addEventListener('focusout', onFocusOut)
    return () => {
      window.clearTimeout(timer)
      scroller.removeEventListener('focusout', onFocusOut)
    }
  }, [scrollerRef, ready, sector, reduce])
}

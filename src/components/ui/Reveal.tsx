import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { REVEAL_VARIANTS } from '../../styles/motion'

export interface RevealProps {
  show: boolean
  children: ReactNode
  className?: string
}

/**
 * Bloco condicional com entrada/saída fluida (altura + opacidade + leve `y`, `REVEAL_VARIANTS`).
 * `initial={false}`: o que já está visível na montagem não anima. Recorte só durante a transição.
 * [DADO AUSENTE]: Figma sem protótipo para campos condicionais — curvas reaproveitadas de `motion.ts`.
 */
export function Reveal({ show, children, className }: RevealProps) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div key="reveal" variants={REVEAL_VARIANTS} initial="collapsed" animate="expanded" exit="collapsed" className={className}>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

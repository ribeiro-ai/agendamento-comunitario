import { motion, useReducedMotion } from 'motion/react'
import { DOT_WAVE, dotWaveTransition } from '../../../styles/motion'
import type { IconProps } from './createIcon'

/** Centros dos 3 pontos do vetor original (`Icon / Mais opções`, r 0.875, stroke 1.65). */
const DOTS = [3.875, 10, 16.125] as const

export interface IconMaisOpcoesProps extends IconProps {
  /** Contador da onda: cada mudança (e a montagem) dispara 1 micro-onda vertical nos 3 pontos. */
  wave?: number
}

/**
 * Figma `Icon / Mais opções` (4011:39991) — 20×20. Os 3 pontos viram `<motion.circle>` independentes (mesma geometria do path).
 * [DADO AUSENTE]: Figma sem protótipo para a onda — `DOT_WAVE` + `EASE_APPLE`; desligada com `prefers-reduced-motion`.
 */
export function IconMaisOpcoes({ wave = 0, className, ...props }: IconMaisOpcoesProps) {
  const reduce = useReducedMotion()
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false" className={className ? `shrink-0 ${className}` : 'shrink-0'} {...props}>
      {DOTS.map((cx, index) => (
        <motion.circle
          key={`${cx}-${wave}`}
          cx={cx}
          cy={10}
          r={0.875}
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={reduce ? undefined : DOT_WAVE}
          transition={dotWaveTransition(index)}
        />
      ))}
    </svg>
  )
}
IconMaisOpcoes.displayName = 'IconMaisOpcoes'

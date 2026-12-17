import { motion } from 'motion/react'
import { UI_COPY } from '../../copy/ui'
import { EASE_APPLE } from '../../styles/motion'
import { cn } from './cn'

export interface BrandLogoProps {
  /** sm 32px · md 44px (header mobile / sidebar) · lg 56px (modais de carregamento). */
  size?: 'sm' | 'md' | 'lg'
  /** Decorativo quando acompanhado do título da secretaria. */
  decorative?: boolean
  className?: string
}

const SIZE = {
  sm: 'size-8 rounded-lg',
  md: 'size-11 rounded-xl',
  lg: 'size-14 rounded-2xl',
} as const

/** Três arcos e pontos em simetria trigonal (120°) centrados em (22, 22) com margem generosa do limite azul. */
const ARCS = [
  'M 16.80 13.90 Q 22.00 23.90 27.20 13.90',
  'M 31.61 21.55 Q 20.35 21.05 26.41 30.55',
  'M 17.59 30.55 Q 23.65 21.05 12.39 21.55',
] as const

const DOTS = [
  { cx: 22.0, cy: 13.0 },
  { cx: 29.79, cy: 26.5 },
  { cx: 14.21, cy: 26.5 },
] as const

/**
 * Logotipo fictício ilustrativo (case white-label / NDA).
 * Por direitos de contrato e confidencialidade, a marca e o nome da instituição real não são divulgados.
 */
export function BrandLogo({ size = 'sm', decorative = false, className }: BrandLogoProps) {
  const isLoading = size === 'lg'

  return (
    <motion.span
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : UI_COPY.brandLogoAlt}
      aria-hidden={decorative || undefined}
      whileHover={isLoading ? undefined : { scale: 1.04 }}
      transition={{ duration: 0.24, ease: EASE_APPLE }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center border-2 border-subtle bg-action-primary text-on-primary',
        SIZE[size],
        isLoading ? 'drop-shadow-md' : 'drop-shadow-sm',
        className,
      )}
    >
      <motion.svg
        viewBox="0 0 44 44"
        fill="none"
        className="size-full"
        aria-hidden="true"
        animate={isLoading ? { rotate: 360 } : undefined}
        whileHover={isLoading ? undefined : { rotate: 120 }}
        transition={
          isLoading
            ? { duration: 8, ease: 'linear', repeat: Number.POSITIVE_INFINITY }
            : { duration: 0.55, ease: EASE_APPLE }
        }
      >
        {ARCS.map((d, index) => (
          <motion.path
            key={d}
            d={d}
            stroke="currentColor"
            strokeWidth="2.7"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: { duration: 0.45, ease: EASE_APPLE, delay: index * 0.07 },
              opacity: { duration: 0.14, delay: index * 0.07 },
            }}
          />
        ))}
        {DOTS.map((dot, index) => (
          <motion.circle
            key={`${dot.cx}-${dot.cy}`}
            cx={dot.cx}
            cy={dot.cy}
            r="2.25"
            fill="currentColor"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.28, ease: EASE_APPLE, delay: 0.18 + index * 0.07 }}
          />
        ))}
      </motion.svg>
    </motion.span>
  )
}

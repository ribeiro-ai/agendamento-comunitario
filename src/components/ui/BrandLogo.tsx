import { UI_COPY } from '../../copy/ui'
import { cn } from './cn'

export interface BrandLogoProps {
  /** sm 32px · md 44px (header mobile) · lg 56px (modais de carregamento). */
  size?: 'sm' | 'md' | 'lg'
  /** Decorativo quando acompanhado do título da secretaria. */
  decorative?: boolean
  className?: string
}

const SIZE = { sm: 'size-8', md: 'size-11', lg: 'size-14' } as const

/**
 * Logotipo fictício ilustrativo (case white-label / NDA).
 * Por direitos de contrato e confidencialidade, a marca e o nome da instituição real não são divulgados.
 */
export function BrandLogo({ size = 'sm', decorative = false, className }: BrandLogoProps) {
  return (
    <span
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : UI_COPY.brandLogoAlt}
      aria-hidden={decorative || undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full border-2 border-subtle bg-action-primary text-on-primary',
        SIZE[size],
        size === 'lg' ? 'drop-shadow-md' : 'drop-shadow-sm',
        className,
      )}
    >
      <svg viewBox="0 0 44 44" fill="none" className="size-full" aria-hidden="true">
        <path
          d="M12 22.5L22 13.5L32 22.5"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.5 21.5V30.5H28.5V21.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19.5 30.5V25.5C19.5 24.1193 20.6193 23 22 23C23.3807 23 24.5 24.1193 24.5 25.5V30.5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

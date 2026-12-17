import { motion } from 'motion/react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { TAP_SCALE } from '../../styles/motion'
import { cn, FOCUS_RING, FOCUS_RING_DESTRUCTIVE } from './cn'
import type { IconComponent } from './icons'

export type ButtonVariant = 'primary' | 'secondary' | 'destructive'

type NativeButton = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart' | 'style'>

export interface ButtonProps extends NativeButton {
  variant?: ButtonVariant
  /** Figma `Icon Asset` (instance swap). */
  icon?: IconComponent
  /** Figma `Icon` = Left | Right (None quando não há `icon`). */
  iconPosition?: 'left' | 'right'
  children: ReactNode
}

/** Figma `Button` (4011:35864): 44px mín., px 24 / py 12, gap 8, radius lg, label 14/20 Semibold. */
const VARIANT: Record<ButtonVariant, string> = {
  primary: cn(
    'bg-action-primary text-on-primary enabled:hover:bg-action-primary-hover',
    'disabled:bg-action-primary-disabled disabled:text-disabled',
    FOCUS_RING,
  ),
  secondary: cn(
    'border border-default bg-base text-primary enabled:hover:bg-action-secondary-hover',
    'focus-visible:border-brand disabled:border-subtle disabled:bg-action-secondary-disabled disabled:text-disabled',
    FOCUS_RING,
  ),
  destructive: cn(
    'bg-action-destructive text-on-destructive enabled:hover:bg-action-destructive-hover',
    'disabled:bg-action-secondary-disabled disabled:text-disabled',
    FOCUS_RING_DESTRUCTIVE,
  ),
}

const PADDING = { none: 'px-6', left: 'pl-3 pr-5', right: 'pl-5 pr-3' } as const

export function Button({ variant = 'primary', icon: Icon, iconPosition = 'left', type = 'button', className, children, disabled, ...props }: ButtonProps) {
  const position = Icon ? iconPosition : 'none'
  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileTap={disabled ? undefined : TAP_SCALE}
      className={cn(
        'inline-flex min-h-11 min-w-24 items-center justify-center gap-2 rounded-lg py-3 text-center text-sm font-semibold',
        'transition-colors disabled:cursor-not-allowed',
        PADDING[position],
        VARIANT[variant],
        className,
      )}
      {...props}
    >
      {Icon && position === 'left' && <Icon className="size-4.5" />}
      <span>{children}</span>
      {Icon && position === 'right' && <Icon className="size-4.5" />}
    </motion.button>
  )
}

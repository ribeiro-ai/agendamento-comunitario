import { motion } from 'motion/react'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { SPRING_HEIGHT } from '../../../styles/motion'
import { cn } from '../cn'
import { MOBILE_DIALOG_SURFACE } from './dialogStyles'

export interface DialogShellProps {
  /** Figma `Slot — Conteúdo` (gap 20). */
  children: ReactNode
  'aria-labelledby'?: string
  className?: string
}

/**
 * Figma `Dialog Shell — Mobile` (4017:40790): 361px, pad 24/16, radius 3xl, surface/l1 + border/subtle + shadow/xl.
 * Altura acompanha o conteúdo com `SPRING_HEIGHT` (ResizeObserver) e nunca passa de 100dvh (rola por dentro).
 */
export function DialogShell({ children, className, ...props }: DialogShellProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | 'auto'>('auto')
  useLayoutEffect(() => {
    const element = contentRef.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize?.[0]?.blockSize ?? element.offsetHeight))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return (
    <section
      aria-labelledby={props['aria-labelledby']}
      className={cn(MOBILE_DIALOG_SURFACE, 'flex max-h-dvh flex-col overflow-hidden', className)}
    >
      <motion.div initial={false} animate={{ height }} transition={SPRING_HEIGHT} className="min-h-0 overflow-y-auto">
        <div ref={contentRef} className="flex flex-col gap-5 px-4 py-6">
          {children}
        </div>
      </motion.div>
    </section>
  )
}

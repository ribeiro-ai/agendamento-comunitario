import { useEffect, useRef, useState, type ComponentPropsWithRef, type ReactNode, type RefObject } from 'react'
import { cn } from './cn'

export interface ScrollAreaProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'onScroll' | 'style' | 'ref'> {
  children: ReactNode
  /** Elemento rolável (foco/teclado do menu). */
  ref?: RefObject<HTMLDivElement | null>
  /** Classes do elemento rolável (padding). */
  className?: string
  /** Classes do conteúdo (direção, gap). */
  contentClassName?: string
  /** Classes da moldura (margens, tamanho no pai). */
  frameClassName?: string
}

/**
 * Área rolável com mini barra sempre visível enquanto houver conteúdo escondido (o iPadOS só mostra a nativa durante a rolagem).
 * Tudo à vista = sem barra. A barra é só indicação: não captura toque nem foco.
 * [DADO AUSENTE]: barra de rolagem sem desenho no Figma — 4px, radius full, border/strong (pedido do usuário 2026-12-15).
 */
export function ScrollArea({ children, ref, className, contentClassName, frameClassName, ...props }: ScrollAreaProps) {
  const ownRef = useRef<HTMLDivElement>(null)
  const scrollerRef = ref ?? ownRef
  const contentRef = useRef<HTMLDivElement>(null)
  const [thumb, setThumb] = useState<{ top: number; height: number } | null>(null)

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const measure = () => {
      const { scrollHeight, clientHeight, scrollTop } = scroller
      // Folga de 1px: alturas fracionadas não contam como conteúdo escondido.
      setThumb(scrollHeight - clientHeight > 1 ? { top: (scrollTop / scrollHeight) * 100, height: (clientHeight / scrollHeight) * 100 } : null)
    }
    measure()
    scroller.addEventListener('scroll', measure, { passive: true })
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    observer?.observe(scroller)
    if (contentRef.current) observer?.observe(contentRef.current)
    return () => {
      scroller.removeEventListener('scroll', measure)
      observer?.disconnect()
    }
  }, [scrollerRef])

  return (
    <div className={cn('relative flex min-h-0 flex-col', frameClassName)}>
      <div ref={scrollerRef} className={cn('min-h-0 flex-1 overflow-y-auto', className)} style={{ scrollbarWidth: 'none' }} {...props}>
        <div ref={contentRef} className={contentClassName}>
          {children}
        </div>
      </div>
      {thumb && (
        <div aria-hidden="true" data-scroll-hint className="pointer-events-none absolute inset-y-1 right-0.5 w-1">
          <div className="absolute inset-x-0 rounded-full" style={{ top: `${thumb.top}%`, height: `${thumb.height}%`, backgroundColor: 'var(--bd-strong)' }} />
        </div>
      )}
    </div>
  )
}

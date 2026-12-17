import { AnimatePresence, motion } from 'motion/react'
import { useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { MODAL_VARIANTS, SCRIM_VARIANTS, SHEET_VARIANTS } from '../../../styles/motion'
import { cn } from '../cn'
import { useDialogFocus } from '../useDialogFocus'

export interface DialogLayerProps {
  open: boolean
  onClose: () => void
  /** modal = centralizado (`MODAL_VARIANTS`) · sheet = preso à borda inferior (`SHEET_VARIANTS`). */
  placement?: 'modal' | 'sheet'
  /** Recebe os ids para `aria-labelledby`/`aria-describedby` do conteúdo. */
  children: (ids: { titleId: string; descriptionId: string }) => ReactNode
  /** Classes visuais do `<dialog>` (radius, fundo, borda, padding). */
  className?: string
  describedBy?: boolean
}

function Layer({ onClose, placement, children, className, describedBy }: Omit<DialogLayerProps, 'open'>) {
  const titleId = useId()
  const descriptionId = useId()
  const { ref, onKeyDown } = useDialogFocus<HTMLDialogElement>(onClose)
  const sheet = placement === 'sheet'
  return (
    <div className={cn('fixed inset-0 z-50 flex justify-center', sheet ? 'items-end' : 'items-center p-4')}>
      {/* [DADO AUSENTE]: clique no scrim fechar o diálogo — Figma sem protótipo; adotado só Esc + botões. */}
      <motion.div aria-hidden="true" className="absolute inset-0 bg-overlay-scrim" variants={SCRIM_VARIANTS} initial="enter" animate="center" exit="exit" />
      <motion.dialog
        ref={ref}
        open
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={describedBy ? descriptionId : undefined}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        variants={sheet ? SHEET_VARIANTS : MODAL_VARIANTS}
        initial="enter"
        animate="center"
        exit="exit"
        className={cn('relative inset-auto m-0 flex max-h-dvh flex-col overflow-y-auto text-primary outline-none', className)}
      >
        {children({ titleId, descriptionId })}
      </motion.dialog>
    </div>
  )
}

/**
 * Camada base dos modais e do bottom sheet: `<dialog open aria-modal="true">` + scrim `overlay/scrim` (`SCRIM_VARIANTS`) + Esc.
 * Em portal no `document.body`: o `fixed inset-0` cobre a viewport inteira (inclusive a margem de 16 da casca Desktop) sem ser
 * deslocado pelo `backdrop-blur`/transform da casca nem pelo scroll interno. Eventos React continuam subindo pela árvore original.
 */
export function DialogLayer({ open, ...props }: DialogLayerProps) {
  return createPortal(<AnimatePresence>{open && <Layer {...props} />}</AnimatePresence>, document.body)
}

import { ORGANISMS_COPY } from '../../../copy/organisms'
import { Button } from '../Button'
import { DialogLayer } from './DialogLayer'
import { MODAL_CARD } from './dialogStyles'

export interface ModalDiscardProps {
  open: boolean
  onKeepEditing: () => void
  onDiscard: () => void
}

/**
 * Figma `Modal — Descartar` (4011:41159): 448px, pad 24, gap 24, radius xl, background/neutral/base + border/subtle;
 * ações (4011:41167: primaryAxisAlignItems MAX → à direita, botões HUG) gap 16: Secondary "Continuar editando" + Destructive "Descartar". Esc = continuar editando.
 */
export function ModalDiscard({ open, onKeepEditing, onDiscard }: ModalDiscardProps) {
  const copy = ORGANISMS_COPY.discard
  return (
    <DialogLayer open={open} onClose={onKeepEditing} describedBy className={MODAL_CARD}>
      {({ titleId, descriptionId }) => (
        <>
          <div className="flex flex-col gap-2">
            <h2 id={titleId} className="text-lg font-semibold text-primary">
              {copy.title}
            </h2>
            <p id={descriptionId} className="text-sm text-secondary">
              {copy.description}
            </p>
          </div>
          <div className="flex items-center justify-end gap-4">
            <Button variant="secondary" onClick={onKeepEditing} data-autofocus>
              {copy.keepEditing}
            </Button>
            <Button variant="destructive" onClick={onDiscard}>
              {copy.discard}
            </Button>
          </div>
        </>
      )}
    </DialogLayer>
  )
}

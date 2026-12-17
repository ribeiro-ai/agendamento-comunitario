import type { SectorSlug } from '../../../config/house'
import { ORGANISMS_COPY } from '../../../copy/organisms'
import { IconButtonClose } from '../IconButton'
import { SelectMenu } from '../molecules/SelectMenu'
import { DialogLayer } from './DialogLayer'

export interface BottomSheetSectorProps {
  open: boolean
  value: SectorSlug | null
  onSelect: (sector: SectorSlug) => void
  onClose: () => void
  /** Figma `Mostrar handle`. */
  showHandle?: boolean
}

/**
 * Figma `Bottom Sheet — Setor` (4035:44028): 393px, pad 12/16/32, gap 12, radius 3xl no topo, surface/l1 + shadow/xl;
 * handle 36×4 (preenchido com border/default), cabeçalho (título sans/lg/Semibold + `Icon Button / Fechar`) e `Select Menu` Formulário.
 */
export function BottomSheetSector({ open, value, onSelect, onClose, showHandle = true }: BottomSheetSectorProps) {
  const copy = ORGANISMS_COPY.sectorSheet
  return (
    <DialogLayer
      open={open}
      onClose={onClose}
      placement="sheet"
      className="w-full max-w-98.25 items-center gap-3 rounded-t-3xl bg-surface-l1 px-4 pt-3 pb-8 shadow-xl"
    >
      {({ titleId }) => (
        <>
          {showHandle && <span aria-hidden="true" className="h-1 w-9 rounded-full" style={{ backgroundColor: 'var(--bd-default)' }} />}
          <div className="flex w-full items-center gap-3">
            <h2 id={titleId} className="min-w-0 flex-1 text-lg font-semibold text-primary">
              {copy.title}
            </h2>
            <IconButtonClose label={copy.close} onClick={onClose} />
          </div>
          <SelectMenu variant="form" fullWidth value={value} onClose={onClose} onSelect={(sector) => sector && onSelect(sector)} />
        </>
      )}
    </DialogLayer>
  )
}

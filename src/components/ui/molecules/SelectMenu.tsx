import { getSector, SECTORS, type SectorSlug } from '../../../config/house'
import { MOLECULES_COPY } from '../../../copy/molecules'
import { UI_COPY } from '../../../copy/ui'
import { cn } from '../cn'
import { IconCaretUp, IconFiltrar, SECTOR_ICON } from '../icons'
import { ScrollArea } from '../ScrollArea'
import { SECTOR_STYLE } from '../sectorStyles'
import { SelectOption } from '../SelectOption'
import { useMenuKeyboard } from '../useMenuKeyboard'

export interface SelectMenuProps {
  /** filter = Ativo "Todos os serviços"/"Setor específico" (com cabeçalho) · form = Ativo "Formulário" (sem cabeçalho). */
  variant: 'filter' | 'form'
  /** `null` = Todos os serviços (filtro) ou nada escolhido (formulário). */
  value: SectorSlug | null
  onSelect: (value: SectorSlug | null) => void
  onClose: () => void
  /** Ocupa a largura do pai (ex.: `Bottom Sheet — Setor`); padrão 240px. */
  fullWidth?: boolean
  className?: string
}

/**
 * Figma `Select Menu` (4011:36036): 240px, radius xl, background/neutral/base + borda border/status/brand + shadow/lg.
 * Cabeçalho (pad 12/16, gap 8, action/selection + borda inferior border/subtle, text/on/selection, Caret Up 12) repete o valor ativo
 * e fecha o menu; sem altura para todas as opções, elas rolam com `ScrollArea` (mini barra visível); opções (pad 4, gap 4) excluem o valor ativo. Figma pede `<ul role="listbox">`; usado `menu` + `menuitemradio` (Select Option).
 */
export function SelectMenu({ variant, value, onSelect, onClose, fullWidth = false, className }: SelectMenuProps) {
  const { ref, onKeyDown } = useMenuKeyboard<HTMLDivElement>(onClose)
  const filter = variant === 'filter'
  const options: (SectorSlug | null)[] = filter
    ? [...(value ? [null] : []), ...SECTORS.map((sector) => sector.slug).filter((slug) => slug !== value)]
    : SECTORS.map((sector) => sector.slug)
  const label = (slug: SectorSlug | null) => (slug ? getSector(slug).label : UI_COPY.allSectors)
  const HeaderIcon = value ? SECTOR_ICON[value] : null
  return (
    <div className={cn('flex min-h-0 flex-col', fullWidth ? 'w-full' : 'w-60', 'overflow-hidden rounded-xl border border-brand bg-base shadow-lg', className)}>
      {filter && (
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded="true"
          onClick={onClose}
          className="flex shrink-0 items-center gap-2 border-b border-subtle bg-action-selection px-4 py-3 text-left text-base text-on-selection outline-none focus-visible:shadow-ring-focus"
        >
          {HeaderIcon && value ? (
            <HeaderIcon className={cn('size-4.5', SECTOR_STYLE[value].text)} />
          ) : (
            <IconFiltrar className="size-4.5 text-on-selection" />
          )}
          <span className="min-w-0 flex-1 truncate">{label(value)}</span>
          <IconCaretUp className="size-3" />
        </button>
      )}
      <ScrollArea ref={ref} role="menu" tabIndex={-1} aria-label={MOLECULES_COPY.selectMenu.label} onKeyDown={onKeyDown} className="p-2" contentClassName="flex flex-col gap-2">
        {options.map((slug) => (
          <SelectOption
            key={slug ?? 'all'}
            tabIndex={-1}
            label={label(slug)}
            icon={slug ? SECTOR_ICON[slug] : undefined}
            iconClassName={slug ? SECTOR_STYLE[slug].text : undefined}
            selected={!filter && slug === value}
            onClick={() => onSelect(slug)}
          />
        ))}
      </ScrollArea>
    </div>
  )
}

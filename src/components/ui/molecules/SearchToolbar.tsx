import { MOLECULES_COPY } from '../../../copy/molecules'
import { Button } from '../Button'
import { cn } from '../cn'
import { IconUserPlus } from '../icons'
import { SearchInput, type SearchInputProps } from '../SearchInput'

export interface SearchToolbarProps {
  search: SearchInputProps
  onNewPatient: () => void
  className?: string
}

/** Figma `Search Toolbar` (4011:36338): gap 12; `Search Input` (preenche) + `Button` Primary "Novo cadastro" (User Plus). `role="search"`. */
export function SearchToolbar({ search, onNewPatient, className }: SearchToolbarProps) {
  return (
    <search className={cn('flex items-center gap-3', className)}>
      <SearchInput {...search} className={cn('min-w-0 flex-1', search.className)} />
      <Button icon={IconUserPlus} onClick={onNewPatient}>
        {MOLECULES_COPY.searchToolbar.newPatient}
      </Button>
    </search>
  )
}

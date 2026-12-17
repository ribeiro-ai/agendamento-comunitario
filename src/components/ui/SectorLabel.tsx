import { getSector, type SectorSlug } from '../../config/house'
import { cn } from './cn'
import { SECTOR_ICON } from './icons'
import { SECTOR_STYLE } from './sectorStyles'

export interface SectorLabelProps {
  sector: SectorSlug
  /** md = ícone 20 + sans/lg/Semibold · lg = ícone 22 + sans/2xl/Semibold. */
  size?: 'md' | 'lg'
  className?: string
}

/** Figma `Sector Label` (4011:35809): ícone na cor do setor + nome em text/neutral/primary. */
export function SectorLabel({ sector, size = 'md', className }: SectorLabelProps) {
  const Icon = SECTOR_ICON[sector]
  return (
    <span className={cn('inline-flex items-center text-primary', size === 'md' ? 'gap-2' : 'gap-3', className)}>
      <Icon className={cn(size === 'md' ? 'size-5' : 'size-5.5', SECTOR_STYLE[sector].text)} />
      <span className={cn('font-semibold', size === 'md' ? 'text-lg' : 'text-2xl')}>{getSector(sector).label}</span>
    </span>
  )
}

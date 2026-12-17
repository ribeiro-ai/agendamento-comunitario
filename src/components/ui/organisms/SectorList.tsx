import { motion } from 'motion/react'
import type { SectorSlug } from '../../../config/house'
import { ORGANISMS_COPY } from '../../../copy/organisms'
import { blockMotion } from '../../../styles/motion'
import { cn } from '../cn'
import { SectorCard, type SectorCardProps } from '../molecules/SectorCard'

export type SectorListItem = Pick<SectorCardProps, 'sector' | 'present' | 'absent' | 'scheduled' | 'ring'>

export interface SectorListProps {
  items: readonly SectorListItem[]
  onSelect: (sector: SectorSlug) => void
  className?: string
}

/** Figma `Sector List` (4014:9016): lista vertical de 5 `Sector Card`, gap 12. */
export function SectorList({ items, onSelect, className }: SectorListProps) {
  return (
    <ul aria-label={ORGANISMS_COPY.sectorList.label} className={cn('flex flex-col gap-3', className)}>
      {items.map((item, index) => (
        <motion.li key={item.sector} {...blockMotion(index)}>
          <SectorCard {...item} onClick={() => onSelect(item.sector)} />
        </motion.li>
      ))}
    </ul>
  )
}

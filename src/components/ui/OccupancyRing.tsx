import { motion, useReducedMotion } from 'motion/react'
import { getSector, type SectorSlug } from '../../config/house'
import { UI_COPY } from '../../copy/ui'
import { ringFillTransition } from '../../styles/motion'
import { cn } from './cn'
import { SECTOR_STYLE } from './sectorStyles'

export interface OccupancyRingProps {
  sector: SectorSlug
  /** Agendados ÷ capacidade (0–1). [DADO AUSENTE]: capacidade por setor — ver `house.ts`. */
  scheduledRatio: number
  /** Presentes ÷ capacidade (0–1). */
  presentRatio: number
  /** Percentual central (Figma "85%"). */
  percent: number
  className?: string
}

/* Figma: elipse 68×68, innerRadius 0.78 → espessura 34×0.22 ≈ 7.48 e raio médio 34×0.89 = 30.26. */
const SIZE = 68
const CENTER = SIZE / 2
const THICKNESS = 7.48
const RADIUS = 30.26
/** Contorno de 1px nas bordas interna e externa da trilha (dentro da espessura do anel). */
const EDGE = 1
const EDGE_RADII = [RADIUS + THICKNESS / 2 - EDGE / 2, RADIUS - THICKNESS / 2 + EDGE / 2]
const clamp = (value: number) => Math.min(1, Math.max(0, value))

/**
 * Figma `Occupancy Ring` (4014:8800): trilha surface/l3, arco agendados bar-subtle, arco presentes bar, percentual sans/sm/Semibold.
 * Arcos com pontas arredondadas e preenchimento animado de 0 ao valor (`pathLength` + `ringFillTransition`; imediato com reduced motion).
 * [DADO AUSENTE]: contorno da trilha (cor sutil do setor, surface/sector/bar-subtle/*) e pontas arredondadas não existem no Figma — adotados para a trilha
 * não sumir contra o hover do `Sector Card` (background/neutral/subtle).
 */
export function OccupancyRing({ sector, scheduledRatio, presentRatio, percent, className }: OccupancyRingProps) {
  const style = SECTOR_STYLE[sector]
  const reduce = useReducedMotion()
  const arcs = [
    { key: 'scheduled', color: style.barSubtleVar, ratio: clamp(scheduledRatio) },
    { key: 'present', color: style.barVar, ratio: clamp(presentRatio) },
  ]
  return (
    <div className={cn('relative inline-flex size-17 shrink-0 items-center justify-center', className)}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" className="absolute inset-0 -rotate-90">
        <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" strokeWidth={THICKNESS} style={{ stroke: 'var(--bg-surface-l3)' }} />
        {EDGE_RADII.map((radius) => (
          <circle key={radius} data-ring="edge" cx={CENTER} cy={CENTER} r={radius} fill="none" strokeWidth={EDGE} style={{ stroke: style.barSubtleVar }} />
        ))}
        {arcs.map(
          (arc, index) =>
            arc.ratio > 0 && (
              <motion.circle
                key={arc.key}
                data-ring={arc.key}
                cx={CENTER}
                cy={CENTER}
                r={RADIUS}
                fill="none"
                strokeWidth={THICKNESS}
                strokeLinecap="round"
                initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: arc.ratio, opacity: 1 }}
                transition={reduce ? { duration: 0 } : ringFillTransition(index)}
                style={{ stroke: arc.color }}
              />
            ),
        )}
      </svg>
      <span aria-hidden="true" className="relative text-center text-sm font-semibold text-primary">
        {UI_COPY.percent(percent)}
      </span>
      <span className="sr-only">{UI_COPY.occupancy(getSector(sector).label, percent)}</span>
    </div>
  )
}

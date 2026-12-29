import type { SectorListItem } from '../../components/ui/organisms'
import { getSector } from '../../config/house'
import type { PatientListItem, SectorOccupancy } from '../../domain/types'
import { maskIdentifierSummary } from '../../domain/validation'
import { PAGES_COPY } from '../../copy/pages'

/** `Sector Card` + `Occupancy Ring` a partir da ocupação. Sem capacidade conhecida, os arcos usam presentes/agendados. */
export function toSectorItem(row: SectorOccupancy): SectorListItem {
  const base = row.capacity ?? Math.max(row.scheduled, 1)
  return {
    sector: row.sector,
    present: row.present,
    absent: row.absent,
    scheduled: row.scheduled,
    ring: { scheduledRatio: row.scheduled / base, presentRatio: row.present / base, percent: row.occupancyPercent ?? Math.round((row.present / base) * 100) },
  }
}

const FORMULA_PREFIX = /^[\t\r]|^\s*[=+\-@]/
const cell = (value: string) => {
  const safe = FORMULA_PREFIX.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}

/** CSV do "Baixar CSV" (Setor aberto). [DADO AUSENTE]: colunas do arquivo — adotadas as visíveis na linha expandida. */
export function toCsv(items: readonly PatientListItem[]): string {
  const copy = PAGES_COPY.setores
  const rows = items.map(({ patient, activeBooking }) => [
    patient.fullName,
    maskIdentifierSummary(patient.phoneLast4, patient.contactKind),
    activeBooking ? getSector(activeBooking.sector).label : '',
    activeBooking?.theme ?? '',
    activeBooking?.checkedInAt ? copy.csvPresent : copy.csvAbsent,
  ])
  return [copy.csvHeader, ...rows].map((row) => row.map(cell).join(';')).join('\n')
}

export function downloadCsv(filename: string, content: string) {
  if (typeof URL.createObjectURL !== 'function') return
  const url = URL.createObjectURL(new Blob([`﻿${content}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

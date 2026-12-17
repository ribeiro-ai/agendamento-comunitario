import type { IsoDate } from '../../domain/types'
import { toIsoDate } from '../../domain/validation'

export interface MonthRef {
  year: number
  month: number
}

export const monthOf = (iso: IsoDate): MonthRef => ({ year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) - 1 })
export const monthKey = ({ year, month }: MonthRef) => `${year}-${String(month + 1).padStart(2, '0')}`

/** Semanas completas (Dom→Sáb) que cobrem o mês — Figma "Grade do mês" 7×5 com dias de fora (State=outside). */
export function monthCells({ year, month }: MonthRef, minWeeks = 0): { iso: IsoDate; day: number; outside: boolean }[] {
  const lead = new Date(year, month, 1).getDay()
  const last = new Date(year, month + 1, 0)
  const total = Math.max(lead + last.getDate() + (6 - last.getDay()), minWeeks * 7)
  return Array.from({ length: total }, (_, index) => {
    const date = new Date(year, month, 1 - lead + index)
    return { iso: toIsoDate(date), day: date.getDate(), outside: date.getMonth() !== month }
  })
}

/** `monthCells` agrupado em semanas de 7 dias; `minWeeks` completa com mais dias do mês seguinte. */
export function monthWeeks(month: MonthRef, minWeeks = 0) {
  const cells = monthCells(month, minWeeks)
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7))
}

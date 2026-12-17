import type { CalendarEventType } from '../../domain/types'

/** Cor por Tipo de evento (Figma: surface/status/brand | info | positive | warning). */
export const EVENT_COLOR: Record<CalendarEventType, string> = {
  hospital: 'bg-status-brand',
  mutirao: 'bg-status-info',
  oficina: 'bg-status-positive',
  'sem-atividade': 'bg-status-warning',
}

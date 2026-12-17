import type { CalendarEventType } from '../domain/types'

/**
 * Textos dos átomos (case white-label / NDA).
 */
export const UI_COPY = {
  brandLogoAlt: 'Logotipo ilustrativo — Atendimento Comunitário (projeto white-label)',
  attendance: {
    noBooking: 'Sem agendamento',
    scheduled: (sector: string) => `${sector} — agendado`,
    checkedIn: (sector: string) => `${sector} — check-in confirmado`,
  },
  iconButton: {
    expand: 'Expandir detalhes',
    more: 'Mais opções',
    previousMonth: 'Mês anterior',
    nextMonth: 'Próximo mês',
  },
  search: {
    placeholder: 'Buscar pelo nome...',
    label: 'Buscar pelo nome',
    clear: 'Limpar busca',
  },
  allSectors: 'Todos os serviços',
  countdown: (seconds: number) => `Voltando para a lista em ${seconds}s`,
  percent: (value: number) => `${value}%`,
  occupancy: (sector: string, percent: number) => `Ocupação de ${sector}: ${percent}%`,
  calendarEventType: {
    hospital: 'Atendimento',
    mutirao: 'Mutirão',
    oficina: 'Oficina',
    'sem-atividade': 'Sem atividade',
  } satisfies Record<CalendarEventType, string>,
} as const

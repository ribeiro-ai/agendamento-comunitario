import type { CalendarEventType } from '../domain/types'

/**
 * Textos das moléculas (case white-label / NDA).
 */
export const MOLECULES_COPY = {
  tableHeader: { sectorFilter: 'Filtrar por serviço' },
  patientRow: {
    nameLabel: 'Nome',
    whatsappLabel: 'Final do WhatsApp',
    sectorLabel: 'Serviço',
    birthLabel: 'Nascimento',
    themeLabel: 'Motivo do atendimento',
    bookingLabel: 'Agendamento',
    noActiveBooking: 'Nenhum agendamento ativo',
    schedule: 'Agendar',
    expand: (name: string) => `Expandir detalhes de ${name}`,
    collapse: (name: string) => `Recolher detalhes de ${name}`,
    more: (name: string) => `Mais opções para ${name}`,
    checkIn: (name: string) => `Confirmar presença de ${name}`,
    undoCheckIn: (name: string) => `Desfazer check-in de ${name}`,
    bookingDateWarning: (date: string) => `Este agendamento está marcado para o dia ${date}.`,
  },
  rowActionMenu: {
    label: 'Ações do usuário',
    'check-in': 'Fazer check-in',
    'edit-patient': 'Editar cadastro',
    'new-booking': 'Agendar',
    reschedule: 'Reagendar',
    'cancel-booking': 'Cancelar agendamento',
  },
  selectMenu: {
    label: 'Serviços',
  },
  navGroup: {
    sectors: 'Serviços',
    toggle: 'Abrir ou recolher submenu de serviços',
  },
  searchToolbar: { newPatient: 'Novo cadastro' },
  emptySearch: {
    title: 'Nenhum usuário encontrado',
    description: 'Verifique o nome digitado ou cadastre um novo usuário.',
    action: 'Novo cadastro',
  },
  emptyToday: {
    title: 'Nenhum atendimento hoje',
    description: 'A listagem do dia fica disponível nos dias de atendimento.',
    action: 'Voltar para o agendamento',
  },
  pageHeader: {
    title: 'Bem-vindo à secretaria.',
    subtitle: 'Listagem para os agendados do dia',
  },
  summary: { name: 'Nome', sector: 'Serviço', date: 'Data', theme: 'Tema' },
  textField: { requiredHelper: 'Campo obrigatório.' },
  selectField: { label: 'Serviço', placeholder: 'Selecione o serviço', helper: 'Selecione o serviço de atendimento.' },
  dateSelector: { title: 'Selecione a data do atendimento:' },
  monthsShort: ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'],
  weekdaysShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
  statCard: {
    scheduled: 'Agendados',
    presentOf: 'presentes de',
    scheduledSuffix: 'agendados',
  },
  calendar: {
    more: (count: number) => `+${count} mais`,
    today: 'Hoje',
    previousEvent: 'Evento anterior',
    nextEvent: 'Próximo evento',
    month: 'Mês',
    list: 'Lista',
    viewLegend: 'Visão do calendário',
    legendLabel: 'Legenda dos eventos',
    eventTypeLong: {
      hospital: 'Atendimento',
      mutirao: 'Mutirão',
      oficina: 'Oficina · Domingo',
      'sem-atividade': 'Sem atividade',
    } satisfies Record<CalendarEventType, string>,
  },
  sectorCard: { present: 'presentes', absent: 'ausentes', scheduled: 'agendados' },
  stepProgress: {
    steps: ['Identificação', 'Agendamento'],
    label: (step: number, total: number, name: string) => `Etapa ${step} de ${total} · ${name}`,
  },
} as const

/** Segmento de mensagem rica: `strong` = Semi Bold text/neutral/primary. */
export type RichSegment = readonly [text: string, strong: boolean]

/**
 * Textos dos organismos (case white-label / NDA).
 */
export const ORGANISMS_COPY = {
  sidebar: {
    title: 'Secretaria',
    subtitle: 'Atendimento Comunitário',
    homeLink: 'Secretaria — ir para o início',
    navLabel: 'Navegação principal',
    items: {
      buscar: 'Buscar',
      agendar: 'Agendar',
      assistencia: 'Assistência',
      calendario: 'Calendário',
      configuracoes: 'Configurações',
    },
    collapse: 'Minimizar menu',
    expand: 'Expandir menu',
  },
  tableCard: {
    label: 'Usuários do dia',
  },
  sectorList: {
    label: 'Serviços',
  },
  confirm: {
    title: 'Confirmar presença?',
    description: 'Faça o check-in rápido de quem acabou de chegar.',
    name: 'Nome',
    sector: 'Serviço',
    booking: 'Agendamento',
    back: 'Voltar',
    confirm: 'Confirmar presença',
  },
  discard: {
    title: 'Descartar este cadastro?',
    description: 'Os dados preenchidos não serão salvos.',
    keepEditing: 'Continuar editando',
    discard: 'Descartar',
  },
  feedback: {
    successTitle: 'Agendamento concluído',
    success: (name: string, sector: string, date: string): RichSegment[] => [
      ['O agendamento de ', false],
      [name, true],
      [' em ', false],
      [sector, true],
      [' foi registrado para ', false],
      [date, true],
      ['.', false],
    ],
    errorTitle: 'Não foi possível concluir o agendamento',
    error: (name: string, sector: string, date: string): RichSegment[] => [
      ['Não foi possível registrar o agendamento de ', false],
      [name, true],
      [' em ', false],
      [sector, true],
      [' para ', false],
      [date, true],
      ['. Os dados preenchidos foram mantidos.', false],
    ],
    backToForm: 'Voltar ao cadastro',
    retry: 'Tentar novamente',
  },
  sectorSheet: {
    title: 'Selecione o serviço',
    close: 'Fechar',
  },
  mobileHeader: {
    title: 'Secretaria',
    homeLink: 'Secretaria — ir para o início',
    newBooking: 'Novo agendamento',
  },
} as const

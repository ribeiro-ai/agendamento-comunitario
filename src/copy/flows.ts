/**
 * Textos dos fluxos Mobile (case white-label / NDA).
 */
const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? fullName

export const FLOWS_COPY = {
  firstName,
  home: {
    listTitle: 'Lista de agendados',
    newPatient: 'Novo cadastro',
    filter: 'Filtrar por setor',
  },
  checkIn: {
    title: 'Confirmar presença?',
    description: 'Faça o check-in rápido de quem acabou de chegar.',
    confirm: 'Fazer check-in',
    back: 'Voltar',
    error: 'Não foi possível confirmar a presença. Tente novamente ou verifique a conexão.',
  },
  undoCheckIn: {
    title: 'Desfazer check-in?',
    description: 'A presença será removida e o check-in poderá ser feito de novo.',
    confirm: 'Desfazer check-in',
    back: 'Voltar',
    done: 'Check-in desfeito',
    error: 'Não foi possível desfazer o check-in. Tente novamente ou verifique a conexão.',
  },
  identify: {
    name: 'Nome completo do usuário',
    nameHelper: 'Nome e sobrenome obrigatórios.',
    whatsapp: 'WhatsApp com DDD',
    whatsappHelper: 'Usado para evitar duplicidades.',
    cpfPrefix: '5 primeiros dígitos do CPF',
    cpfPrefixPlaceholder: 'Ex.: 482.19',
    cpfPrefixHelper: 'Alternativa para quem não possui celular.',
    switchToCpf: 'Sem celular? Usar 5 dígitos do CPF',
    switchToWhatsapp: 'Informar WhatsApp',
    birth: 'Data de nascimento',
    birthPlaceholder: 'DD / MM / AAAA',
    birthHelper: 'DD / MM / AAAA',
    clear: 'Limpar',
    back: 'Voltar',
    next: 'Continuar',
    notice: 'Uso interno da secretaria',
  },
  schedule: {
    sector: 'Setor de atendimento',
    sectorPlaceholder: 'Selecione o setor',
    theme: 'Motivo do atendimento',
    themeHelper: 'Conforme registrado na triagem.',
    back: 'Voltar',
    confirm: 'Confirmar',
  },
  progress: {
    wait: 'Aguarde um instante...',
    registering: { title: 'Registrando agendamento...', description: 'Salvando a vaga no sistema.' },
    updating: { title: 'Atualizando agendamento...', description: 'Salvando as alterações no sistema.' },
    cancelling: { title: 'Cancelando agendamento...', description: 'Liberando a vaga no sistema.' },
  },
  done: {
    booked: 'Agendamento confirmado',
    checkedIn: 'Check-in confirmado',
    updated: 'Agendamento atualizado',
    updatedSummary: (name: string, sector: string, date: string, theme: string | null) =>
      [name, sector, date, theme ? `Tema: ${theme}` : null].filter(Boolean).join(' · ') + '.',
    cancelled: 'Agendamento cancelado',
    cancelledDescription: 'A vaga foi liberada e já está disponível para novo agendamento.',
    home: 'Voltar para a secretaria',
  },
  active: {
    futureTitle: (name: string) => `${firstName(name)} já possui agendamento ativo no momento`,
    todayTitle: (name: string) => `${firstName(name)} está agendado hoje.`,
    reschedule: 'Reagendar atendimento',
    checkIn: 'Fazer check-in',
    cancel: 'Cancelar agendamento',
    backToList: 'Voltar para a lista',
  },
  editConfirm: {
    title: 'Deseja editar o agendamento?',
    description: 'É possível alterar setor, motivo do atendimento e data de acordo com a disponibilidade.',
    back: 'Voltar',
    next: 'Continuar',
  },
  edit: { title: 'Alteração de agendamento' },
  cancelConfirm: {
    title: 'Cancelar agendamento?',
    description: (name: string) => `A vaga atual de ${firstName(name)} será liberada imediatamente.`,
    back: 'Voltar',
    confirm: 'Confirmar',
  },
  errors: {
    consultTitle: 'Não foi possível consultar o cadastro',
    consultDescription: 'Falha de comunicação ao verificar o usuário. Tente novamente ou verifique a conexão.',
    registerTitle: 'Não foi possível concluir',
    registerDescription: 'Falha de comunicação com o sistema. Tente novamente ou verifique a conexão.',
    retry: 'Tentar novamente',
  },
} as const

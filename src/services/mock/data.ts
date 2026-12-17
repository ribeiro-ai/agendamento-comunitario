import type { SectorSlug } from '../../config/house'
import type { CalendarEvent, CalendarEventType } from '../../domain/types'
import { PROGRAM_2027 } from './calendar2027'

/**
 * Massa ilustrativa do modo `mock` (case white-label / NDA).
 */
export type SeedWhen = 'today' | 'next' | 'none'

export interface SeedPatient {
  name: string
  last4: string
  birth: string
  booking: { when: Exclude<SeedWhen, 'none'>; sector: SectorSlug; theme: string | null; checkedIn: boolean } | null
  /** WhatsApp completo (só dígitos); padrão `2198000` + final. */
  whatsapp?: string
}

const today = (sector: SectorSlug, theme: string | null, checkedIn = false) => ({ when: 'today' as const, sector, theme, checkedIn })
const next = (sector: SectorSlug, theme: string | null) => ({ when: 'next' as const, sector, theme, checkedIn: false })

export const SEED_PATIENTS: SeedPatient[] = [
  { name: 'Ana Paula Ferreira', last4: '3150', birth: '1978-03-22', booking: today('bem-estar', 'Ansiedade e insônia') },
  { name: 'Carlos Eduardo Pires', last4: '4402', birth: '1969-11-04', booking: today('saude-fisica', 'Dor crônica') },
  { name: 'Gabriel Ribeiro Alves', last4: '9999', birth: '1994-05-30', whatsapp: '21999999999', booking: today('psicologia', 'Ansiedade e solidão') },
  { name: 'Daniel Moreira Costa', last4: '9134', birth: '1985-07-12', booking: today('reabilitacao', null) },
  { name: 'Helena Martins Duarte', last4: '7045', birth: '1990-01-18', booking: today('assistencia-social', null, true) },
  { name: 'Renato Carvalho', last4: '5743', birth: '1972-09-09', booking: today('bem-estar', 'Preocupação excessiva') },
  { name: 'João Batista Ramos', last4: '1598', birth: '1961-02-27', booking: today('saude-fisica', 'Recuperação pós-operatória') },
  { name: 'Luciana Freitas', last4: '8260', birth: '1988-06-03', booking: today('psicologia', 'Autoconfiança') },
  { name: 'Marcos Vinícius Lima', last4: '7612', birth: '1979-12-15', booking: today('reabilitacao', null) },
  { name: 'Maria Aparecida Conceição', last4: '5318', birth: '1958-08-21', booking: today('assistencia-social', null) },
  { name: 'Patrícia Nogueira Silva', last4: '4091', birth: '1983-04-30', booking: today('bem-estar', 'Ansiedade') },
  { name: 'Sônia Regina Barbosa', last4: '4319', birth: '1966-10-10', booking: today('reabilitacao', null) },
  { name: 'Antônio Carlos Vieira', last4: '2231', birth: '1955-05-05', booking: today('bem-estar', 'Luto recente') },
  { name: 'Bruna Castro Nunes', last4: '6670', birth: '1995-03-14', booking: today('bem-estar', 'Estresse no trabalho') },
  { name: 'Cláudia Regina Lopes', last4: '3382', birth: '1971-07-07', booking: today('bem-estar', 'Tristeza persistente') },
  { name: 'Edson Luiz Barreto', last4: '1045', birth: '1964-01-29', booking: today('bem-estar', 'Dificuldade para dormir') },
  { name: 'Elisa Andrade Rocha', last4: '8812', birth: '1992-11-23', booking: today('bem-estar', 'Conflitos familiares') },
  { name: 'Fábio Henrique Torres', last4: '5590', birth: '1987-02-08', booking: today('bem-estar', 'Medo e angústia') },
  { name: 'Isabel Cristina Moura', last4: '7723', birth: '1976-09-19', booking: today('bem-estar', 'Cansaço constante') },
  { name: 'José Roberto Teles', last4: '4467', birth: '1960-12-01', booking: today('bem-estar', 'Irritabilidade') },
  { name: 'Lúcia Helena Prado', last4: '9021', birth: '1968-04-11', booking: today('bem-estar', 'Ansiedade') },
  { name: 'Paulo Sérgio Machado', last4: '3316', birth: '1974-06-26', booking: today('bem-estar', 'Crises de choro') },
  { name: 'Rosana Aparecida Silva', last4: '6204', birth: '1981-08-02', booking: today('bem-estar', 'Desânimo', true) },
  { name: 'Vera Lúcia Campos', last4: '1187', birth: '1959-10-30', booking: today('bem-estar', 'Insônia', true) },
  { name: 'Beatriz Souza Lima', last4: '2087', birth: '1982-06-17', booking: null },
  { name: 'Beatriz Souza Martins', last4: '5520', birth: '1990-02-02', booking: next('reabilitacao', null) },
  { name: 'Beatriz Teixeira Gomes', last4: '3904', birth: '1986-12-12', booking: next('psicologia', 'Autoconfiança') },
  { name: 'Ana Paula Moreira Dias', last4: '6138', birth: '1977-03-03', booking: next('saude-fisica', 'Dor nas costas') },
  // Massa complementar para setores com poucos assistidos na lista do dia
  { name: 'Eduardo Santos Oliveira', last4: '1421', birth: '1975-05-11', booking: today('saude-fisica', 'Dores lombares') },
  { name: 'Fernanda Costa Azevedo', last4: '2834', birth: '1981-09-23', booking: today('saude-fisica', 'Recuperação articular', true) },
  { name: 'Gustavo Henrique Moraes', last4: '3945', birth: '1967-01-14', booking: today('saude-fisica', 'Inflamação crônica') },
  { name: 'Isabela Peixoto Ramos', last4: '4756', birth: '1993-07-08', booking: today('saude-fisica', 'Enxaqueca persistente') },
  { name: 'Jorge Luiz Vasconcelos', last4: '5867', birth: '1957-11-19', booking: today('saude-fisica', 'Pós-cirúrgico cardíaco', true) },
  { name: 'Larissa Mendonça Braga', last4: '6978', birth: '1989-04-02', booking: today('saude-fisica', 'Tendinite severa') },
  { name: 'Marcelo Augusto Duarte', last4: '7189', birth: '1973-12-25', booking: today('saude-fisica', 'Dores musculares') },
  { name: 'Natália Ferreira Cunha', last4: '8290', birth: '1984-08-16', booking: today('saude-fisica', 'Gastrite crônica') },
  { name: 'Otávio Ribeiro Gomes', last4: '1342', birth: '1970-02-09', booking: today('psicologia', 'Compulsão e ansiedade', true) },
  { name: 'Priscila Almeida Teixeira', last4: '2453', birth: '1991-06-21', booking: today('psicologia', 'Insegurança profissional') },
  { name: 'Rafael Cardoso Nogueira', last4: '3564', birth: '1980-10-03', booking: today('psicologia', 'Bloqueio emocional') },
  { name: 'Simone Martins Cavalcanti', last4: '4675', birth: '1977-03-29', booking: today('psicologia', 'Síndrome do pânico', true) },
  { name: 'Thiago Barbosa Rezende', last4: '5786', birth: '1986-07-17', booking: today('psicologia', 'Fobia social') },
  { name: 'Vanessa Pereira Machado', last4: '6897', birth: '1994-11-08', booking: today('psicologia', 'Dificuldade de concentração') },
  { name: 'Wagner Lopes Santana', last4: '7908', birth: '1965-05-30', booking: today('psicologia', 'Traumas familiares') },
  { name: 'Amanda Correia Silveira', last4: '1851', birth: '1988-01-12', booking: today('reabilitacao', null) },
  { name: 'Bruno César Farias', last4: '2962', birth: '1979-04-24', booking: today('reabilitacao', null) },
  { name: 'Camila Rodrigues Bastos', last4: '3073', birth: '1992-08-05', booking: today('reabilitacao', null) },
  { name: 'Diego Monteiro Sampaio', last4: '4184', birth: '1983-12-19', booking: today('reabilitacao', null, true) },
  { name: 'Eliane Fonseca Miranda', last4: '5295', birth: '1969-09-01', booking: today('reabilitacao', null) },
  { name: 'Felipe Tavares Guimarães', last4: '6306', birth: '1996-02-27', booking: today('reabilitacao', null) },
  { name: 'Gisele Pacheco Araújo', last4: '1507', birth: '1974-06-14', booking: today('assistencia-social', null, true) },
  { name: 'Henrique Dias Batista', last4: '2618', birth: '1963-10-28', booking: today('assistencia-social', null) },
  { name: 'Juliana Vieira Andrade', last4: '3729', birth: '1987-03-07', booking: today('assistencia-social', null) },
  { name: 'Leandro Souza Pinheiro', last4: '4830', birth: '1981-07-22', booking: today('assistencia-social', null) },
  { name: 'Mônica Queiroz Castro', last4: '5941', birth: '1971-11-15', booking: today('assistencia-social', null) },
]

/**
 * Capacidade provisória por setor/dia (base do `Occupancy Ring`). [DADO AUSENTE]: capacidade real por setor.
 * Presentes, ausentes, agendados e percentual são calculados dinamicamente a partir dos agendamentos da data.
 */
export const SEED_SECTOR_CAPACITY: Record<SectorSlug, number> = {
  'bem-estar': 20,
  'saude-fisica': 12,
  psicologia: 12,
  reabilitacao: 12,
  'assistencia-social': 10,
}

const event = (date: string, type: CalendarEventType, title: string, description: string | null): Omit<CalendarEvent, 'id'> => ({ date, type, title, description })

/** Calendário — Fevereiro 2027: Visão Lista do Figma (`4014:15617`) · demais meses: `PROGRAM_2027`. */
export const SEED_EVENTS: CalendarEvent[] = [
  // Programação anual no lugar de "Mutirão de abertura" do Figma (decisão do usuário 2026-12-15).
  event('2027-02-02', 'mutirao', 'Mutirão de abertura da temporada', null),
  event('2027-02-04', 'sem-atividade', 'Sem atendimento — Carnaval', 'Não há atendimentos nesta quinta-feira por causa do Carnaval.'),
  event('2027-02-09', 'sem-atividade', 'Sem atividade — Carnaval', 'Não há atividades nesta terça-feira por causa do Carnaval.'),
  event('2027-02-11', 'sem-atividade', 'Sem atendimento — Carnaval', 'Não há atendimentos nesta quinta-feira por causa do Carnaval.'),
  event(
    '2027-02-16',
    'mutirao',
    'Abertura anual com acolhimento e triagem comunitária',
    'Encontro de abertura da temporada com acolhimento e triagem para a comunidade.',
  ),
  event(
    '2027-02-18',
    'hospital',
    'Abertura da agenda de serviços',
    'Primeiro dia de atendimentos comunitários em 2027. A partir desta data, a secretaria já pode registrar novos agendamentos nos serviços.',
  ),
  event('2027-02-18', 'hospital', 'Atendimento', 'Dia de atendimentos comunitários.'),
  event('2027-02-23', 'mutirao', 'Roda de conversa comunitária', 'Encontro aberto de escuta e orientação comunitária.'),
  event('2027-02-25', 'hospital', 'Atendimento', 'Dia de atendimentos comunitários.'),
  event('2027-02-28', 'oficina', 'Capacitação de voluntários — Todos', 'Domingo de formação e alinhamento com toda a equipe voluntária.'),
  ...PROGRAM_2027,
]
  .sort((a, b) => a.date.localeCompare(b.date))
  .map((item, index) => ({ ...item, id: `evt-${index + 1}` }))

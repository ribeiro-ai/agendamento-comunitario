/**
 * Contratos da camada de dados da Secretaria (Case White-Label · NDA).
 * Nesta demonstração interativa de portfólio, todos os contratos são servidos em memória
 * por `src/services/mock` — sem integração com banco de dados ou API externa.
 * Erros de negócio/infra são lançados como `ServiceError` (`src/domain/types.ts`).
 */
import type {
  Booking,
  CalendarEvent,
  DateSlot,
  IsoDate,
  Patient,
  PatientIdentity,
  PatientListItem,
  SectorOccupancy,
  SectorSlug,
} from '../domain/types'

/** 1 · Home — Listagem do Dia + Check-in rápido (Mobile 00/00b/00c, Desktop/Tablet 01 · Home). */
export interface DayListService {
  /** Dia de atendimento corrente no fuso America/Sao_Paulo. */
  getServiceDay(): IsoDate
  /** Agendamentos ativos do dia; `sector` filtra pelo `Select Trigger` de setor. */
  listDay(date: IsoDate, sector: SectorSlug | null, signal?: AbortSignal): Promise<PatientListItem[]>
  /** RPC `mark_attendance` — "Fast check-in (Confirmação)". */
  checkIn(bookingId: string): Promise<Booking>
  /** Reverte um check-in feito por engano. */
  undoCheckIn(bookingId: string): Promise<Booking>
}

/** 2 · Busca — cadastro e ações por assistido (`Search Toolbar`, `Patient List Row`, `Row Action Menu`). */
export interface PatientService {
  /** Busca por trecho do nome (normalizado sem acento). */
  search(query: string, signal?: AbortSignal): Promise<PatientListItem[]>
  /** "Assistência — Lista": todos os assistidos cadastrados. */
  listAll(signal?: AbortSignal): Promise<PatientListItem[]>
  /**
   * Fluxo mobile "Identificação (1/2)": localiza o assistido pela identidade.
   * [DADO AUSENTE]: regra de correspondência — adotado WhatsApp + data de nascimento. `null` = novo cadastro.
   */
  lookup(identity: PatientIdentity, signal?: AbortSignal): Promise<PatientListItem | null>
  /** "Novo cadastro — Validação de campos". Lança `conflict` se a identidade já existir. */
  create(identity: PatientIdentity): Promise<Patient>
  /**
   * Ação "Editar cadastro".
   * [DADO AUSENTE]: payload de edição (quais campos podem mudar) e regra de conflito de identidade não definidos.
   */
  update(patientId: string, changes: Partial<PatientIdentity>): Promise<Patient>
}

export interface CreateBookingInput {
  patientId: string
  sector: SectorSlug
  /** `null` quando o setor não exige "Motivo do atendimento". */
  theme: string | null
  date: IsoDate
}

/** 3 · Assistência e Agendamento — novo, edição (reagendar) e cancelamento. */
export interface BookingService {
  /** Datas ofertadas no `Date Selector Group` (`Date Option Card`). [DADO AUSENTE]: quantidade de datas e janela (Readme: 2–3 semanas). */
  getAvailableDates(sector: SectorSlug): Promise<DateSlot[]>
  /** RPC `create_desk_booking`. Lança `conflict` (1 agendamento ativo por vez) ou `capacity`. */
  create(input: CreateBookingInput): Promise<Booking>
  /** RPC `reschedule_booking` (atômico) — fluxo "03 · Edição de Agendamento". */
  reschedule(bookingId: string, newDate: IsoDate): Promise<Booking>
  /**
   * Fluxo de edição com troca de setor/motivo do atendimento.
   * [DADO AUSENTE]: se a edição permite trocar setor/tema ou só a data (Mobile "03 — Editar agendamento").
   */
  update(bookingId: string, input: Omit<CreateBookingInput, 'patientId'>): Promise<Booking>
  /** RPC `cancel_booking` — fluxo "04 · Cancelamento". */
  cancel(bookingId: string): Promise<void>
}

/** 4 · Setores — ocupação por setor (`Sector List`, `Sector Card`, `Occupancy Ring`). */
export interface SectorService {
  listOccupancy(date: IsoDate, signal?: AbortSignal): Promise<SectorOccupancy[]>
  /** "Setores — Setor aberto": assistidos do setor no dia. */
  listSectorPatients(date: IsoDate, sector: SectorSlug, signal?: AbortSignal): Promise<PatientListItem[]>
}

/** 5 · Calendário — visão Mês e Lista (`Calendar Day Cell`, `Calendar Event Row`, `Calendar Legend`). */
export interface CalendarService {
  /**
   * Eventos do intervalo `[from, to]` (Atendimento/Mutirão/Oficina/Sem atividade).
   */
  listEvents(from: IsoDate, to: IsoDate, signal?: AbortSignal): Promise<CalendarEvent[]>
}

/**
 * Acesso da Secretaria.
 * [DADO AUSENTE]: fluxo de login (Readme cita "login forte (2FA)"), sem telas no Figma v1.4/v1.6.
 */
export interface AuthService {
  isAuthenticated(): Promise<boolean>
}

export interface AppServices {
  auth: AuthService
  dayList: DayListService
  patients: PatientService
  bookings: BookingService
  sectors: SectorService
  calendar: CalendarService
}

import type { SectorSlug } from '../config/house'

export type { SectorSlug }

/** Data no formato ISO `YYYY-MM-DD` (fuso America/Sao_Paulo). */
export type IsoDate = string
/** Instante ISO 8601 completo (ex.: horário do check-in). */
export type IsoDateTime = string

export interface BirthdateValue {
  day: string
  month: string
  year: string
}

/** Meio de identificação do usuário: WhatsApp padrão ou 5 primeiros dígitos do CPF (sem celular). */
export type ContactKind = 'whatsapp' | 'cpfPrefix'

/** Identidade do assistido (chave composta: evita homônimos — Readme do Figma). */
export interface PatientIdentity {
  fullName: string
  /** Só dígitos, 11 caracteres. Vazio quando `contactKind === 'cpfPrefix'`. */
  whatsapp: string
  birthDate: IsoDate
  contactKind?: ContactKind
  /** 5 primeiros dígitos do CPF (só dígitos), usado apenas quando `contactKind === 'cpfPrefix'`. */
  cpfPrefix?: string
}

export interface Patient {
  id: string
  fullName: string
  birthDate: IsoDate
  /** Últimos 4 dígitos do celular ou os 5 primeiros dígitos do CPF quando `contactKind === 'cpfPrefix'`. */
  phoneLast4: string
  contactKind?: ContactKind
}

export type BookingStatus = 'active' | 'completed' | 'cancelled' | 'no_show'
export type BookingChannel = 'online' | 'desk'

export interface Booking {
  id: string
  patientId: string
  sector: SectorSlug
  /** "Motivo do atendimento" no Figma; `null` quando o setor não exige. */
  theme: string | null
  date: IsoDate
  status: BookingStatus
  channel: BookingChannel
  /** Preenchido pelo check-in (`Attendance Badge` CheckedIn=true). */
  checkedInAt: IsoDateTime | null
}

/** Linha da Listagem do Dia / Busca (`Patient List Row`, `Patient List Row — Mobile`). */
export interface PatientListItem {
  patient: Patient
  /** `null` = `Attendance Badge` Sector="Sem agendamento". */
  activeBooking: Booking | null
}

/** Ações do `Row Action Menu` (ícones Fazer check-in, Editar cadastro, Reagendar, Cancelar agendamento, Agendar). */
export type PatientAction = 'check-in' | 'edit-patient' | 'reschedule' | 'cancel-booking' | 'new-booking'

/** Data ofertada no agendamento (`Date Option Card` State=default|selected|disabled). */
export interface DateSlot {
  date: IsoDate
  available: boolean
}

/** `Sector Card` (Agendados / Presentes / Ausentes) + `Occupancy Ring` (Percentual). */
export interface SectorOccupancy {
  sector: SectorSlug
  scheduled: number
  present: number
  absent: number
  /** [DADO AUSENTE]: base do percentual (capacidade do setor) não definida no Figma nem na referência. */
  occupancyPercent: number | null
  /** Vagas do setor no dia (base do `Occupancy Ring`). [DADO AUSENTE] no modo real; o mock infere das telas. */
  capacity: number | null
}

/** `Calendar Event Chip` / `Calendar Event Row` — Tipo=Atendimento|Mutirão|Oficina|Sem atividade. */
export type CalendarEventType = 'hospital' | 'mutirao' | 'oficina' | 'sem-atividade'

export interface CalendarEvent {
  id: string
  date: IsoDate
  type: CalendarEventType
  title: string
  description: string | null
}

export type ServiceErrorCode = 'network' | 'capacity' | 'conflict' | 'not-found' | 'auth' | 'not-implemented'

export class ServiceError extends Error {
  readonly code: ServiceErrorCode

  constructor(code: ServiceErrorCode, message?: string) {
    super(message ?? code)
    this.name = 'ServiceError'
    this.code = code
  }
}

export function isAbortError(value: unknown): boolean {
  return value instanceof DOMException && value.name === 'AbortError'
}

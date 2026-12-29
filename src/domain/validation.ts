import { COMMUNITY_HOUSE } from '../config/house'
import type { BirthdateValue, CalendarEvent, ContactKind, IsoDate } from './types'

/** Chaves de erro; o texto exibido fica em `src/copy/validation.ts`. */
export type ValidationErrorKey =
  | 'nameRequired'
  | 'nameIncomplete'
  | 'nameInvalid'
  | 'nameTooLong'
  | 'whatsappRequired'
  | 'whatsappInvalid'
  | 'cpfPrefixRequired'
  | 'cpfPrefixInvalid'
  | 'birthdateIncomplete'
  | 'birthdateInvalid'
  | 'birthdateFuture'
  | 'themeRequired'
  | 'themeTooShort'
  | 'themeTooLong'
  | 'sectorRequired'
  | 'dateRequired'

export const THEME_MIN_LENGTH = 3
export const THEME_MAX_LENGTH = 40
export const NAME_MAX_LENGTH = 80

/* ---------- Normalização pt-BR ---------- */

/** Remove acentos, caixa e espaços extras (busca por nome tolerante). */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLocaleLowerCase('pt-BR')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Filtra por nome e prioriza: nome que começa com o termo → outra palavra que começa → só contém. Mantém a ordem original no empate. */
export function searchByName<T>(items: readonly T[], query: string, nameOf: (item: T) => string): T[] {
  const needle = normalizeText(query)
  const rank = (item: T) => {
    const name = normalizeText(nameOf(item))
    if (name.startsWith(needle)) return 0
    if (name.includes(` ${needle}`)) return 1
    return name.includes(needle) ? 2 : 3
  }
  return items
    .map((item) => ({ item, rank: rank(item) }))
    .filter((entry) => entry.rank < 3)
    .sort((a, b) => a.rank - b.rank)
    .map((entry) => entry.item)
}

export function collapseSpaces(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

/* ---------- Nome ---------- */

const NAME_PATTERN = /^[\p{L}][\p{L}'’.-]*$/u

export function validateName(value: string): ValidationErrorKey | null {
  const clean = collapseSpaces(value)
  if (!clean) return 'nameRequired'
  if (clean.length > NAME_MAX_LENGTH) return 'nameTooLong'
  const words = clean.split(' ')
  if (!words.every((word) => NAME_PATTERN.test(word))) return 'nameInvalid'
  if (words.length < 2) return 'nameIncomplete'
  return null
}

/* ---------- Celular (WhatsApp) ---------- */

/** Máscara progressiva `(DD) 9XXXX-XXXX`. */
export function maskWhatsApp(value: string): string {
  const digits = onlyDigits(value).slice(0, 11)
  if (digits.length === 0) return ''
  if (digits.length <= 2) return `(${digits}`
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export function validateWhatsApp(value: string): ValidationErrorKey | null {
  const digits = onlyDigits(value)
  if (digits.length === 0) return 'whatsappRequired'
  if (digits.length !== 11 || digits[2] !== '9' || digits[0] === '0') return 'whatsappInvalid'
  return null
}

export function phoneLast4(value: string): string {
  return onlyDigits(value).slice(-4)
}

/** Subtítulo do `Patient List Row`: `**** 3150`. */
export function maskPhoneLast4(last4: string): string {
  return `**** ${onlyDigits(last4).slice(-4)}`
}

/** Exibição mascarada no campo de edição de WhatsApp: `(**) *****-3150`. */
export function maskWhatsAppMasked(last4: string): string {
  return `(**) *****-${onlyDigits(last4).slice(-4)}`
}

/* ---------- Prefixo do CPF (exceção sem celular na secretaria) ---------- */

/** Máscara progressiva `XXX.XX` (5 primeiros dígitos do CPF). */
export function maskCpfPrefix(value: string): string {
  const digits = onlyDigits(value).slice(0, 5)
  if (digits.length <= 3) return digits
  return `${digits.slice(0, 3)}.${digits.slice(3)}`
}

export function validateCpfPrefix(value: string): ValidationErrorKey | null {
  const digits = onlyDigits(value)
  if (digits.length === 0) return 'cpfPrefixRequired'
  if (digits.length !== 5) return 'cpfPrefixInvalid'
  return null
}

/** Exibição resumida na listagem e no CSV: `**** 3150` ou `CPF 482.19***`. */
export function maskIdentifierSummary(value: string, kind: ContactKind = 'whatsapp'): string {
  const digits = onlyDigits(value)
  if (kind === 'cpfPrefix') {
    const prefix = digits.slice(0, 5)
    if (prefix.length <= 3) return `CPF ${prefix}***`
    return `CPF ${prefix.slice(0, 3)}.${prefix.slice(3)}***`
  }
  return maskPhoneLast4(digits)
}

/* ---------- Data de nascimento ---------- */

export function validateBirthdate(value: BirthdateValue, now: Date = new Date()): ValidationErrorKey | null {
  if (value.day.length < 1 || value.month.length < 1 || value.year.length < 4) return 'birthdateIncomplete'
  const day = Number(value.day)
  const month = Number(value.month)
  const year = Number(value.year)
  if (year < 1900 || month < 1 || month > 12 || day < 1) return 'birthdateInvalid'
  const candidate = new Date(Date.UTC(year, month - 1, day))
  if (candidate.getUTCFullYear() !== year || candidate.getUTCMonth() !== month - 1 || candidate.getUTCDate() !== day) {
    return 'birthdateInvalid'
  }
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  if (candidate.getTime() > today) return 'birthdateFuture'
  return null
}

export function birthdateToIso(value: BirthdateValue): IsoDate {
  return `${value.year}-${value.month.padStart(2, '0')}-${value.day.padStart(2, '0')}`
}

/* ---------- Motivo do atendimento (tema) ---------- */

export function validateTheme(value: string, requiresTheme: boolean): ValidationErrorKey | null {
  if (!requiresTheme) return null
  const clean = collapseSpaces(value)
  if (!clean) return 'themeRequired'
  if (clean.length < THEME_MIN_LENGTH) return 'themeTooShort'
  if (clean.length > THEME_MAX_LENGTH) return 'themeTooLong'
  return null
}

/* ---------- Datas ---------- */

/** `2026-12-17` → `17/12/2026`. */
export function formatDateBR(iso: IsoDate): string {
  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year}`
}

/** Data local (fuso do dispositivo; em produção America/Sao_Paulo) como ISO. */
export function toIsoDate(date: Date): IsoDate {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** Datas oferecidas no Agendar e no filtro de data de Setores. */
export const BOOKING_WINDOW = 6

/** Próximos `count` dias com Hospital no calendário, estritamente após `from`. */
export function nextHospitalDays(events: readonly CalendarEvent[], from: IsoDate, count = BOOKING_WINDOW): IsoDate[] {
  const days = events.filter((event) => event.type === 'hospital' && event.date > from).map((event) => event.date)
  return [...new Set(days)].sort().slice(0, count)
}

/** Próximos `count` dias de atendimento estritamente após `from`. */
export function nextAttendanceDays(from: Date, count: number): IsoDate[] {
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  const result: IsoDate[] = []
  while (result.length < count) {
    cursor.setDate(cursor.getDate() + 1)
    if (cursor.getDay() === COMMUNITY_HOUSE.attendanceWeekday) result.push(toIsoDate(cursor))
  }
  return result
}

/** Dia de atendimento corrente: hoje, se for dia de atendimento; senão o próximo. */
export function serviceDayOf(now: Date): IsoDate {
  if (now.getDay() === COMMUNITY_HOUSE.attendanceWeekday) return toIsoDate(now)
  return nextAttendanceDays(now, 1)[0] ?? toIsoDate(now)
}

/* ---------- Data de nascimento em campo único (Figma: "DD / MM / AAAA") ---------- */

/** Máscara progressiva `DD / MM / AAAA` (Figma 4035:43745). */
export function maskBirthdate(value: string): string {
  const digits = onlyDigits(value).slice(0, 8)
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join(' / ')
}

export function parseBirthdate(value: string): BirthdateValue {
  const digits = onlyDigits(value)
  return { day: digits.slice(0, 2), month: digits.slice(2, 4), year: digits.slice(4, 8) }
}

/** `1994-05-30` → `30/05/1994` (campo mascarado). */
export function isoToBirthdateText(iso: IsoDate): string {
  return formatDateBR(iso)
}

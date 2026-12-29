import { SECTORS, type SectorSlug } from '../../config/house'
import { delay } from '../../domain/async'
import { ServiceError, type Booking, type DateSlot, type IsoDate, type Patient, type PatientListItem } from '../../domain/types'
import { nextHospitalDays, normalizeText, onlyDigits, serviceDayOf } from '../../domain/validation'
import type { AppServices } from '../contracts'
import { SEED_EVENTS, SEED_PATIENTS, SEED_SECTOR_CAPACITY } from './data'

export interface MockOptions {
  /** Relógio injetável (testes). */
  now?: () => Date
  /** Latência simulada por chamada. */
  latencyMs?: number
}

interface Store {
  patients: (Patient & { whatsapp: string; cpfPrefix?: string })[]
  bookings: Booking[]
}


function seed(serviceDay: IsoDate, nextDay: IsoDate): Store {
  const store: Store = { patients: [], bookings: [] }
  SEED_PATIENTS.forEach((item, index) => {
    const id = `pat-${index + 1}`
    const isCpf = item.contactKind === 'cpfPrefix'
    store.patients.push({
      id,
      fullName: item.name,
      birthDate: item.birth,
      phoneLast4: isCpf ? (item.cpfPrefix ?? item.last4) : item.last4,
      contactKind: item.contactKind ?? 'whatsapp',
      whatsapp: isCpf ? '' : (item.whatsapp ?? `2198000${item.last4}`),
      cpfPrefix: isCpf ? (item.cpfPrefix ?? item.last4) : undefined,
    })
    if (item.booking) {
      store.bookings.push({
        id: `bk-${index + 1}`,
        patientId: id,
        sector: item.booking.sector,
        theme: item.booking.theme,
        date: item.booking.when === 'today' ? serviceDay : nextDay,
        status: 'active',
        channel: 'desk',
        checkedInAt: item.booking.checkedIn ? `${serviceDay}T19:00:00-03:00` : null,
      })
    }
  })
  return store
}

/** Implementação em memória dos contratos (`VITE_DATA_MODE=mock`). Estado vive enquanto a aba estiver aberta. */
export function createMockServices({ now = () => new Date(), latencyMs = 250 }: MockOptions = {}): AppServices {
  const serviceDay = () => serviceDayOf(now())
  const store = seed(serviceDay(), nextHospitalDays(SEED_EVENTS, serviceDay(), 1)[0] ?? serviceDay())
  let sequence = store.bookings.length + store.patients.length
  const wait = (signal?: AbortSignal) => delay(latencyMs, signal)
  const activeOf = (patientId: string) =>
    store.bookings.find((booking) => booking.patientId === patientId && booking.status === 'active' && booking.date >= serviceDay()) ?? null
  const item = (patient: Patient): PatientListItem => ({ patient: { ...patient }, activeBooking: activeOf(patient.id) })
  const byName = (a: PatientListItem, b: PatientListItem) => a.patient.fullName.localeCompare(b.patient.fullName, 'pt-BR')
  const findBooking = (id: string) => {
    const booking = store.bookings.find((candidate) => candidate.id === id && candidate.status === 'active')
    if (!booking) throw new ServiceError('not-found', `booking ${id}`)
    return booking
  }
  const dayItems = (date: IsoDate, sector: SectorSlug | null) =>
    store.bookings
      .filter((booking) => booking.date === date && booking.status === 'active' && (!sector || booking.sector === sector))
      .map((booking) => item(store.patients.find((patient) => patient.id === booking.patientId) as Patient))
      .sort(byName)

  return {
    auth: { isAuthenticated: async () => true },
    dayList: {
      getServiceDay: serviceDay,
      async listDay(date, sector, signal) {
        await wait(signal)
        return dayItems(date, sector)
      },
      async checkIn(bookingId) {
        await wait()
        const booking = findBooking(bookingId)
        booking.checkedInAt = now().toISOString()
        return { ...booking }
      },
      async undoCheckIn(bookingId) {
        await wait()
        const booking = findBooking(bookingId)
        booking.checkedInAt = null
        return { ...booking }
      },
    },
    patients: {
      async search(query, signal) {
        await wait(signal)
        const needle = normalizeText(query)
        return store.patients.filter((patient) => normalizeText(patient.fullName).includes(needle)).map(item).sort(byName)
      },
      async listAll(signal) {
        await wait(signal)
        return store.patients.map(item).sort(byName)
      },
      async lookup(identity, signal) {
        await wait(signal)
        if (identity.contactKind === 'cpfPrefix') {
          const prefix = onlyDigits(identity.cpfPrefix ?? '')
          const found = store.patients.find((patient) => patient.contactKind === 'cpfPrefix' && patient.cpfPrefix === prefix && patient.birthDate === identity.birthDate)
          return found ? item(found) : null
        }
        const found = store.patients.find((patient) => patient.contactKind !== 'cpfPrefix' && patient.whatsapp === onlyDigits(identity.whatsapp) && patient.birthDate === identity.birthDate)
        return found ? item(found) : null
      },
      async create(identity) {
        await wait()
        if (identity.contactKind === 'cpfPrefix') {
          const cpfPrefix = onlyDigits(identity.cpfPrefix ?? '')
          if (store.patients.some((patient) => patient.contactKind === 'cpfPrefix' && patient.cpfPrefix === cpfPrefix && patient.birthDate === identity.birthDate)) {
            throw new ServiceError('conflict', 'patient exists')
          }
          const patient = { id: `pat-${++sequence}`, fullName: identity.fullName, birthDate: identity.birthDate, phoneLast4: cpfPrefix, contactKind: 'cpfPrefix' as const, whatsapp: '', cpfPrefix }
          store.patients.push(patient)
          return { ...patient }
        }
        const whatsapp = onlyDigits(identity.whatsapp)
        if (store.patients.some((patient) => patient.contactKind !== 'cpfPrefix' && patient.whatsapp === whatsapp && patient.birthDate === identity.birthDate)) throw new ServiceError('conflict', 'patient exists')
        const patient = { id: `pat-${++sequence}`, fullName: identity.fullName, birthDate: identity.birthDate, phoneLast4: whatsapp.slice(-4), contactKind: 'whatsapp' as const, whatsapp }
        store.patients.push(patient)
        return { ...patient }
      },
      async update(patientId, changes) {
        await wait()
        const patient = store.patients.find((candidate) => candidate.id === patientId)
        if (!patient) throw new ServiceError('not-found', `patient ${patientId}`)
        if (changes.fullName) patient.fullName = changes.fullName
        if (changes.birthDate) patient.birthDate = changes.birthDate
        if (changes.contactKind === 'cpfPrefix' && changes.cpfPrefix) {
          const prefix = onlyDigits(changes.cpfPrefix).slice(0, 5)
          patient.contactKind = 'cpfPrefix'
          patient.cpfPrefix = prefix
          patient.whatsapp = ''
          patient.phoneLast4 = prefix
        } else if (changes.whatsapp) {
          patient.contactKind = 'whatsapp'
          patient.cpfPrefix = undefined
          patient.whatsapp = onlyDigits(changes.whatsapp)
          patient.phoneLast4 = patient.whatsapp.slice(-4)
        }
        return { ...patient }
      },
    },
    bookings: {
      async getAvailableDates(): Promise<DateSlot[]> {
        await wait()
        // Próximos 6 dias com Hospital no calendário (decisão do usuário 2026-12-15).
        // [DADO AUSENTE]: vagas reais por setor/dia — mock: as 2 últimas lotadas (Desktop `4014:15302`).
        return nextHospitalDays(SEED_EVENTS, serviceDay()).map((date, index) => ({ date, available: index < 4 }))
      },
      async create(input) {
        await wait()
        if (activeOf(input.patientId)) throw new ServiceError('conflict', 'active booking')
        const booking: Booking = { id: `bk-${++sequence}`, ...input, status: 'active', channel: 'desk', checkedInAt: null }
        store.bookings.push(booking)
        return { ...booking }
      },
      async reschedule(bookingId, newDate) {
        await wait()
        const booking = findBooking(bookingId)
        booking.date = newDate
        booking.checkedInAt = null
        return { ...booking }
      },
      async update(bookingId, input) {
        await wait()
        const booking = findBooking(bookingId)
        if (booking.date !== input.date) booking.checkedInAt = null
        Object.assign(booking, input)
        return { ...booking }
      },
      async cancel(bookingId) {
        await wait()
        findBooking(bookingId).status = 'cancelled'
      },
    },
    sectors: {
      async listOccupancy(date, signal) {
        await wait(signal)
        return SECTORS.map(({ slug }) => {
          const bookings = store.bookings.filter((booking) => booking.date === date && booking.status === 'active' && booking.sector === slug)
          const scheduled = bookings.length
          const present = bookings.filter((booking) => Boolean(booking.checkedInAt)).length
          const absent = scheduled - present
          const capacity = Math.max(SEED_SECTOR_CAPACITY[slug], scheduled)
          const occupancyPercent = capacity > 0 ? Math.round((present / capacity) * 100) : 0
          return { sector: slug, present, absent, scheduled, occupancyPercent, capacity }
        })
      },
      async listSectorPatients(date, sector, signal) {
        await wait(signal)
        return dayItems(date, sector)
      },
    },
    calendar: {
      async listEvents(from, to, signal) {
        await wait(signal)
        return SEED_EVENTS.filter((event) => event.date >= from && event.date <= to)
      },
    },
  }
}


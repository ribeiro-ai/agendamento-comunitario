import { useEffect, useState } from 'react'
import { getSector, type SectorSlug } from '../../config/house'
import type { Booking, DateSlot, IsoDate, PatientIdentity } from '../../domain/types'
import {
  birthdateToIso,
  collapseSpaces,
  isoToBirthdateText,
  maskBirthdate,
  maskWhatsApp,
  maskWhatsAppMasked,
  parseBirthdate,
  validateBirthdate,
  validateName,
  validateTheme,
  validateWhatsApp,
} from '../../domain/validation'
import { useFieldValidation } from '../../components/ui/useFieldValidation'
import { useServices } from '../../services'

const requiresTheme = (sector: SectorSlug | null) => (sector ? getSector(sector).requiresTheme : false)

/** Valores de partida do formulário: vazios no novo cadastro, os salvos na edição. */
const EMPTY = { name: '', birth: '', sector: null as SectorSlug | null, theme: '', date: null as IsoDate | null }

/** Campos do cadastro + agendamento, compartilhados entre o fluxo Mobile (2 etapas) e o formulário Tablet/Desktop. */
export function useBookingForm() {
  const services = useServices()
  const [name, setName] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [maskedPhone, setMaskedPhone] = useState<string | null>(null)
  const [birth, setBirth] = useState('')
  const [sector, setSectorValue] = useState<SectorSlug | null>(null)
  const [theme, setTheme] = useState('')
  const [date, setDate] = useState<IsoDate | null>(null)
  const [initial, setInitial] = useState(EMPTY)
  const [slots, setSlots] = useState<{ sector: SectorSlug; slots: DateSlot[] } | null>(null)

  const nameField = useFieldValidation(validateName)
  const whatsappField = useFieldValidation(validateWhatsApp)
  const birthField = useFieldValidation((value: string) => validateBirthdate(parseBirthdate(value)))
  const themeField = useFieldValidation((value: string) => validateTheme(value, requiresTheme(sector)))
  const sectorField = useFieldValidation((value: SectorSlug | null) => (value ? null : 'sectorRequired'))
  const dateField = useFieldValidation((value: IsoDate | null) => (value ? null : 'dateRequired'))

  useEffect(() => {
    if (!sector) return
    let alive = true
    services.bookings.getAvailableDates(sector).then(
      (result) => alive && setSlots({ sector, slots: result }),
      () => alive && setSlots({ sector, slots: [] }),
    )
    return () => {
      alive = false
    }
  }, [services, sector])

  const currentSlots = slots && slots.sector === sector ? slots.slots : []
  const newWhatsApp = Boolean(whatsapp.trim() && whatsapp !== maskedPhone)
  /** Há algo diferente do ponto de partida (desfazer a alteração à mão volta a `false`). */
  const bookingDirty = sector !== initial.sector || theme !== initial.theme || date !== initial.date
  const dirty = newWhatsApp || name !== initial.name || birth !== initial.birth || bookingDirty

  return {
    values: { name, whatsapp, birth, sector, theme, date },
    slots: currentSlots,
    dirty,
    /** Só setor, motivo do atendimento ou data. */
    bookingDirty,
    requiresTheme: requiresTheme(sector),
    errors: {
      name: nameField.error,
      whatsapp: whatsappField.error,
      birth: birthField.error,
      sector: sectorField.error,
      theme: themeField.error,
      date: dateField.error,
    },
    name: { onValueChange: (v: string) => (setName(v), nameField.reward(v)), onBlur: () => nameField.punish(name) },
    whatsapp: {
      onFocus: () => {
        if (maskedPhone && whatsapp === maskedPhone) setWhatsapp('')
      },
      onValueChange: (v: string) => {
        const masked = maskWhatsApp(v)
        setWhatsapp(masked)
        whatsappField.reward(masked)
      },
      onBlur: () => {
        if (maskedPhone && !whatsapp.trim()) {
          setWhatsapp(maskedPhone)
          whatsappField.reset()
          return
        }
        whatsappField.punish(whatsapp)
      },
    },
    birth: {
      onValueChange: (v: string) => {
        const masked = maskBirthdate(v)
        setBirth(masked)
        birthField.reward(masked)
      },
      onBlur: () => birthField.punish(birth),
    },
    theme: { onValueChange: (v: string) => (setTheme(v), themeField.reward(v)), onBlur: () => themeField.punish(theme) },
    selectSector(value: SectorSlug) {
      setSectorValue(value)
      sectorField.reward(value)
      themeField.reset()
      dateField.reset()
      setDate(null)
    },
    selectDate(value: IsoDate) {
      setDate(value)
      dateField.reward(value)
    },
    validateIdentity: () => [nameField.validateNow(name), whatsappField.validateNow(whatsapp), birthField.validateNow(birth)].every(Boolean),
    validateIdentityForEdit: () => {
      const unchanged = Boolean(maskedPhone && (whatsapp === maskedPhone || !whatsapp.trim()))
      return [nameField.validateNow(name), unchanged ? true : whatsappField.validateNow(whatsapp), birthField.validateNow(birth)].every(Boolean)
    },
    hasNewWhatsApp: () => newWhatsApp,
    validateBooking: () => [sectorField.validateNow(sector), themeField.validateNow(theme), dateField.validateNow(date)].every(Boolean),
    identity: (): PatientIdentity => ({ fullName: collapseSpaces(name), whatsapp, birthDate: birthdateToIso(parseBirthdate(birth)) }),
    bookingInput: () => ({ sector: sector as SectorSlug, theme: requiresTheme(sector) ? collapseSpaces(theme) : null, date: date as IsoDate }),
    clearIdentity() {
      setName('')
      setWhatsapp('')
      setBirth('')
    },
    /** Pré-carrega a edição com o agendamento atual (Mobile "03 — Alteração de agendamento"). */
    loadBooking(booking: Booking) {
      setSectorValue(booking.sector)
      setTheme(booking.theme ?? '')
      setDate(booking.date)
      setInitial((current) => ({ ...current, sector: booking.sector, theme: booking.theme ?? '', date: booking.date }))
    },
    /** Tablet/Desktop: assistido já cadastrado (WhatsApp exibido como `(**) *****-XXXX` até o usuário digitar um novo). */
    loadPatient(fullName: string, birthDate: IsoDate, phoneLast4?: string) {
      setName(fullName)
      setBirth(isoToBirthdateText(birthDate))
      setInitial((current) => ({ ...current, name: fullName, birth: isoToBirthdateText(birthDate) }))
      if (phoneLast4) {
        const masked = maskWhatsAppMasked(phoneLast4)
        setMaskedPhone(masked)
        setWhatsapp(masked)
      }
    },
  }
}

export type BookingForm = ReturnType<typeof useBookingForm>

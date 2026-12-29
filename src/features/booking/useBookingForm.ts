import { useEffect, useState } from 'react'
import { getSector, type SectorSlug } from '../../config/house'
import type { Booking, ContactKind, DateSlot, IsoDate, PatientIdentity } from '../../domain/types'
import {
  birthdateToIso,
  collapseSpaces,
  isoToBirthdateText,
  maskBirthdate,
  maskCpfPrefix,
  maskWhatsApp,
  maskWhatsAppMasked,
  onlyDigits,
  parseBirthdate,
  validateBirthdate,
  validateCpfPrefix,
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
  const [contactKind, setContactKind] = useState<ContactKind>('whatsapp')
  const [whatsapp, setWhatsapp] = useState('')
  const [maskedPhone, setMaskedPhone] = useState<string | null>(null)
  const [cpfPrefix, setCpfPrefix] = useState('')
  const [maskedCpf, setMaskedCpf] = useState<string | null>(null)
  const [birth, setBirth] = useState('')
  const [sector, setSectorValue] = useState<SectorSlug | null>(null)
  const [theme, setTheme] = useState('')
  const [date, setDate] = useState<IsoDate | null>(null)
  const [initial, setInitial] = useState(EMPTY)
  const [slots, setSlots] = useState<{ sector: SectorSlug; slots: DateSlot[] } | null>(null)

  const nameField = useFieldValidation(validateName)
  const whatsappField = useFieldValidation(validateWhatsApp)
  const cpfPrefixField = useFieldValidation(validateCpfPrefix)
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
  const newWhatsApp = contactKind === 'whatsapp' && Boolean(whatsapp.trim() && whatsapp !== maskedPhone)
  const newCpfPrefix = contactKind === 'cpfPrefix' && Boolean(cpfPrefix.trim() && cpfPrefix !== maskedCpf)
  /** Há algo diferente do ponto de partida (desfazer a alteração à mão volta a `false`). */
  const bookingDirty = sector !== initial.sector || theme !== initial.theme || date !== initial.date
  const dirty = newWhatsApp || newCpfPrefix || name !== initial.name || birth !== initial.birth || bookingDirty

  return {
    values: { name, whatsapp, cpfPrefix, birth, sector, theme, date },
    contactKind,
    slots: currentSlots,
    dirty,
    /** Só setor, motivo do atendimento ou data. */
    bookingDirty,
    requiresTheme: requiresTheme(sector),
    errors: {
      name: nameField.error,
      whatsapp: whatsappField.error,
      cpfPrefix: cpfPrefixField.error,
      birth: birthField.error,
      sector: sectorField.error,
      theme: themeField.error,
      date: dateField.error,
    },
    name: { onValueChange: (v: string) => (setName(v), nameField.reward(v)), onBlur: () => nameField.punish(name) },
    selectContactKind(next: ContactKind) {
      if (next === contactKind) return
      setContactKind(next)
      whatsappField.reset()
      cpfPrefixField.reset()
    },
    toggleContactKind() {
      const next: ContactKind = contactKind === 'whatsapp' ? 'cpfPrefix' : 'whatsapp'
      setContactKind(next)
      whatsappField.reset()
      cpfPrefixField.reset()
    },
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
    cpfPrefix: {
      onFocus: () => {
        if (maskedCpf && cpfPrefix === maskedCpf) setCpfPrefix('')
      },
      onValueChange: (v: string) => {
        const masked = maskCpfPrefix(v)
        setCpfPrefix(masked)
        cpfPrefixField.reward(masked)
      },
      onBlur: () => {
        if (maskedCpf && !cpfPrefix.trim()) {
          setCpfPrefix(maskedCpf)
          cpfPrefixField.reset()
          return
        }
        cpfPrefixField.punish(cpfPrefix)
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
    validateIdentity: () => {
      const contactOk = contactKind === 'cpfPrefix' ? cpfPrefixField.validateNow(cpfPrefix) : whatsappField.validateNow(whatsapp)
      return [nameField.validateNow(name), contactOk, birthField.validateNow(birth)].every(Boolean)
    },
    validateIdentityForEdit: () => {
      const contactOk =
        contactKind === 'cpfPrefix'
          ? Boolean(maskedCpf && (cpfPrefix === maskedCpf || !cpfPrefix.trim())) || cpfPrefixField.validateNow(cpfPrefix)
          : Boolean(maskedPhone && (whatsapp === maskedPhone || !whatsapp.trim())) || whatsappField.validateNow(whatsapp)
      return [nameField.validateNow(name), contactOk, birthField.validateNow(birth)].every(Boolean)
    },
    hasNewWhatsApp: () => newWhatsApp,
    hasNewCpfPrefix: () => newCpfPrefix,
    validateBooking: () => [sectorField.validateNow(sector), themeField.validateNow(theme), dateField.validateNow(date)].every(Boolean),
    identity: (): PatientIdentity => ({
      fullName: collapseSpaces(name),
      whatsapp: contactKind === 'cpfPrefix' ? '' : whatsapp,
      birthDate: birthdateToIso(parseBirthdate(birth)),
      contactKind,
      ...(contactKind === 'cpfPrefix' ? { cpfPrefix: onlyDigits(cpfPrefix).slice(0, 5) } : {}),
    }),
    bookingInput: () => ({ sector: sector as SectorSlug, theme: requiresTheme(sector) ? collapseSpaces(theme) : null, date: date as IsoDate }),
    clearIdentity() {
      setName('')
      setWhatsapp('')
      setCpfPrefix('')
      setBirth('')
      whatsappField.reset()
      cpfPrefixField.reset()
    },
    /** Pré-carrega a edição com o agendamento atual (Mobile "03 — Alteração de agendamento"). */
    loadBooking(booking: Booking) {
      setSectorValue(booking.sector)
      setTheme(booking.theme ?? '')
      setDate(booking.date)
      setInitial((current) => ({ ...current, sector: booking.sector, theme: booking.theme ?? '', date: booking.date }))
    },
    /** Tablet/Desktop: assistido já cadastrado (WhatsApp exibido como `(**) *****-XXXX` ou CPF `XXX.XX`). */
    loadPatient(fullName: string, birthDate: IsoDate, phoneLast4?: string, kind: ContactKind = 'whatsapp') {
      setName(fullName)
      setBirth(isoToBirthdateText(birthDate))
      setContactKind(kind)
      setInitial((current) => ({ ...current, name: fullName, birth: isoToBirthdateText(birthDate) }))
      if (phoneLast4) {
        if (kind === 'cpfPrefix') {
          const masked = maskCpfPrefix(phoneLast4)
          setMaskedCpf(masked)
          setCpfPrefix(masked)
        } else {
          const masked = maskWhatsAppMasked(phoneLast4)
          setMaskedPhone(masked)
          setWhatsapp(masked)
        }
      }
    },
  }
}

export type BookingForm = ReturnType<typeof useBookingForm>

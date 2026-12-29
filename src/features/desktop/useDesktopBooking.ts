import { useCallback, useState } from 'react'
import { useAppState } from '../../app/appState'
import { useTiming } from '../../app/timing'
import { useAsyncData } from '../../app/useAsyncData'
import { withMinDuration } from '../../domain/async'
import type { Booking } from '../../domain/types'
import { birthdateToIso, collapseSpaces, parseBirthdate } from '../../domain/validation'
import { useServices } from '../../services'
import { useBookingForm } from '../booking/useBookingForm'

export type SubmitState = { k: 'idle' } | { k: 'confirm' } | { k: 'sending' } | { k: 'saving' } | { k: 'save-error' } | { k: 'done'; name: string; booking: Booking } | { k: 'error' }

/**
 * Formulário "Agendar" Tablet/Desktop: novo cadastro + agendamento, assistido existente (`?paciente=`) ou edição de cadastro (`&editar=1`).
 * Em modo edição, sem mudança no agendamento, salva só o cadastro (sem `Modal — Confirmação`); todos os campos de cadastro ficam liberados (WhatsApp opcional para manter o atual) e o motivo do atendimento pode ser editado sem trocar o setor.
 */
export function useDesktopBooking(patientId: string | null, edit = false, onSavedPatient?: () => void) {
  const services = useServices()
  const timing = useTiming()
  const { touch } = useAppState()
  const form = useBookingForm()
  const [state, setState] = useState<SubmitState>({ k: 'idle' })
  const load = useCallback(
    async (signal: AbortSignal) => (patientId ? ((await services.patients.listAll(signal)).find((item) => item.patient.id === patientId) ?? null) : null),
    [services, patientId],
  )
  const existing = useAsyncData(load)
  const patient = existing.data
  const [loadedId, setLoadedId] = useState<string | null>(null)
  if (patient && loadedId !== patient.patient.id) {
    setLoadedId(patient.patient.id)
    form.loadPatient(patient.patient.fullName, patient.patient.birthDate, patient.patient.phoneLast4, patient.patient.contactKind)
    if (patient.activeBooking) form.loadBooking(patient.activeBooking)
  }

  const contactChanges = () => {
    if (form.contactKind === 'cpfPrefix' && form.hasNewCpfPrefix()) {
      return { contactKind: 'cpfPrefix' as const, cpfPrefix: form.values.cpfPrefix }
    }
    if (form.contactKind === 'whatsapp' && form.hasNewWhatsApp()) {
      return { contactKind: 'whatsapp' as const, whatsapp: form.values.whatsapp }
    }
    return {}
  }

  const savePatientOnly = async () => {
    if (!patient) return
    setState({ k: 'saving' })
    try {
      const changes = {
        fullName: collapseSpaces(form.values.name),
        birthDate: birthdateToIso(parseBirthdate(form.values.birth)),
        ...contactChanges(),
      }
      await withMinDuration(services.patients.update(patient.patient.id, changes), timing.minButtonActionMs)
      touch()
      setState({ k: 'idle' })
      onSavedPatient?.()
    } catch {
      setState({ k: 'save-error' })
    }
  }

  const request = () => {
    const identityOk = patient ? form.validateIdentityForEdit() : form.validateIdentity()
    if (edit && patient && !form.bookingDirty) {
      if (identityOk) void savePatientOnly()
      return
    }
    const bookingOk = form.validateBooking()
    if (identityOk && bookingOk) setState({ k: 'confirm' })
  }

  const send = async () => {
    setState({ k: 'sending' })
    const input = form.bookingInput()
    try {
      const task = async () => {
        let person = patient?.patient ?? null
        if (person) {
          const changes = {
            fullName: collapseSpaces(form.values.name),
            birthDate: birthdateToIso(parseBirthdate(form.values.birth)),
            ...contactChanges(),
          }
          person = await services.patients.update(person.id, changes)
        }
        if (patient?.activeBooking) {
          return { name: (person ?? patient.patient).fullName, booking: await services.bookings.update(patient.activeBooking.id, input) }
        }
        const target = person ?? (await services.patients.create(form.identity()))
        return { name: target.fullName, booking: await services.bookings.create({ patientId: target.id, ...input }) }
      }
      const result = await withMinDuration(task(), timing.minAsyncMs)
      touch()
      setState({ k: 'done', ...result })
    } catch {
      setState({ k: 'error' })
    }
  }

  return { form, patient, state, setState, request, send }
}

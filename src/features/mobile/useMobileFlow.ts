import { useState } from 'react'
import { useAppState } from '../../app/appState'
import { useTiming } from '../../app/timing'
import { withMinDuration } from '../../domain/async'
import type { Booking, PatientListItem } from '../../domain/types'
import { useServices } from '../../services'
import { useBookingForm } from '../booking/useBookingForm'

export interface Summary {
  name: string
  booking: Booking
}

export type FlowStep =
  | { k: 'identify' }
  | { k: 'schedule'; patient: PatientListItem | null; mode: 'new' | 'edit' }
  | { k: 'progress'; kind: 'registering' | 'updating' | 'cancelling' }
  | { k: 'booked'; summary: Summary }
  | { k: 'updated'; summary: Summary }
  | { k: 'active'; item: PatientListItem }
  | { k: 'checked-in'; summary: Summary }
  | { k: 'edit-confirm'; item: PatientListItem }
  | { k: 'cancel-confirm'; item: PatientListItem }
  | { k: 'cancelled' }
  | { k: 'error'; kind: 'consult' | 'register'; retry: () => void; summary: Summary | null }

/** Máquina do fluxo Mobile (01 Novo · 02 Consulta · 03 Edição · 04 Cancelamento · 05 Erros). */
export function useMobileFlow() {
  const services = useServices()
  const timing = useTiming()
  const { serviceDay, touch } = useAppState()
  const form = useBookingForm()
  const [step, setStep] = useState<FlowStep>({ k: 'identify' })
  const [direction, setDirection] = useState(1)
  const [busy, setBusy] = useState(false)
  const go = (next: FlowStep, dir = 1) => {
    setDirection(dir)
    setStep(next)
  }
  const slow = <T,>(task: Promise<T>) => withMinDuration(task, timing.minAsyncMs)

  const lookup = async () => {
    if (!form.validateIdentity()) return
    setBusy(true)
    try {
      // [DADO AUSENTE]: tela "Consultando cadastro…" — o botão Continuar fica ocupado durante a consulta.
      const found = await withMinDuration(services.patients.lookup(form.identity()), timing.minButtonActionMs)
      if (found?.activeBooking) go({ k: 'active', item: found })
      else go({ k: 'schedule', patient: found, mode: 'new' })
    } catch {
      go({ k: 'error', kind: 'consult', retry: lookup, summary: null })
    } finally {
      setBusy(false)
    }
  }

  const submit = async (patient: PatientListItem | null, mode: 'new' | 'edit') => {
    if (!form.validateBooking()) return
    const input = form.bookingInput()
    go({ k: 'progress', kind: mode === 'edit' ? 'updating' : 'registering' })
    try {
      if (mode === 'edit' && patient?.activeBooking) {
        const booking = await slow(services.bookings.update(patient.activeBooking.id, input))
        go({ k: 'updated', summary: { name: patient.patient.fullName, booking } })
      } else {
        const person = patient?.patient ?? (await services.patients.create(form.identity()))
        const booking = await slow(services.bookings.create({ patientId: person.id, ...input }))
        go({ k: 'booked', summary: { name: person.fullName, booking } })
      }
      touch()
    } catch {
      const name = patient?.patient.fullName ?? form.identity().fullName
      const draft: Booking = { id: '', patientId: '', status: 'active', channel: 'desk', checkedInAt: null, ...input }
      go({ k: 'error', kind: 'register', retry: () => submit(patient, mode), summary: { name, booking: draft } })
    }
  }

  const checkIn = async (item: PatientListItem) => {
    if (!item.activeBooking) return
    setBusy(true)
    try {
      const booking = await withMinDuration(services.dayList.checkIn(item.activeBooking.id), timing.minButtonActionMs)
      touch()
      go({ k: 'checked-in', summary: { name: item.patient.fullName, booking } })
    } catch {
      go({ k: 'error', kind: 'register', retry: () => go({ k: 'active', item }, -1), summary: { name: item.patient.fullName, booking: item.activeBooking } })
    } finally {
      setBusy(false)
    }
  }

  const cancel = async (item: PatientListItem) => {
    if (!item.activeBooking) return
    go({ k: 'progress', kind: 'cancelling' })
    try {
      await slow(services.bookings.cancel(item.activeBooking.id))
      touch()
      go({ k: 'cancelled' })
    } catch {
      go({ k: 'error', kind: 'register', retry: () => cancel(item), summary: { name: item.patient.fullName, booking: item.activeBooking } })
    }
  }

  const startEdit = (item: PatientListItem) => {
    if (item.activeBooking) form.loadBooking(item.activeBooking)
    go({ k: 'schedule', patient: item, mode: 'edit' })
  }

  return { step, direction, busy, form, serviceDay, go, lookup, submit, checkIn, cancel, startEdit }
}

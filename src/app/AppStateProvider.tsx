import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { toIsoDate } from '../domain/validation'
import { useServices } from '../services'
import { AppStateContext } from './appState'

/** Estado compartilhado entre Mobile e Tablet/Desktop (mesmos serviços `mock`). */
export function AppStateProvider({ now, children }: { now: () => Date; children: ReactNode }) {
  const services = useServices()
  const [revision, setRevision] = useState(0)
  const touch = useCallback(() => setRevision((value) => value + 1), [])
  const serviceDay = services.dayList.getServiceDay()
  const today = toIsoDate(now())
  const value = useMemo(() => ({ serviceDay, today, revision, touch }), [serviceDay, today, revision, touch])
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

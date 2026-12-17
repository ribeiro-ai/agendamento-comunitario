import { createContext, useContext } from 'react'
import type { IsoDate } from '../domain/types'

export interface AppState {
  /** Dia de atendimento corrente (listagem do dia). */
  serviceDay: IsoDate
  /** Data de hoje (relógio injetável nos testes). */
  today: IsoDate
  /** Muda após cada escrita (check-in, agendamento, cancelamento) para recarregar listas. */
  revision: number
  touch: () => void
}

export const AppStateContext = createContext<AppState | null>(null)

export function useAppState(): AppState {
  const state = useContext(AppStateContext)
  if (!state) throw new Error('useAppState precisa de <AppStateProvider>')
  return state
}

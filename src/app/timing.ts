import { createContext, useContext } from 'react'
import { FEEDBACK_TIMING } from '../styles/motion'

export type Timing = { [K in keyof typeof FEEDBACK_TIMING]: number }

/** Tempos de feedback injetáveis (testes usam 0). */
export const TimingContext = createContext<Timing>(FEEDBACK_TIMING)

export function useTiming(): Timing {
  return useContext(TimingContext)
}

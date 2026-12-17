import { useCallback, useEffect, useState } from 'react'
import { isAbortError } from '../domain/types'

type Loader<T> = (signal: AbortSignal) => Promise<T>
type Settled<T> = { load: Loader<T>; version: number; revision: number } & ({ ok: true; data: T } | { ok: false; error: unknown })

export type AsyncData<T> = {
  status: 'loading' | 'ready' | 'error'
  /** Último valor carregado (mantido durante recargas). */
  data: T | null
  error: unknown
  reload: () => void
}

/**
 * Carrega dados com cancelamento. `load` deve ser estável (`useCallback`): mudou → recarrega.
 * `revision` (de `useAppState`) recarrega após escritas.
 */
export function useAsyncData<T>(load: Loader<T>, revision = 0): AsyncData<T> {
  const [version, setVersion] = useState(0)
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const [last, setLast] = useState<T | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal).then(
      (data) => {
        setLast(data)
        setSettled({ load, version, revision, ok: true, data })
      },
      (error: unknown) => {
        if (!isAbortError(error)) setSettled({ load, version, revision, ok: false, error })
      },
    )
    return () => controller.abort()
  }, [load, version, revision])
  const reload = useCallback(() => setVersion((value) => value + 1), [])
  const current = settled && settled.load === load && settled.version === version && settled.revision === revision ? settled : null
  if (!current) return { status: 'loading', data: last, error: null, reload }
  return current.ok ? { status: 'ready', data: current.data, error: null, reload } : { status: 'error', data: last, error: current.error, reload }
}

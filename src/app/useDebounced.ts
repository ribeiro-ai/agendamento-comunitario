import { useEffect, useState } from 'react'

/** Valor atrasado em `ms` (busca: `FEEDBACK_TIMING.searchDebounceMs`). Com 0, segue imediato. */
export function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    if (ms <= 0) return
    const id = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(id)
  }, [value, ms])
  return ms <= 0 ? value : debounced
}

import { useEffect, useRef, useState } from 'react'

const TICK_MS = 100

/**
 * Contagem regressiva do `Countdown Indicator` (retorno automático após sucesso).
 * `totalMs <= 0` desliga o retorno automático (testes).
 */
export function useCountdown(active: boolean, totalMs: number, onDone: () => void) {
  const [elapsed, setElapsed] = useState(0)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })
  useEffect(() => {
    if (!active || totalMs <= 0) return
    const started = Date.now()
    const id = setInterval(() => {
      const value = Date.now() - started
      setElapsed(value)
      if (value >= totalMs) {
        clearInterval(id)
        done.current()
      }
    }, TICK_MS)
    return () => {
      clearInterval(id)
      setElapsed(0)
    }
  }, [active, totalMs])
  const remaining = Math.max(0, totalMs - elapsed)
  return { seconds: Math.ceil(remaining / 1000), progress: totalMs > 0 ? remaining / totalMs : 1 }
}

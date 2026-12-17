/** Garante um tempo mínimo visual para estados assíncronos (evita flash em respostas rápidas). */
export async function withMinDuration<T>(task: Promise<T>, minMs: number): Promise<T> {
  const [result] = await Promise.allSettled([task, new Promise((resolve) => setTimeout(resolve, minMs))])
  if (result.status === 'rejected') throw result.reason
  return result.value
}

/** Espera `ms` respeitando um AbortSignal. */
export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }
    const id = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(id)
        reject(new DOMException('Aborted', 'AbortError'))
      },
      { once: true },
    )
  })
}

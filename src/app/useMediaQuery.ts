import { useCallback, useSyncExternalStore } from 'react'

/** Breakpoint `md` do Tailwind (48rem): abaixo = Mobile-v1.6; acima = Tablet/Desktop-v1.4. */
export const MD_QUERY = '(min-width: 48rem)'
/** Breakpoint `lg` (64rem): Tablet retrato (834px) abre com a Sidebar recolhida (`4014:10830`). */
export const LG_QUERY = '(min-width: 64rem)'

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (notify: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}

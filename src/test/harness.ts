import { render } from '@testing-library/react'
import { createElement } from 'react'
import { App } from '../App'
import type { Timing } from '../app/timing'
import type { AppServices } from '../services/contracts'
import { createMockServices } from '../services/mock'

/** Relógio fixo: segunda 14/12/2026 → dia de atendimento quinta 17/12/2026. */
export const NOW = new Date(2026, 11, 14, 10, 0, 0)
export const ZERO_TIMING: Timing = {
  minAsyncMs: 0,
  minButtonActionMs: 0,
  searchDebounceMs: 0,
  searchIndicatorDelayMs: 0,
  minSearchChars: 2,
  checkInAutoReturnMs: 0,
}

/** Emula a largura da janela para `matchMedia('(min-width: Nrem)')`. */
export function setViewport(width: number) {
  window.matchMedia = (query: string) => {
    const rem = /min-width:\s*([\d.]+)rem/.exec(query)
    const matches = rem ? width >= Number(rem[1]) * 16 : false
    return {
      matches,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    } satisfies MediaQueryList
  }
}

export function renderApp({ width = 393, hash, path = '/', services }: { width?: number; hash?: string; path?: string; services?: Partial<AppServices> } = {}) {
  setViewport(width)
  const target = hash ? hash.replace(/^#/, '') || '/' : path
  window.history.replaceState(null, '', target)
  const base = createMockServices({ now: () => NOW, latencyMs: 0 })
  const merged: AppServices = { ...base, ...services }
  return { ...render(createElement(App, { services: merged, timing: ZERO_TIMING, now: () => NOW })), services: merged }
}

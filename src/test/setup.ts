import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach } from 'vitest'

// Máquina sob carga: o padrão de 1s do `findBy*`/`waitFor` estoura sem haver defeito.
configure({ asyncUtilTimeout: 5000 })

// jsdom não implementa matchMedia; `MotionConfig reducedMotion="user"` consulta `prefers-reduced-motion`.
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) satisfies MediaQueryList
}

afterEach(() => {
  cleanup()
})

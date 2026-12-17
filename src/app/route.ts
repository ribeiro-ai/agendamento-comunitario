import { useCallback, useEffect, useState } from 'react'
import { isSectorSlug, type SectorSlug } from '../config/house'

/**
 * Rotas por hash (sem `react-router-dom`, regra do AGENTS.md; `public/_redirects` mantém o SPA no Cloudflare Pages).
 * [DADO AUSENTE]: URLs oficiais — adotado `#/<módulo>`.
 */
export type Route =
  | { name: 'home' }
  | { name: 'busca' }
  | { name: 'assistencia' }
  | { name: 'agendar'; patientId: string | null; edit?: boolean; reschedule?: boolean }
  | { name: 'setores'; sector: SectorSlug | null }
  | { name: 'calendario' }
  | { name: 'configuracoes' }
  /** Fluxo mobile de agendamento; `from` decide o botão secundário da Identificação (Limpar | Voltar). */
  | { name: 'fluxo'; from: 'header' | 'lista' }

export function parseRoute(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?')
  const [head, arg] = path.split('/')
  const params = new URLSearchParams(query)
  switch (head) {
    case 'busca':
    case 'assistencia':
    case 'calendario':
    case 'configuracoes':
      return { name: head }
    case 'agendar':
      return { name: 'agendar', patientId: params.get('paciente'), edit: params.get('editar') === '1' || undefined, reschedule: params.get('reagendar') === '1' || undefined }
    case 'setores':
      return { name: 'setores', sector: arg && isSectorSlug(arg) ? arg : null }
    case 'fluxo':
      return { name: 'fluxo', from: arg === 'lista' ? 'lista' : 'header' }
    default:
      return { name: 'home' }
  }
}

export function routeHref(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/'
    case 'agendar':
      if (!route.patientId) return '#/agendar'
      return `#/agendar?paciente=${encodeURIComponent(route.patientId)}${route.edit ? '&editar=1' : route.reschedule ? '&reagendar=1' : ''}`
    case 'setores':
      return route.sector ? `#/setores/${route.sector}` : '#/setores'
    case 'fluxo':
      return `#/fluxo/${route.from}`
    default:
      return `#/${route.name}`
  }
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash))
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  const navigate = useCallback((next: Route) => {
    const href = routeHref(next)
    if (window.location.hash !== href) window.location.hash = href
    setRoute(next)
  }, [])
  return { route, navigate }
}

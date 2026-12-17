import { useCallback, useEffect, useState } from 'react'
import { getSector, isSectorSlug, type SectorSlug } from '../config/house'

/**
 * Roteamento nativo via History API (`pushState` / `popstate`), sem `react-router-dom`.
 * `public/_redirects` (`/* /index.html 200`) garante o fallback SPA no Cloudflare Pages.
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
  | { name: 'not-found'; path: string }

function normalizeInput(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed || trimmed === '#' || trimmed === '#/') return '/'
  if (trimmed.startsWith('#/')) return trimmed.slice(1)
  if (trimmed.startsWith('#')) return `/${trimmed.slice(1)}`
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

export function parseRoute(input: string): Route {
  const normalized = normalizeInput(input)
  const [rawPath, query = ''] = normalized.split('?')
  const cleanPath = rawPath.replace(/^\/+|\/+$/g, '')
  if (!cleanPath) return { name: 'home' }

  const segments = cleanPath.split('/')
  const [head, arg, extra] = segments
  const params = new URLSearchParams(query)

  switch (head) {
    case 'busca':
    case 'assistencia':
    case 'calendario':
    case 'configuracoes':
      return segments.length === 1 ? { name: head } : { name: 'not-found', path: rawPath }
    case 'agendar':
      if (segments.length > 1) return { name: 'not-found', path: rawPath }
      return {
        name: 'agendar',
        patientId: params.get('paciente'),
        edit: params.get('editar') === '1' || undefined,
        reschedule: params.get('reagendar') === '1' || undefined,
      }
    case 'setores':
      if (extra !== undefined) return { name: 'not-found', path: rawPath }
      if (!arg) return { name: 'setores', sector: null }
      return isSectorSlug(arg) ? { name: 'setores', sector: arg } : { name: 'not-found', path: rawPath }
    case 'fluxo':
      if (extra !== undefined || (arg !== 'header' && arg !== 'lista')) return { name: 'not-found', path: rawPath }
      return { name: 'fluxo', from: arg }
    default:
      return { name: 'not-found', path: rawPath }
  }
}

export function routeHref(route: Route): string {
  switch (route.name) {
    case 'home':
      return '/'
    case 'agendar':
      if (!route.patientId) return '/agendar'
      return `/agendar?paciente=${encodeURIComponent(route.patientId)}${route.edit ? '&editar=1' : route.reschedule ? '&reagendar=1' : ''}`
    case 'setores':
      return route.sector ? `/setores/${route.sector}` : '/setores'
    case 'fluxo':
      return `/fluxo/${route.from}`
    case 'not-found':
      return route.path
    default:
      return `/${route.name}`
  }
}

const APP_TITLE = 'Secretaria — Atendimento Comunitário'

export function routeTitle(route: Route): string {
  switch (route.name) {
    case 'home':
      return APP_TITLE
    case 'busca':
      return `Busca · ${APP_TITLE}`
    case 'assistencia':
      return `Assistência · ${APP_TITLE}`
    case 'agendar':
      return `${route.edit ? 'Editar cadastro' : route.reschedule ? 'Reagendar' : 'Agendar'} · ${APP_TITLE}`
    case 'setores':
      return `${route.sector ? getSector(route.sector).label : 'Serviços'} · ${APP_TITLE}`
    case 'calendario':
      return `Calendário · ${APP_TITLE}`
    case 'configuracoes':
      return `Configurações · ${APP_TITLE}`
    case 'fluxo':
      return `Novo agendamento · ${APP_TITLE}`
    case 'not-found':
      return `Página não encontrada · ${APP_TITLE}`
  }
}

function currentLocationPath(): string {
  if (window.location.hash.startsWith('#/')) {
    const clean = window.location.hash.slice(1)
    window.history.replaceState(null, '', clean)
    return clean
  }
  return `${window.location.pathname}${window.location.search}`
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseRoute(currentLocationPath()))

  const navigate = useCallback((next: Route) => {
    const href = routeHref(next)
    const current = `${window.location.pathname}${window.location.search}`
    if (current !== href) window.history.pushState(null, '', href)
    setRoute(next)
    document.documentElement.scrollTop = 0
  }, [])

  useEffect(() => {
    document.title = routeTitle(route)
  }, [route])

  useEffect(() => {
    const onPopState = () => setRoute(parseRoute(`${window.location.pathname}${window.location.search}`))
    const onLinkClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!(target instanceof HTMLAnchorElement)) return
      if (target.target && target.target !== '_self') return
      if (target.hasAttribute('download')) return
      const rawHref = target.getAttribute('href')
      if (!rawHref || rawHref.startsWith('http://') || rawHref.startsWith('https://') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return
      const url = new URL(target.href, window.location.origin)
      if (url.origin !== window.location.origin) return
      event.preventDefault()
      navigate(parseRoute(`${url.pathname}${url.search}${url.hash}`))
    }
    window.addEventListener('popstate', onPopState)
    document.addEventListener('click', onLinkClick)
    return () => {
      window.removeEventListener('popstate', onPopState)
      document.removeEventListener('click', onLinkClick)
    }
  }, [navigate])

  return { route, navigate }
}

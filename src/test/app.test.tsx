import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { parseRoute, routeHref } from '../app/route'
import { createServices } from '../services'
import { renderApp } from './harness'

describe('App', () => {
  it('Mobile (< md): header da secretaria e listagem do dia em <main>', async () => {
    renderApp({ width: 393 })
    expect(screen.getByRole('heading', { level: 1, name: 'Secretaria' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(await screen.findByText('Ana Paula Ferreira')).toBeInTheDocument()
  })

  it('rotas por hash fazem ida e volta', () => {
    for (const hash of ['#/', '#/busca', '#/assistencia', '#/agendar', '#/agendar?paciente=pat-3', '#/setores', '#/setores/saude-fisica', '#/calendario', '#/fluxo/lista']) {
      expect(routeHref(parseRoute(hash))).toBe(hash)
    }
    expect(parseRoute('#/setores/inexistente')).toEqual({ name: 'setores', sector: null })
  })

  it('createServices inicializa o modo demo em memória', async () => {
    const services = createServices()
    expect(await services.auth.isAuthenticated()).toBe(true)
  })
})

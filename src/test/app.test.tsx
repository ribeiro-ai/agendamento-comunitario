import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

  it('rotas limpas sem # fazem ida e volta e caem em 404 para caminhos inválidos', () => {
    for (const path of ['/', '/busca', '/assistencia', '/agendar', '/agendar?paciente=pat-3', '/setores', '/setores/saude-fisica', '/calendario', '/fluxo/lista']) {
      expect(routeHref(parseRoute(path))).toBe(path)
    }
    expect(parseRoute('/setores/inexistente')).toEqual({ name: 'not-found', path: '/setores/inexistente' })
    expect(parseRoute('/rota-fantasma')).toEqual({ name: 'not-found', path: '/rota-fantasma' })
  })

  it('rota desconhecida exibe página 404 com botão de retorno para o início', async () => {
    const user = userEvent.setup()
    renderApp({ width: 1440, path: '/pagina-que-nao-existe' })
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
    expect(screen.getByText('/pagina-que-nao-existe')).toBeInTheDocument()
    expect(document.title).toContain('Página não encontrada')
    await user.click(screen.getByRole('button', { name: 'Voltar para o início' }))
    expect(await screen.findByText('Ana Paula Ferreira')).toBeInTheDocument()
    expect(window.location.pathname).toBe('/')
  })

  it('createServices inicializa o modo demo em memória', async () => {
    const services = createServices()
    expect(await services.auth.isAuthenticated()).toBe(true)
  })
})

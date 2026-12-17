import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import * as O from '../components/ui/organisms'
import { ORGANISMS_COPY } from '../copy/organisms'
import { renderApp } from './harness'

const copy = ORGANISMS_COPY

describe('Marca → Home (#/)', () => {
  it('Sidebar: marca é link para a Home expandida e recolhida', () => {
    const props = { onCollapsedChange: () => undefined, sectorsOpen: false, onSectorsOpenChange: () => undefined, active: null, hrefFor: () => '#', sectorHref: () => '#' }
    const { rerender } = render(<O.Sidebar collapsed={false} {...props} />)
    expect(screen.getByRole('link', { name: copy.sidebar.homeLink })).toHaveAttribute('href', '#/')
    expect(screen.getByText(copy.sidebar.title)).toBeInTheDocument()
    rerender(<O.Sidebar collapsed {...props} />)
    expect(screen.getByRole('link', { name: copy.sidebar.homeLink })).toHaveAttribute('href', '#/')
  })

  it('Mobile Header: marca é link para a Home', () => {
    render(<O.MobileHeader onNewBooking={() => undefined} />)
    expect(screen.getByRole('link', { name: copy.mobileHeader.homeLink })).toHaveAttribute('href', '#/')
  })

  it('Desktop: clicar na marca volta da página atual para a Home', async () => {
    renderApp({ width: 1440, hash: '#/calendario' })
    await userEvent.click(screen.getByRole('link', { name: copy.sidebar.homeLink }))
    await waitFor(() => expect(window.location.hash === '' || window.location.hash === '#/').toBe(true))
    await waitFor(() => expect(screen.queryByRole('link', { name: copy.sidebar.items.calendario })).not.toHaveAttribute('aria-current'))
  })

  it('Mobile: clicar na marca sai do fluxo e volta para a Listagem do Dia', async () => {
    renderApp({ width: 393, hash: '#/fluxo/header' })
    await userEvent.click(screen.getByRole('link', { name: copy.mobileHeader.homeLink }))
    expect(await screen.findByText('Ana Paula Ferreira')).toBeInTheDocument()
  })
})

describe('Casca Desktop/Tablet (4014:15204 · 4014:10823 · 4014:10830)', () => {
  it('raiz pad 24 simétrico sem fundo opaco + Content com 4 cantos 3xl, borda e sombra glass/shell', () => {
    renderApp({ width: 1440, hash: '#/' })
    const shell = screen.getByTestId('app-shell')
    for (const token of ['rounded-3xl', 'border', 'border-subtle', 'shadow-glass', 'overflow-hidden']) expect(shell).toHaveClass(token)
    const root = shell.parentElement
    expect(root).toHaveClass('p-6')
    expect(root).not.toHaveClass('bg-base')
    expect(root?.querySelector('canvas[aria-hidden="true"]')).toHaveClass('bg-subtle')
    expect(screen.getByRole('main')).toHaveClass('bg-base')
  })

  it('roda do mouse ou arraste fora da lista rola a lista; dentro dela segue nativo', async () => {
    renderApp({ width: 1440, hash: '#/busca' })
    const row = await screen.findByText('Ana Paula Ferreira')
    const list = row.closest('ul') as HTMLElement
    list.style.overflowY = 'auto'
    Object.defineProperties(list, { scrollHeight: { value: 3000 }, clientHeight: { value: 500 } })
    const title = screen.getByRole('heading', { level: 1 })
    fireEvent.wheel(title, { deltaY: 120 })
    fireEvent.wheel(screen.getByRole('link', { name: copy.sidebar.homeLink }), { deltaY: 30 })
    expect(list.scrollTop).toBe(150)
    fireEvent.wheel(row, { deltaY: 100 })
    fireEvent.wheel(title, { deltaY: 100, ctrlKey: true })
    expect(list.scrollTop).toBe(150)
    fireEvent.touchStart(title, { touches: [{ clientY: 200 }] })
    fireEvent.touchMove(title, { touches: [{ clientY: 160 }] })
    expect(list.scrollTop).toBe(190)
  })

  it('Mobile: fundo líquido na raiz sem fundo opaco', () => {
    const { container } = renderApp({ width: 393, hash: '#/' })
    const root = container.firstElementChild
    expect(root?.querySelector(':scope > canvas[aria-hidden="true"]')).toBeInTheDocument()
    expect(root).not.toHaveClass('bg-surface-l2')
  })
})

describe('Modais — ações à direita (primaryAxisAlignItems MAX, botões HUG)', () => {
  it('Descartar (4011:41167), Confirmação (4011:40107) e Feedback destrutivo (4011:41251)', () => {
    const { rerender } = render(<O.ModalDiscard open onKeepEditing={() => undefined} onDiscard={() => undefined} />)
    expect(screen.getByRole('button', { name: copy.discard.discard }).parentElement).toHaveClass('justify-end')
    rerender(<O.ModalConfirm open name="Helena" sector="saude-fisica" date="25/12/2026" onCancel={() => undefined} onConfirm={() => undefined} />)
    expect(screen.getByRole('button', { name: copy.confirm.confirm }).parentElement).toHaveClass('justify-end')
    rerender(<O.ModalFeedback open tone="destructive" onClose={() => undefined} name="Mariana" sector="Bem-estar" date="07/01/2027" onRetry={() => undefined} />)
    const retry = screen.getByRole('button', { name: copy.feedback.retry })
    expect(retry.parentElement).toHaveClass('justify-end')
    expect(retry).not.toHaveClass('w-full')
  })

  it('Feedback positivo: texto centralizado (4011:41229 textAlign CENTER)', () => {
    render(<O.ModalFeedback open tone="positive" onClose={() => undefined} name="Mariana" sector="Bem-estar" date="07/01/2027" countdown={{ seconds: 3, progress: 1 }} />)
    expect(screen.getByRole('heading', { name: copy.feedback.successTitle }).parentElement).toHaveClass('text-center')
  })
})

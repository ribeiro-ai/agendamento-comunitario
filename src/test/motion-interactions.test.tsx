import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { IconButtonMore } from '../components/ui/IconButton'
import { NavGroup } from '../components/ui/molecules/NavGroup'
import { OccupancyRing } from '../components/ui/OccupancyRing'
import { DialogLayer } from '../components/ui/organisms'
import { Reveal } from '../components/ui/Reveal'
import { MOLECULES_COPY } from '../copy/molecules'
import { axeViolations } from './axe'
import { renderApp } from './harness'

describe('Micro-interações', () => {
  it('Reveal: monta/desmonta o bloco condicional', async () => {
    function Harness() {
      const [show, setShow] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setShow((value) => !value)}>
            alternar
          </button>
          <Reveal show={show}>
            <p>datas</p>
          </Reveal>
        </>
      )
    }
    render(<Harness />)
    expect(screen.queryByText('datas')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'alternar' }))
    expect(screen.getByText('datas')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'alternar' }))
    await waitFor(() => expect(screen.queryByText('datas')).not.toBeInTheDocument())
  })

  it('Mais opções: 3 pontos independentes; onda só no hover — nunca no foco nem no clique', () => {
    const { container } = render(<IconButtonMore label="Mais opções" open={false} />)
    const circles = () => Array.from(container.querySelectorAll('circle'))
    const button = screen.getByRole('button', { name: 'Mais opções' })
    expect(circles().map((circle) => circle.getAttribute('cx'))).toEqual(['3.875', '10', '16.125'])
    const mounted = circles()[0]
    fireEvent.focus(button)
    fireEvent.click(button)
    expect(circles()[0]).toBe(mounted)
    fireEvent.mouseEnter(button)
    expect(circles()[0]).not.toBe(mounted)
  })

  it('Nav Group: caret gira em vez de trocar de ícone e submenu abre/fecha', async () => {
    function Harness() {
      const [open, setOpen] = useState(false)
      return (
        <nav aria-label="teste">
          <NavGroup open={open} onOpenChange={setOpen} hrefFor={(sector) => `#/setores/${sector}`} />
        </nav>
      )
    }
    const { container } = render(<Harness />)
    const toggle = screen.getByRole('button', { name: MOLECULES_COPY.navGroup.toggle })
    const caret = toggle.querySelector('svg')
    await userEvent.click(toggle)
    expect(toggle.querySelector('svg')).toBe(caret)
    expect(screen.getAllByRole('listitem')).toHaveLength(5)
    expect(await axeViolations(container)).toEqual([])
    await userEvent.click(toggle)
    await waitFor(() => expect(screen.queryAllByRole('listitem')).toHaveLength(0))
    // Link "Setores": abre se fechado, fecha se aberto (e continua apontando para #/setores).
    const link = screen.getByRole('link', { name: MOLECULES_COPY.navGroup.sectors })
    expect(link).toHaveAttribute('href', '#/setores')
    await userEvent.click(link)
    expect(screen.getAllByRole('listitem')).toHaveLength(5)
    await userEvent.click(link)
    await waitFor(() => expect(screen.queryAllByRole('listitem')).toHaveLength(0))
  })

  it('Occupancy Ring: arcos arredondados, contorno na cor sutil do setor e sem arco quando 0', async () => {
    const { container, rerender } = render(<OccupancyRing sector="saude-fisica" scheduledRatio={0.6} presentRatio={0.4} percent={40} />)
    for (const key of ['scheduled', 'present']) expect(container.querySelector(`[data-ring="${key}"]`)).toHaveAttribute('stroke-linecap', 'round')
    const edges = container.querySelectorAll<SVGCircleElement>('[data-ring="edge"]')
    expect(edges).toHaveLength(2)
    edges.forEach((edge) => expect(edge.style.stroke).toBe('var(--bg-service-bar-subtle-saude-fisica)'))
    expect(await axeViolations(container)).toEqual([])
    rerender(<OccupancyRing sector="saude-fisica" scheduledRatio={0} presentRatio={0} percent={0} />)
    expect(container.querySelector('[data-ring="present"]')).not.toBeInTheDocument()
  })

  it('Occupancy Ring: arcos partem de 0 e enchem até o valor', async () => {
    const { container } = render(<OccupancyRing sector="saude-fisica" scheduledRatio={1} presentRatio={0.4} percent={40} />)
    const filled = () => Number.parseFloat(container.querySelector('[data-ring="present"]')?.getAttribute('stroke-dasharray') ?? '')
    expect(filled()).toBe(0)
    await waitFor(() => expect(filled()).toBeCloseTo(0.4))
  })

  it('1ª página aberta: a lista entra em cascata (o shell não bloqueia a entrada dos filhos)', async () => {
    for (const width of [393, 1440]) {
      const { unmount } = renderApp({ width, hash: '#/' })
      const row = (await screen.findByText('Ana Paula Ferreira')).closest('li') as HTMLElement
      expect(Number(row.style.opacity)).toBeLessThan(1)
      await waitFor(() => expect(row.style.opacity).toBe('1'))
      unmount()
    }
  })

  it('DialogLayer: renderiza em portal no document.body, fora da casca', () => {
    const { container } = render(
      <div data-shell>
        <DialogLayer open onClose={() => undefined}>
          {({ titleId }) => <h2 id={titleId}>Título</h2>}
        </DialogLayer>
      </div>,
    )
    const dialog = screen.getByRole('dialog', { name: 'Título' })
    expect(container.contains(dialog)).toBe(false)
    expect(dialog.parentElement?.parentElement).toBe(document.body)
  })
})

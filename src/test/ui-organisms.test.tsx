import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { PatientListRow } from '../components/ui/molecules'
import * as O from '../components/ui/organisms'
import { ORGANISMS_COPY } from '../copy/organisms'
import { MOLECULES_COPY } from '../copy/molecules'
import { axeViolations } from './axe'

const copy = ORGANISMS_COPY

describe('Organismos', () => {
  it('Sidebar: navegação, setores e recolher', async () => {
    function Harness() {
      const [collapsed, setCollapsed] = useState(false)
      const [open, setOpen] = useState(false)
      return (
        <O.Sidebar
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          sectorsOpen={open}
          onSectorsOpenChange={setOpen}
          active="buscar"
          hrefFor={(item) => `#${item}`}
          sectorHref={(sector) => `#setores/${sector}`}
        />
      )
    }
    render(<Harness />)
    const nav = screen.getByRole('navigation', { name: copy.sidebar.navLabel })
    expect(nav).toBeInTheDocument()
    expect(screen.getByRole('link', { name: copy.sidebar.items.buscar })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: MOLECULES_COPY.navGroup.sectors })).toHaveAttribute('href', '#/setores')
    await userEvent.click(screen.getByRole('button', { name: MOLECULES_COPY.navGroup.toggle }))
    expect(screen.getByRole('link', { name: 'Assistência Social' })).toHaveAttribute('href', '#setores/assistencia-social')
    await userEvent.click(screen.getByRole('button', { name: copy.sidebar.collapse }))
    expect(screen.getByRole('button', { name: copy.sidebar.expand })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(copy.sidebar.title)).not.toBeInTheDocument()
    // Submenu sai com `SUBMENU_VARIANTS` (AnimatePresence): some do DOM ao fim da transição.
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Assistência Social' })).not.toBeInTheDocument())
  })

  it('Modal — Confirmação: dialog modal, foco inicial, Esc e ações', async () => {
    const onCancel = vi.fn()
    const onConfirm = vi.fn()
    render(<O.ModalConfirm open name="Helena Martins Duarte" sector="assistencia-social" date="25/12/2026" onCancel={onCancel} onConfirm={onConfirm} />)
    const dialog = screen.getByRole('dialog', { name: copy.confirm.title })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription(copy.confirm.description)
    expect(screen.getByRole('button', { name: copy.confirm.confirm })).toHaveFocus()
    await userEvent.click(screen.getByRole('button', { name: copy.confirm.confirm }))
    expect(onConfirm).toHaveBeenCalledOnce()
    await userEvent.keyboard('{Escape}')
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('Modal — Descartar: Tab preso no diálogo e saída animada', async () => {
    function Harness() {
      const [open, setOpen] = useState(true)
      return (
        <>
          <button type="button">fora</button>
          <O.ModalDiscard open={open} onKeepEditing={() => setOpen(false)} onDiscard={() => setOpen(false)} />
        </>
      )
    }
    render(<Harness />)
    const keep = screen.getByRole('button', { name: copy.discard.keepEditing })
    expect(keep).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: copy.discard.discard })).toHaveFocus()
    await userEvent.tab()
    expect(keep).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('Modal — Feedback: positivo com countdown e erro com nova tentativa', async () => {
    const onRetry = vi.fn()
    const { rerender } = render(
      <O.ModalFeedback open tone="positive" onClose={() => undefined} name="Mariana Alves Rocha" sector="Bem-estar" date="07/01/2027" countdown={{ seconds: 3, progress: 0.75 }} />,
    )
    expect(screen.getByRole('dialog', { name: copy.feedback.successTitle })).toBeInTheDocument()
    expect(screen.getByRole('timer')).toBeInTheDocument()
    expect(screen.getByText('Mariana Alves Rocha').tagName).toBe('STRONG')
    rerender(<O.ModalFeedback open tone="destructive" onClose={() => undefined} name="Mariana" sector="Bem-estar" date="07/01/2027" onRetry={onRetry} />)
    await userEvent.click(screen.getByRole('button', { name: copy.feedback.retry }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('Bottom Sheet — Setor: escolhe setor e fecha', async () => {
    const onSelect = vi.fn()
    const onClose = vi.fn()
    render(<O.BottomSheetSector open value={null} onSelect={onSelect} onClose={onClose} />)
    expect(screen.getByRole('dialog', { name: copy.sectorSheet.title })).toHaveAttribute('aria-modal', 'true')
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Orientação de Saúde' }))
    expect(onSelect).toHaveBeenCalledWith('saude-fisica')
    await userEvent.click(screen.getByRole('button', { name: copy.sectorSheet.close }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('Mobile Header (button|icon), TableCard vazio e Sector List', async () => {
    const onNew = vi.fn()
    const onSelect = vi.fn()
    render(
      <>
        <O.MobileHeader action="icon" onNewBooking={onNew} />
        <O.TableCard empty onNewPatient={() => undefined} />
        <O.SectorList items={[{ sector: 'saude-fisica', present: 27, absent: 3, scheduled: 30, ring: { percent: 84, scheduledRatio: 1, presentRatio: 0.84 } }]} onSelect={onSelect} />
      </>,
    )
    await userEvent.click(screen.getByRole('button', { name: copy.mobileHeader.newBooking }))
    expect(onNew).toHaveBeenCalledOnce()
    expect(screen.getByText(MOLECULES_COPY.emptySearch.title)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Orientação de Saúde/ }))
    expect(onSelect).toHaveBeenCalledWith('saude-fisica')
  })

  it('galeria de organismos sem violações axe', async () => {
    const { container } = render(
      <div>
        <O.MobileHeader onNewBooking={() => undefined} />
        <main>
          <O.Sidebar collapsed={false} onCollapsedChange={() => undefined} sectorsOpen onSectorsOpenChange={() => undefined} active="agendar" hrefFor={(item) => `#${item}`} sectorHref={(sector) => `#${sector}`} />
          <O.TableCard empty={false}>
            <PatientListRow name="Ana Paula Ferreira" maskedPhone="**** 3150" birthDate="22/03/1978" sector="bem-estar" theme={null} expanded={false} onExpandedChange={() => undefined} />
          </O.TableCard>
          <O.DialogShell>
            <p>{copy.sidebar.subtitle}</p>
          </O.DialogShell>
          <O.ModalConfirm open name="Helena" sector="saude-fisica" date="25/12/2026" onCancel={() => undefined} onConfirm={() => undefined} />
        </main>
      </div>,
    )
    expect(await axeViolations(container)).toEqual([])
  })
})

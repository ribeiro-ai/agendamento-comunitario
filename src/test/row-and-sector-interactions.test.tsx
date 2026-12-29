import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FLOWS_COPY } from '../copy/flows'
import { MOLECULES_COPY } from '../copy/molecules'
import { ORGANISMS_COPY } from '../copy/organisms'
import { PAGES_COPY } from '../copy/pages'
import { axeViolations } from './axe'
import { renderApp } from './harness'

const DESKTOP = 1440
const row = MOLECULES_COPY.patientRow
const S = PAGES_COPY.setores

describe('Patient List Row — fileira clicável e Fast check-in', () => {
  it('clicar no nome (qualquer área do cabeçalho) expande e recolhe a linha', async () => {
    const user = userEvent.setup()
    const { container } = renderApp({ width: DESKTOP })
    await user.click(await screen.findByText('Ana Paula Ferreira'))
    const header = screen.getByRole('button', { name: row.collapse('Ana Paula Ferreira') })
    expect(header).toHaveAttribute('aria-expanded', 'true')
    expect(await axeViolations(container)).toEqual([])
    await user.click(header)
    expect(screen.getByRole('button', { name: row.expand('Ana Paula Ferreira') })).toHaveAttribute('aria-expanded', 'false')
  })

  it('borda do setor só quando o check-in está disponível hoje; avatar abre o Fast check-in sem expandir a linha', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP })
    await screen.findByText('Carlos Eduardo Pires')
    const quick = screen.getByRole('button', { name: row.checkIn('Carlos Eduardo Pires') })
    expect(quick.querySelector('span')).toHaveClass('border', 'border-service-saude-fisica')
    await user.click(quick)
    expect(screen.getByRole('dialog', { name: ORGANISMS_COPY.confirm.title })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: row.expand('Carlos Eduardo Pires') })).toHaveAttribute('aria-expanded', 'false')
    await user.click(screen.getByRole('button', { name: ORGANISMS_COPY.confirm.back }))

    // Agendamento de outra data: sem check-in rápido e sem borda.
    window.history.pushState(null, '', '/busca')
    window.dispatchEvent(new PopStateEvent('popstate'))
    const header = await screen.findByRole('button', { name: row.expand('Beatriz Souza Martins') })
    expect(screen.queryByRole('button', { name: row.checkIn('Beatriz Souza Martins') })).not.toBeInTheDocument()
    expect(header.querySelector('span.rounded-full')).not.toHaveClass('border')

    // Check-in já feito (busca global inclui check-ins): botão de desfazer check-in sem borda do setor.
    await user.type(screen.getByRole('searchbox'), 'Helena')
    const done = await screen.findByRole('button', { name: row.expand('Helena Martins Duarte') })
    expect(screen.queryByRole('button', { name: row.checkIn('Helena Martins Duarte') })).not.toBeInTheDocument()
    const undo = screen.getByRole('button', { name: row.undoCheckIn('Helena Martins Duarte') })
    expect(undo).toHaveAttribute('data-quick-undo')
    expect(undo.querySelector('[data-checked-in]')).not.toHaveClass('border')
    expect(done.querySelector('[data-checked-in]')).toBeNull()
  })

  it('Tab dentro do menu em portal fecha o menu e devolve o foco ao botão', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP })
    await user.click(await screen.findByText('Ana Paula Ferreira'))
    const more = await screen.findByRole('button', { name: row.more('Ana Paula Ferreira') })
    await user.click(more)
    expect(screen.getByRole('menu')).toBeInTheDocument()
    await user.tab()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(more).toHaveFocus()
    await user.click(more)
    await user.tab({ shift: true })
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(more).toHaveFocus()
  })

  it('falha no check-in ou no cancelamento mostra role="alert" no modal e limpa ao reabrir', async () => {
    const user = userEvent.setup()
    const { services } = renderApp({ width: DESKTOP })
    services.dayList.checkIn = () => Promise.reject(new Error('rede'))
    services.bookings.cancel = () => Promise.reject(new Error('rede'))
    await user.click(await screen.findByRole('button', { name: row.checkIn('Carlos Eduardo Pires') }))
    const confirm = screen.getByRole('dialog', { name: ORGANISMS_COPY.confirm.title })
    await user.click(within(confirm).getByRole('button', { name: ORGANISMS_COPY.confirm.confirm }))
    expect(await within(confirm).findByRole('alert')).toHaveTextContent(FLOWS_COPY.checkIn.error)
    await user.click(within(confirm).getByRole('button', { name: ORGANISMS_COPY.confirm.back }))
    await user.click(screen.getByRole('button', { name: row.checkIn('Carlos Eduardo Pires') }))
    expect(within(screen.getByRole('dialog', { name: ORGANISMS_COPY.confirm.title })).queryByRole('alert')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: ORGANISMS_COPY.confirm.back }))

    await user.click(screen.getByText('Ana Paula Ferreira'))
    await user.click(await screen.findByRole('button', { name: row.more('Ana Paula Ferreira') }))
    await user.click(screen.getByRole('menuitem', { name: MOLECULES_COPY.rowActionMenu['cancel-booking'] }))
    const cancel = screen.getByRole('dialog', { name: PAGES_COPY.cancel.title })
    await user.click(within(cancel).getByRole('button', { name: PAGES_COPY.cancel.confirm }))
    expect(await within(cancel).findByRole('alert')).toHaveTextContent(PAGES_COPY.cancel.error)
  })

  it('menu de ações reflete os 3 cenários do Figma (hoje, outra data/check-in, sem agendamento)', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP, hash: '#/busca' })

    // 1. Com agendamento hoje sem check-in → 4 itens
    await user.click(await screen.findByText('Carlos Eduardo Pires'))
    await user.click(await screen.findByRole('button', { name: row.more('Carlos Eduardo Pires') }))
    expect(within(screen.getByRole('menu')).getAllByRole('menuitem').map((m) => m.textContent)).toEqual([
      MOLECULES_COPY.rowActionMenu['check-in'],
      MOLECULES_COPY.rowActionMenu['edit-patient'],
      MOLECULES_COPY.rowActionMenu.reschedule,
      MOLECULES_COPY.rowActionMenu['cancel-booking'],
    ])

    // 2. Com agendamento em outra data → 3 itens (sem check-in)
    await user.click(await screen.findByText('Beatriz Souza Martins'))
    await user.click(await screen.findByRole('button', { name: row.more('Beatriz Souza Martins') }))
    expect(within(screen.getByRole('menu')).getAllByRole('menuitem').map((m) => m.textContent)).toEqual([
      MOLECULES_COPY.rowActionMenu['edit-patient'],
      MOLECULES_COPY.rowActionMenu.reschedule,
      MOLECULES_COPY.rowActionMenu['cancel-booking'],
    ])

    // 3. Sem agendamento ativo → Editar cadastro + Agendar (navega para #/agendar)
    await user.click(await screen.findByText('Beatriz Souza Lima'))
    await user.click(await screen.findByRole('button', { name: row.more('Beatriz Souza Lima') }))
    const menu = screen.getByRole('menu')
    expect(within(menu).getAllByRole('menuitem').map((m) => m.textContent)).toEqual([
      MOLECULES_COPY.rowActionMenu['edit-patient'],
      MOLECULES_COPY.rowActionMenu['new-booking'],
    ])
    await user.click(within(menu).getByRole('menuitem', { name: MOLECULES_COPY.rowActionMenu['new-booking'] }))
    await waitFor(() => expect(`${window.location.pathname}${window.location.search}`).toBe('/agendar?paciente=pat-25'))
  })

  it('Editar cadastro abre todos os campos habilitados (sem bloquear nome, WhatsApp, nascimento ou motivo do atendimento)', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP, hash: '#/busca' })
    await user.click(await screen.findByText('Carlos Eduardo Pires'))
    await user.click(await screen.findByRole('button', { name: row.more('Carlos Eduardo Pires') }))
    await user.click(within(screen.getByRole('menu')).getByRole('menuitem', { name: MOLECULES_COPY.rowActionMenu['edit-patient'] }))
    const nameInput = await screen.findByDisplayValue('Carlos Eduardo Pires')
    expect(nameInput).toBeEnabled()
    expect(screen.getByLabelText(PAGES_COPY.form.whatsapp)).toBeEnabled()
    expect(screen.getByLabelText(PAGES_COPY.form.birth)).toBeEnabled()
    expect(screen.getByLabelText(PAGES_COPY.form.theme)).toBeEnabled()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('modal de cancelamento com ações à direita', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP })
    await user.click(await screen.findByText('Ana Paula Ferreira'))
    await user.click(await screen.findByRole('button', { name: row.more('Ana Paula Ferreira') }))
    await user.click(screen.getByRole('menuitem', { name: MOLECULES_COPY.rowActionMenu['cancel-booking'] }))
    const dialog = screen.getByRole('dialog', { name: PAGES_COPY.cancel.title })
    expect(within(dialog).getByRole('button', { name: PAGES_COPY.cancel.confirm }).parentElement).toHaveClass('justify-end')
  })
})

describe('Setor aberto — presença e data', () => {
  it('filtro de presença exibe "Todos" sem numeral em todos os estados', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP, hash: '#/setores/bem-estar' })
    await screen.findByText('Vera Lúcia Campos')
    const todos = () => screen.getByRole('radio', { name: S.all }).closest('label')
    expect(todos()?.textContent).toBe(S.all)
    await user.click(screen.getByRole('radio', { name: S.present }))
    expect(todos()?.textContent).toBe(S.all)
    await user.click(screen.getByRole('radio', { name: S.absent }))
    expect(todos()?.textContent).toBe(S.all)
  })

  it('Setor aberto: subtítulo recolhido mostra motivo do atendimento, mas card expandido mostra Identificador real', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP, hash: '#/setores/saude-fisica' })
    await screen.findByText('Jorge Luiz Vasconcelos')
    expect(screen.getByText('Pós-cirúrgico cardíaco')).toBeInTheDocument()
    await user.click(screen.getByText('Jorge Luiz Vasconcelos'))
    expect(await screen.findByText('**** 5867')).toBeInTheDocument()
    expect(screen.getByText(row.whatsappLabel).nextElementSibling).toHaveTextContent('**** 5867')
    expect(screen.getByText(row.themeLabel).nextElementSibling).toHaveTextContent('Pós-cirúrgico cardíaco')
  })

  it('Date Trigger abre o menu de datas, troca a data e recarrega a lista; Esc fecha', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP, hash: '#/setores/bem-estar' })
    await screen.findByText('Vera Lúcia Campos')
    const trigger = screen.getByRole('button', { name: /17\/12\/2026/ })
    expect(trigger).toBeEnabled()
    await user.click(trigger)
    const menu = screen.getByRole('menu', { name: S.dateMenu })
    expect(menu.closest('section')).toBeNull()
    expect(within(menu).getAllByRole('menuitemradio')).toHaveLength(7)
    expect(within(menu).getAllByRole('menuitemradio')[0]).toHaveTextContent('17/12/2026')
    expect(within(menu).queryByText('24/12/2026')).not.toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    await user.click(trigger)
    await user.click(screen.getByRole('menuitemradio', { name: '18/02/2027' }))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /18\/02\/2027/ })).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText('Vera Lúcia Campos')).not.toBeInTheDocument())
    expect(await screen.findByText(S.emptyDate)).toBeInTheDocument()
    expect(screen.queryByText(MOLECULES_COPY.emptySearch.description)).not.toBeInTheDocument()
  })
})

import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FLOWS_COPY } from '../copy/flows'
import { MOLECULES_COPY } from '../copy/molecules'
import { ORGANISMS_COPY } from '../copy/organisms'
import { ServiceError } from '../domain/types'
import { axeViolations } from './axe'
import { renderApp } from './harness'

const C = FLOWS_COPY

async function identify(user: ReturnType<typeof userEvent.setup>, name: string, whatsapp: string, birth: string) {
  await user.type(screen.getByLabelText(C.identify.name), name)
  await user.type(screen.getByLabelText(C.identify.whatsapp), whatsapp)
  await user.type(screen.getByLabelText(C.identify.birth), birth)
  await user.click(screen.getByRole('button', { name: C.identify.next }))
}

describe('Fase 5 · Mobile-v1.6', () => {
  it('00 · Listagem do dia: título com a data, linhas do mock e sem violações axe', async () => {
    const { container } = renderApp()
    expect(await screen.findByText('Ana Paula Ferreira')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Lista de agendados 17\/12\/2026/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Secretaria' })).toBeInTheDocument()
    expect(await axeViolations(container)).toEqual([])
  })

  it('00b · check-in rápido pelo badge atualiza a linha', async () => {
    const user = userEvent.setup()
    renderApp()
    await user.click(await screen.findByRole('button', { name: 'Confirmar presença de Carlos Eduardo Pires' }))
    const dialog = screen.getByRole('dialog', { name: C.checkIn.title })
    expect(within(dialog).getByText('Hipertensão arterial')).toBeInTheDocument()
    expect(await axeViolations(dialog)).toEqual([])
    await user.click(within(dialog).getByRole('button', { name: C.checkIn.confirm }))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Confirmar presença de Carlos Eduardo Pires' })).not.toBeInTheDocument())
  })

  it('00b · check-in mostra sucesso, mantém o nome na lista e pode ser desfeito', async () => {
    const user = userEvent.setup()
    const { services } = renderApp()
    await user.click(await screen.findByRole('button', { name: 'Confirmar presença de Carlos Eduardo Pires' }))
    await user.click(screen.getByRole('button', { name: C.checkIn.confirm }))
    const success = await screen.findByRole('dialog', { name: C.done.checkedIn })
    expect(screen.getByRole('heading', { name: C.done.checkedIn })).toHaveFocus()
    expect(await axeViolations(success)).toEqual([])
    await user.click(within(success).getByRole('button', { name: C.active.backToList }))
    await user.click(await screen.findByRole('button', { name: 'Desfazer check-in de Carlos Eduardo Pires' }))

    const undo = await screen.findByRole('dialog', { name: C.undoCheckIn.title })
    const action = within(undo).getByRole('button', { name: C.undoCheckIn.confirm })
    expect(action).toHaveClass('bg-action-destructive')
    expect(await axeViolations(undo)).toEqual([])
    const original = services.dayList.undoCheckIn
    services.dayList.undoCheckIn = () => Promise.reject(new ServiceError('network'))
    await user.click(action)
    expect(await within(undo).findByRole('alert')).toHaveTextContent(C.undoCheckIn.error)
    services.dayList.undoCheckIn = original
    await user.click(action)
    const undone = await screen.findByRole('dialog', { name: C.undoCheckIn.done })
    await user.click(within(undone).getByRole('button', { name: C.active.backToList }))
    expect(await screen.findByRole('button', { name: 'Confirmar presença de Carlos Eduardo Pires' })).toBeInTheDocument()
  })

  it('00b · falha no check-in rápido mostra role="alert", mantém o diálogo e limpa ao reabrir', async () => {
    const user = userEvent.setup()
    const { services } = renderApp()
    services.dayList.checkIn = () => Promise.reject(new ServiceError('network'))
    const badge = await screen.findByRole('button', { name: 'Confirmar presença de Carlos Eduardo Pires' })
    expect(badge.firstElementChild).toHaveClass('border', 'border-service-saude-fisica')
    await user.click(badge)
    const dialog = screen.getByRole('dialog', { name: C.checkIn.title })
    await user.click(within(dialog).getByRole('button', { name: C.checkIn.confirm }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(C.checkIn.error)
    await user.click(within(dialog).getByRole('button', { name: C.checkIn.back }))
    await user.click(screen.getByRole('button', { name: 'Confirmar presença de Carlos Eduardo Pires' }))
    expect(within(screen.getByRole('dialog', { name: C.checkIn.title })).queryByRole('alert')).not.toBeInTheDocument()
  })

  it('busca e filtro locais; sem resultado mostra o estado vazio', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Ana Paula Ferreira')
    await user.type(screen.getByRole('searchbox'), 'daniel')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    await user.clear(screen.getByRole('searchbox'))
    await user.type(screen.getByRole('searchbox'), 'zzz')
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    await user.clear(screen.getByRole('searchbox'))
    await user.click(screen.getByRole('button', { name: 'Todos os setores' }))
    await user.click(await screen.findByRole('menuitemradio', { name: /Orientação de Saúde/ }))
    const saudeFisicaItems = screen.getAllByRole('listitem').map((item) => item.textContent)
    expect(saudeFisicaItems).toHaveLength(10)
    expect(saudeFisicaItems).toEqual(
      expect.arrayContaining([
        expect.stringContaining('Carlos Eduardo Pires'),
        expect.stringContaining('João Batista Ramos'),
      ]),
    )
  })

  it('campos de digitação usam text-base (16px): sem zoom automático do iOS', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Ana Paula Ferreira')
    const expectNoZoom = (fields: HTMLElement[]) => {
      for (const field of fields) {
        expect(field).toHaveClass('text-base')
        expect(field).not.toHaveClass('text-sm')
      }
    }
    expectNoZoom([screen.getByRole('searchbox')])
    await user.click(screen.getByRole('button', { name: 'Novo agendamento' }))
    await screen.findByLabelText(C.identify.name)
    expectNoZoom([C.identify.name, C.identify.whatsapp, C.identify.birth].map((label) => screen.getByLabelText(label)))
    await identify(user, 'Mariana Alves Rocha', '21987654321', '14091988')
    await user.click(await screen.findByRole('button', { name: new RegExp(C.schedule.sector) }))
    await user.click(await screen.findByRole('menuitemradio', { name: /Apoio Psicológico/ }))
    expectNoZoom([screen.getByLabelText(C.schedule.theme)])
  })

  it('busca na lista: primeiro quem começa com o termo, depois sobrenome, depois quem só contém', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Ana Paula Ferreira')
    await user.type(screen.getByRole('searchbox'), 'ma')
    const rows = screen.getAllByRole('listitem').map((row) => row.textContent ?? '')
    const position = (name: string) => rows.findIndex((row) => row.includes(name))
    expect(rows.slice(0, 3).every((row) => row.startsWith('Ma'))).toBe(true)
    expect(position('Helena Martins Duarte')).toBeGreaterThan(position('Maria Aparecida Conceição'))
    expect(position('Amanda Correia Silveira')).toBeGreaterThan(position('Vanessa Pereira Machado'))
  })

  it('teclado: tocar fora, arrastar a lista ou a busca sair da tela tira o foco; tocar no próprio campo mantém', async () => {
    const user = userEvent.setup()
    renderApp()
    const row = await screen.findByText('Ana Paula Ferreira')
    const input = screen.getByRole('searchbox')
    await user.type(input, 'an')
    fireEvent.touchMove(input)
    fireEvent.scroll(document)
    expect(input).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Limpar busca' }))
    input.focus()
    fireEvent.touchMove(row)
    expect(input).not.toHaveFocus()
    input.focus()
    fireEvent.pointerUp(row)
    expect(input).not.toHaveFocus()
    input.focus()
    const box = input.parentElement?.parentElement as HTMLElement
    box.getBoundingClientRect = () => new DOMRect(0, -60, 200, 50)
    fireEvent.scroll(document)
    expect(input).not.toHaveFocus()
  })

  it('paciente não encontrado: caixa com borda e cantos do TableCard', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Ana Paula Ferreira')
    await user.type(screen.getByRole('searchbox'), 'zzz')
    const title = screen.getByRole('heading', { name: MOLECULES_COPY.emptySearch.title })
    expect(title.parentElement?.parentElement).toHaveClass('rounded-xl', 'border', 'border-subtle')
  })

  it('logo na Home reinicia a busca e o filtro de setor', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Ana Paula Ferreira')
    await user.click(screen.getByRole('button', { name: 'Todos os setores' }))
    await user.click(await screen.findByRole('menuitemradio', { name: /Orientação de Saúde/ }))
    await user.type(screen.getByRole('searchbox'), 'carlos')
    await user.click(screen.getByRole('link', { name: ORGANISMS_COPY.mobileHeader.homeLink }))
    expect(await screen.findByText('Ana Paula Ferreira')).toBeInTheDocument()
    expect(screen.getByRole('searchbox')).toHaveValue('')
    expect(screen.getByRole('button', { name: 'Todos os setores' })).toBeInTheDocument()
  })

  it('filtro de setores fecha ao tocar fora e ao rolar; rolagem automática não fecha', async () => {
    const user = userEvent.setup()
    renderApp()
    const row = await screen.findByText('Ana Paula Ferreira')
    const trigger = screen.getByRole('button', { name: 'Todos os setores' })
    await user.click(trigger)
    await user.click(row)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    await user.click(trigger)
    fireEvent.scroll(document)
    expect(screen.getByRole('menu')).toBeInTheDocument()
    fireEvent.touchMove(row)
    fireEvent.scroll(document)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    await user.click(trigger)
    await user.click(trigger)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('ação do header fica ativa nas etapas do fluxo, aberto pelo header ou pela lista', async () => {
    const user = userEvent.setup()
    const { unmount } = renderApp()
    const action = () => screen.getByRole('button', { name: ORGANISMS_COPY.mobileHeader.newBooking })
    expect(action()).not.toHaveAttribute('aria-current')
    await user.click(action())
    await screen.findByLabelText(C.identify.name)
    expect(action()).toHaveClass('bg-action-secondary-active', 'text-primary')
    await identify(user, 'Mariana Alves Rocha', '21987654321', '14091988')
    await screen.findByRole('heading', { name: /Etapa 2 de 2/ })
    expect(action()).toHaveAttribute('aria-current', 'page')
    unmount()
    renderApp()
    await user.click(screen.getByRole('button', { name: C.home.newPatient }))
    await screen.findByLabelText(C.identify.name)
    expect(action()).toHaveAttribute('aria-current', 'page')
  })

  it('01 · novo agendamento: validação, identificação, setor, data e confirmação', async () => {
    const user = userEvent.setup()
    const { container } = renderApp()
    await user.click(screen.getByRole('button', { name: 'Novo agendamento' }))
    await user.click(await screen.findByRole('button', { name: C.identify.next }))
    expect(screen.getByText('Digite o nome completo.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: C.identify.clear }))
    await identify(user, 'Mariana Alves Rocha', '21987654321', '14091988')
    expect(await screen.findByRole('heading', { name: /Etapa 2 de 2/ })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: C.schedule.confirm }))
    expect(screen.getByText('Selecione um setor para continuar.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: new RegExp(C.schedule.sector) }))
    await user.click(await screen.findByRole('menuitemradio', { name: /Apoio Psicológico/ }))
    await user.type(screen.getByLabelText(C.schedule.theme), 'Ansiedade e insônia')
    await user.click(await screen.findByRole('radio', { name: '04/03/2027' }))
    expect(await axeViolations(container)).toEqual([])
    await user.click(screen.getByRole('button', { name: C.schedule.confirm }))
    expect(await screen.findByRole('heading', { name: C.done.booked })).toBeInTheDocument()
    expect(screen.getByText('04/03/2027')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: C.done.home }))
    expect(await screen.findByText('Ana Paula Ferreira')).toBeInTheDocument()
  })

  it('02 · consulta com agendamento hoje: check-in confirmado', async () => {
    const user = userEvent.setup()
    renderApp({ hash: '#/fluxo/lista' })
    await identify(user, 'Carlos Eduardo Pires', '21980004402', '04111969')
    expect(await screen.findByRole('heading', { name: C.active.todayTitle('Carlos') })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: C.active.checkIn }))
    expect(await screen.findByRole('heading', { name: C.done.checkedIn })).toBeInTheDocument()
  })

  it('03 · edição: agendamento ativo → confirmar edição → nova data → atualizado', async () => {
    const user = userEvent.setup()
    renderApp({ hash: '#/fluxo/lista' })
    await identify(user, 'Beatriz Teixeira Gomes', '21980003904', '12121986')
    expect(await screen.findByRole('heading', { name: C.active.futureTitle('Beatriz') })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: C.active.reschedule }))
    expect(await screen.findByRole('heading', { name: C.editConfirm.title })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: C.editConfirm.next }))
    expect(await screen.findByRole('heading', { name: C.edit.title })).toBeInTheDocument()
    expect(screen.getByLabelText(C.schedule.theme)).toHaveValue('Autoconfiança')
    await user.click(await screen.findByRole('radio', { name: '11/03/2027' }))
    await user.click(screen.getByRole('button', { name: C.schedule.confirm }))
    expect(await screen.findByRole('heading', { name: C.done.updated })).toBeInTheDocument()
    expect(screen.getByText(/Beatriz Teixeira Gomes · Apoio Psicológico · 11\/03\/2027 · Tema: Autoconfiança\./)).toBeInTheDocument()
  })

  it('04 · cancelamento libera a vaga', async () => {
    const user = userEvent.setup()
    renderApp({ hash: '#/fluxo/lista' })
    await identify(user, 'Beatriz Souza Martins', '21980005520', '02021990')
    await user.click(await screen.findByRole('button', { name: C.active.cancel }))
    expect(await screen.findByText(C.cancelConfirm.description('Beatriz'))).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: C.cancelConfirm.confirm }))
    expect(await screen.findByRole('heading', { name: C.done.cancelled })).toBeInTheDocument()
  })

  it('05 · erro de consulta oferece nova tentativa', async () => {
    const user = userEvent.setup()
    let calls = 0
    const { container, services } = renderApp({ hash: '#/fluxo/header' })
    services.patients.lookup = async () => {
      calls += 1
      throw new ServiceError('network', 'offline')
    }
    await identify(user, 'Gabriel Ribeiro Alves', '21999999999', '30051994')
    expect(await screen.findByRole('heading', { name: C.errors.consultTitle })).toBeInTheDocument()
    expect(await axeViolations(container)).toEqual([])
    await user.click(screen.getByRole('button', { name: C.errors.retry }))
    await waitFor(() => expect(calls).toBe(2))
  })
})

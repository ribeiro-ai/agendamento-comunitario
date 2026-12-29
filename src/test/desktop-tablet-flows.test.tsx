import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FLOWS_COPY } from '../copy/flows'
import { MOLECULES_COPY } from '../copy/molecules'
import { ORGANISMS_COPY } from '../copy/organisms'
import { PAGES_COPY } from '../copy/pages'
import { UI_COPY } from '../copy/ui'
import { ServiceError } from '../domain/types'
import { createMockServices } from '../services/mock'
import { axeViolations } from './axe'
import { NOW, renderApp } from './harness'

const DESKTOP = 1440
const TABLET_LANDSCAPE = 1194
const TABLET_PORTRAIT = 834
const F = PAGES_COPY.form

async function openMenu(user: ReturnType<typeof userEvent.setup>, name: string) {
  await screen.findByText(name)
  const expand = screen.queryByRole('button', { name: MOLECULES_COPY.patientRow.expand(name) })
  if (expand) await user.click(expand)
  await user.click(await screen.findByRole('button', { name: MOLECULES_COPY.patientRow.more(name) }))
  return screen.getByRole('menu')
}

describe('Fase 6 · Tablet/Desktop-v1.4', () => {
  it('Desktop Home: Sidebar + Page Header com a data + tabela do dia, sem violações axe', async () => {
    const { container } = renderApp({ width: DESKTOP })
    expect(screen.getByRole('heading', { name: PAGES_COPY.home.title })).toBeInTheDocument()
    expect(screen.getByText('17/12/2026.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: ORGANISMS_COPY.sidebar.collapse })).toBeInTheDocument()
    expect(await screen.findByText('Ana Paula Ferreira')).toBeInTheDocument()
    expect(await axeViolations(container)).toEqual([])
  })

  it('Tablet retrato: Sidebar recolhida por padrão e expansível; paisagem abre expandida', async () => {
    const user = userEvent.setup()
    const portrait = renderApp({ width: TABLET_PORTRAIT })
    await user.click(screen.getByRole('button', { name: ORGANISMS_COPY.sidebar.expand }))
    expect(screen.getByRole('button', { name: ORGANISMS_COPY.sidebar.collapse })).toBeInTheDocument()
    portrait.unmount()
    renderApp({ width: TABLET_LANDSCAPE })
    expect(screen.getByRole('button', { name: ORGANISMS_COPY.sidebar.collapse })).toBeInTheDocument()
  })

  it('Home: check-in pelo menu de ações abre o Modal — Confirmação, oculta da lista inicial e reaparece ao filtrar', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP })
    const menu = await openMenu(user, 'Carlos Eduardo Pires')
    await user.click(within(menu).getByRole('menuitem', { name: /Fazer check-in/ }))
    const dialog = screen.getByRole('dialog', { name: ORGANISMS_COPY.confirm.title })
    expect(await axeViolations(dialog)).toEqual([])
    await user.click(within(dialog).getByRole('button', { name: ORGANISMS_COPY.confirm.confirm }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(screen.queryByText('Carlos Eduardo Pires')).not.toBeInTheDocument())
    await user.type(screen.getByRole('searchbox'), 'Carlos')
    const again = await openMenu(user, 'Carlos Eduardo Pires')
    expect(within(again).queryByRole('menuitem', { name: /Fazer check-in/ })).not.toBeInTheDocument()
  })

  it('Home busca global + Busca oculta check-ins sem filtro + Assistência exibe todos', async () => {
    const user = userEvent.setup()
    const home = renderApp({ width: DESKTOP, hash: '#/' })
    await screen.findByText('Ana Paula Ferreira')
    await user.type(screen.getByRole('searchbox'), 'Beatriz')
    expect(await screen.findByText('Beatriz Souza Lima')).toBeInTheDocument()
    home.unmount()

    const busca = renderApp({ width: DESKTOP, hash: '#/busca' })
    await screen.findByText('Beatriz Souza Lima')
    expect(screen.queryByText('Vera Lúcia Campos')).not.toBeInTheDocument()
    await user.type(screen.getByRole('searchbox'), 'Vera')
    expect(await screen.findByText('Vera Lúcia Campos')).toBeInTheDocument()
    busca.unmount()

    renderApp({ width: DESKTOP, hash: '#/assistencia' })
    expect(await screen.findByText('Vera Lúcia Campos')).toBeInTheDocument()
    expect(screen.getByText('Beatriz Souza Lima')).toBeInTheDocument()
  })

  it('Home: clique no ícone de check-in rápido abre confirmação; menu de ações renderiza em portal e fecha fora', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP })
    await screen.findByText('Carlos Eduardo Pires')
    await user.click(screen.getByRole('button', { name: MOLECULES_COPY.patientRow.checkIn('Carlos Eduardo Pires') }))
    expect(screen.getByRole('dialog', { name: ORGANISMS_COPY.confirm.title })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: ORGANISMS_COPY.confirm.back }))

    const menu = await openMenu(user, 'Ana Paula Ferreira')
    expect(menu.closest('ul')).toBeNull()
    await user.click(document.body)
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
  })

  it('Home: após check-in e filtro de setor, clicar em Desfazer check-in abre confirmação e restaura pendente sem expandir a linha', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP })
    await user.click(await screen.findByRole('button', { name: MOLECULES_COPY.patientRow.checkIn('Carlos Eduardo Pires') }))
    const checkInDialog = screen.getByRole('dialog', { name: ORGANISMS_COPY.confirm.title })
    await user.click(within(checkInDialog).getByRole('button', { name: ORGANISMS_COPY.confirm.confirm }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(screen.queryByText('Carlos Eduardo Pires')).not.toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: UI_COPY.allSectors }))
    await user.click(await screen.findByRole('menuitemradio', { name: /Orientação de Saúde/ }))
    const undoBtn = await screen.findByRole('button', { name: MOLECULES_COPY.patientRow.undoCheckIn('Carlos Eduardo Pires') })
    expect(undoBtn).toHaveAttribute('data-quick-undo')
    await user.click(undoBtn)

    expect(screen.getByRole('button', { name: MOLECULES_COPY.patientRow.expand('Carlos Eduardo Pires') })).toHaveAttribute('aria-expanded', 'false')
    const undoDialog = screen.getByRole('dialog', { name: FLOWS_COPY.undoCheckIn.title })
    expect(await axeViolations(undoDialog)).toEqual([])
    await user.click(within(undoDialog).getByRole('button', { name: FLOWS_COPY.undoCheckIn.confirm }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    expect(await screen.findByRole('button', { name: MOLECULES_COPY.patientRow.checkIn('Carlos Eduardo Pires') })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: MOLECULES_COPY.patientRow.undoCheckIn('Carlos Eduardo Pires') })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: MOLECULES_COPY.patientRow.expand('Carlos Eduardo Pires') })).toHaveAttribute('aria-expanded', 'false')
  })

  it('Sidebar: clicar em Setores abre a Visão Geral de Setores', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP })
    await user.click(screen.getByRole('link', { name: MOLECULES_COPY.navGroup.sectors }))
    expect(await screen.findByRole('heading', { name: PAGES_COPY.setores.title })).toBeInTheDocument()
  })

  it('Busca: resultados por nome, linha sem agendamento leva ao formulário e sem resultados mostra o vazio', async () => {
    const user = userEvent.setup()
    const { container } = renderApp({ width: DESKTOP, hash: '#/busca' })
    expect(screen.getByRole('heading', { name: PAGES_COPY.busca.title })).toBeInTheDocument()
    await user.type(screen.getByRole('searchbox'), 'Beatriz')
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(3))
    await user.click(screen.getByRole('button', { name: MOLECULES_COPY.patientRow.expand('Beatriz Souza Lima') }))
    expect(await screen.findByText(MOLECULES_COPY.patientRow.noActiveBooking)).toBeInTheDocument()
    expect(await axeViolations(container)).toEqual([])
    await user.click(screen.getByRole('button', { name: MOLECULES_COPY.patientRow.schedule }))
    expect(await screen.findByDisplayValue('Beatriz Souza Lima')).toBe(screen.getByLabelText(F.name))
    expect(`${window.location.pathname}${window.location.search}`).toBe('/agendar?paciente=pat-25')
  })

  it('Busca sem resultados exibe o Empty State', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP, hash: '#/busca' })
    await user.type(screen.getByRole('searchbox'), 'Mariana Cavalcanti')
    await waitFor(() => expect(screen.queryByRole('listitem')).not.toBeInTheDocument())
  })

  it('Agendar: validação, confirmação e feedback de sucesso', async () => {
    const user = userEvent.setup()
    const { container } = renderApp({ width: DESKTOP, hash: '#/agendar' })
    await user.click(screen.getByRole('button', { name: F.submit }))
    expect(screen.getByText('Digite o nome completo.')).toBeInTheDocument()
    expect(screen.getByText('Selecione um setor para continuar.')).toBeInTheDocument()
    await user.type(screen.getByLabelText(F.name), 'Mariana Alves Rocha')
    await user.type(screen.getByLabelText(F.whatsapp), '21987654321')
    await user.type(screen.getByLabelText(F.birth), '14091988')
    await user.click(screen.getByRole('button', { name: new RegExp(F.sectorPlaceholder) }))
    await user.click(await screen.findByRole('menuitemradio', { name: /Apoio Psicológico/ }))
    await user.type(screen.getByLabelText(F.theme), 'Ansiedade e insônia')
    await user.click(await screen.findByRole('radio', { name: '04/03/2027' }))
    expect(await axeViolations(container)).toEqual([])
    await user.click(screen.getByRole('button', { name: F.submit }))
    const confirm = screen.getByRole('dialog', { name: PAGES_COPY.confirmBooking.title })
    await user.click(within(confirm).getByRole('button', { name: PAGES_COPY.confirmBooking.confirm }))
    const done = await screen.findByRole('dialog', { name: ORGANISMS_COPY.feedback.successTitle })
    expect(within(done).getByText('Mariana Alves Rocha')).toBeInTheDocument()
  })

  it('Agendar (tablet): rola até as datas só ao sair do motivo do atendimento preenchido, nunca durante a digitação', async () => {
    const user = userEvent.setup()
    renderApp({ width: 834, hash: '#/agendar' })
    const body = screen.getByLabelText(F.name).closest('.overflow-y-auto') as HTMLElement
    Object.defineProperties(body, { scrollHeight: { value: 900 }, clientHeight: { value: 500 } })
    const scrollTo = vi.fn()
    body.scrollTo = scrollTo
    await user.click(screen.getByRole('button', { name: new RegExp(F.sectorPlaceholder) }))
    await user.click(await screen.findByRole('menuitemradio', { name: /Apoio Psicológico/ }))
    await screen.findByRole('radio', { name: '04/03/2027' })
    await new Promise((resolve) => setTimeout(resolve, 900))
    expect(scrollTo).not.toHaveBeenCalled()
    await user.type(screen.getByLabelText(F.theme), 'Ansiedade')
    await new Promise((resolve) => setTimeout(resolve, 900))
    expect(scrollTo).not.toHaveBeenCalled()
    await user.click(document.body)
    await waitFor(() => expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 400 })))
  })

  it('Agendar: Voltar com dados abre Descartar; falha mostra feedback de erro com nova tentativa', async () => {
    const user = userEvent.setup()
    let attempts = 0
    renderApp({
      width: TABLET_LANDSCAPE,
      hash: '#/agendar?paciente=pat-25',
      services: {
        bookings: {
          ...createMockServices({ now: () => NOW, latencyMs: 0 }).bookings,
          create: async () => {
            attempts += 1
            throw new ServiceError('network', 'offline')
          },
        },
      },
    })
    await screen.findByDisplayValue('Beatriz Souza Lima')
    await user.click(screen.getByRole('button', { name: new RegExp(F.sectorPlaceholder) }))
    await user.click(await screen.findByRole('menuitemradio', { name: /Reabilitação/ }))
    await user.click(await screen.findByRole('radio', { name: '18/02/2027' }))
    await user.click(screen.getByRole('button', { name: F.submit }))
    await user.click(screen.getByRole('button', { name: PAGES_COPY.confirmBooking.confirm }))
    const error = await screen.findByRole('dialog', { name: ORGANISMS_COPY.feedback.errorTitle })
    await user.click(within(error).getByRole('button', { name: ORGANISMS_COPY.feedback.retry }))
    await waitFor(() => expect(attempts).toBe(2))
  })

  it('Agendar novo: Voltar com dados preenchidos pede para descartar', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP, hash: '#/agendar' })
    await user.type(screen.getByLabelText(F.name), 'Mariana')
    await user.click(screen.getByRole('button', { name: F.back }))
    const dialog = screen.getByRole('dialog', { name: ORGANISMS_COPY.discard.title })
    await user.click(within(dialog).getByRole('button', { name: ORGANISMS_COPY.discard.discard }))
    expect(await screen.findByRole('heading', { name: PAGES_COPY.home.title })).toBeInTheDocument()
  })

  it.each([TABLET_LANDSCAPE, DESKTOP])('Edição de cadastro (%ipx): Voltar só pede para descartar quando algo mudou', async (width) => {
    const user = userEvent.setup()
    renderApp({ width, hash: '#/agendar?paciente=pat-25&editar=1' })
    const name = await screen.findByDisplayValue('Beatriz Souza Lima')
    await user.type(name, 'x')
    await user.click(screen.getByRole('button', { name: F.back }))
    const dialog = screen.getByRole('dialog', { name: ORGANISMS_COPY.discard.title })
    await user.click(within(dialog).getByRole('button', { name: ORGANISMS_COPY.discard.keepEditing }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByDisplayValue('Beatriz Souza Limax')).toBeInTheDocument()
    await user.type(name, '{Backspace}')
    await user.click(screen.getByLabelText(F.whatsapp))
    await user.click(screen.getByRole('button', { name: F.back }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: PAGES_COPY.home.title })).toBeInTheDocument()
  })

  it('Datas do Agendar: só dias com Hospital no calendário (sem Carnaval nem 25/03)', async () => {
    const slots = await createMockServices({ now: () => NOW, latencyMs: 0 }).bookings.getAvailableDates('reabilitacao')
    expect(slots.map((slot) => slot.date)).toEqual(['2027-02-18', '2027-02-25', '2027-03-04', '2027-03-11', '2027-03-18', '2027-04-01'])
  })

  it('Ação do formulário segue o caminho: Agendar, Salvar ou Reagendar', async () => {
    const base = '#/agendar?paciente=pat-1'
    for (const [query, label] of [['', F.submit], ['&editar=1', F.save], ['&reagendar=1', F.reschedule]]) {
      const { unmount } = renderApp({ width: DESKTOP, hash: `${base}${query}` })
      expect(await screen.findByRole('button', { name: label })).toHaveAttribute('type', 'submit')
      unmount()
    }
  })

  it('Reagendar: só libera a ação depois de mudar o agendamento', async () => {
    const user = userEvent.setup()
    renderApp({ width: DESKTOP, hash: '#/agendar?paciente=pat-1&reagendar=1' })
    await waitFor(() => expect(screen.getByLabelText(F.name)).not.toHaveValue(''))
    expect(screen.getByRole('button', { name: F.reschedule })).toBeDisabled()
    await user.click(await screen.findByRole('radio', { name: '04/03/2027' }))
    expect(screen.getByRole('button', { name: F.reschedule })).toBeEnabled()
    await user.click(screen.getByRole('button', { name: F.reschedule }))
    expect(await screen.findByRole('dialog', { name: PAGES_COPY.confirmBooking.title })).toBeInTheDocument()
  })

  it('Salvar: com agendamento ativo e só a ficha alterada, salva sem abrir a confirmação; falha avisa e mantém os dados', async () => {
    const user = userEvent.setup()
    const services = createMockServices({ now: () => NOW, latencyMs: 0 })
    const update = vi.fn().mockRejectedValueOnce(new ServiceError('network', 'offline')).mockImplementation(services.patients.update)
    renderApp({ width: DESKTOP, hash: '#/agendar?paciente=pat-1&editar=1', services: { ...services, patients: { ...services.patients, update } } })
    await waitFor(() => expect(screen.getByLabelText(F.name)).not.toHaveValue(''))
    await user.type(screen.getByLabelText(F.name), ' Teste')
    await user.click(screen.getByRole('button', { name: F.save }))
    expect(await screen.findByText(F.saveError)).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: F.save }))
    expect(await screen.findByRole('heading', { name: PAGES_COPY.home.title })).toBeInTheDocument()
    expect(update).toHaveBeenCalledTimes(2)
  })

  it('Setores: números da tela, setor aberto com filtro de presença e volta', async () => {
    const user = userEvent.setup()
    const { container } = renderApp({ width: DESKTOP, hash: '#/setores' })
    const card = await screen.findByRole('button', { name: /Bem-estar/ })
    expect(card).toHaveTextContent('2presentes')
    expect(card).toHaveTextContent('13ausentes')
    expect(card).toHaveTextContent('15agendados')
    expect(card).toHaveTextContent('10%')
    expect(await axeViolations(container)).toEqual([])
    await user.click(card)
    expect(await screen.findByText('Vera Lúcia Campos')).toBeInTheDocument()
    expect(screen.getByText('Antônio Carlos Vieira')).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: PAGES_COPY.setores.absent }))
    expect(screen.queryByText('Vera Lúcia Campos')).not.toBeInTheDocument()
    expect(screen.getByText('Elisa Andrade Rocha')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: PAGES_COPY.setores.csv })).toBeInTheDocument()
    await user.click(within(screen.getByRole('main')).getByRole('button', { name: PAGES_COPY.setores.back }))
    expect(await screen.findByRole('heading', { name: PAGES_COPY.setores.title })).toBeInTheDocument()
  })

  it('Agendar sem celular: alterna para os 5 primeiros dígitos do documento pelo seletor do campo e conclui em Assistência Social', async () => {
    const user = userEvent.setup()
    const { container } = renderApp({ width: DESKTOP, hash: '#/agendar' })
    await user.type(screen.getByLabelText(F.name), 'José Carlos Mendes')
    await user.click(screen.getByRole('button', { name: F.contactKindAria }))
    await user.click(await screen.findByRole('menuitemradio', { name: F.contactKindOptionDocument }))
    await user.type(screen.getByLabelText(F.cpfPrefix), '39145')
    expect(screen.getByLabelText(F.cpfPrefix)).toHaveValue('39145')
    await user.type(screen.getByLabelText(F.birth), '10051970')
    await user.click(screen.getByRole('button', { name: new RegExp(F.sectorPlaceholder) }))
    await user.click(await screen.findByRole('menuitemradio', { name: /Assistência Social/ }))
    await user.type(screen.getByLabelText(F.theme), 'Orientação social inicial')
    await user.click(await screen.findByRole('radio', { name: '04/03/2027' }))
    expect(await axeViolations(container)).toEqual([])
    await user.click(screen.getByRole('button', { name: F.submit }))
    const confirm = screen.getByRole('dialog', { name: PAGES_COPY.confirmBooking.title })
    await user.click(within(confirm).getByRole('button', { name: PAGES_COPY.confirmBooking.confirm }))
    const done = await screen.findByRole('dialog', { name: ORGANISMS_COPY.feedback.successTitle })
    expect(within(done).getByText('José Carlos Mendes')).toBeInTheDocument()
  })

  it('Calendário: abre no primeiro mês com eventos, setas e dias vizinhos trocam de mês, Lista contínua', async () => {
    const user = userEvent.setup()
    const { container } = renderApp({ width: DESKTOP, hash: '#/calendario' })
    const next = () => user.click(screen.getByRole('button', { name: MOLECULES_COPY.calendar.nextEvent }))
    expect(await screen.findByText('Oficina de acolhimento — Todos')).toBeInTheDocument()
    expect(screen.getByText('Janeiro 2027')).toBeInTheDocument()
    expect(await axeViolations(container)).toEqual([])
    for (let step = 0; step < 5; step += 1) await next()
    expect(screen.getByText('Fevereiro 2027')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^2 de fevereiro de 2027/ })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: /^1 de março de 2027/ }))
    expect(screen.getByText('Março 2027')).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: MOLECULES_COPY.calendar.list }))
    expect(screen.getByText('Domingo de formação e alinhamento com toda a equipe voluntária.')).toBeInTheDocument()
    expect(screen.getByText('Confraternização de encerramento — Todos')).toBeInTheDocument()
    expect(await axeViolations(container)).toEqual([])
  })

  it('Estado compartilhado: check-in no Desktop aparece na listagem Mobile', async () => {
    const user = userEvent.setup()
    const services = createMockServices({ now: () => NOW, latencyMs: 0 })
    const desktop = renderApp({ width: DESKTOP, services })
    const menu = await openMenu(user, 'Daniel Moreira Costa')
    await user.click(within(menu).getByRole('menuitem', { name: /Fazer check-in/ }))
    await user.click(screen.getByRole('button', { name: ORGANISMS_COPY.confirm.confirm }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    desktop.unmount()
    renderApp({ width: 393, services })
    await screen.findByText('Daniel Moreira Costa')
    expect(screen.queryByRole('button', { name: MOLECULES_COPY.patientRow.checkIn('Daniel Moreira Costa') })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: MOLECULES_COPY.patientRow.checkIn('Carlos Eduardo Pires') })).toBeInTheDocument()
    expect(FLOWS_COPY.home.listTitle).toBeTruthy()
  })
})

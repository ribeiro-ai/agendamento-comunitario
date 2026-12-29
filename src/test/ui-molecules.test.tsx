import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { IconButtonMore } from '../components/ui/IconButton'
import * as M from '../components/ui/molecules'
import { SelectTrigger } from '../components/ui/SelectTrigger'
import { useFieldValidation } from '../components/ui/useFieldValidation'
import { MOLECULES_COPY } from '../copy/molecules'
import { UI_COPY } from '../copy/ui'
import { VALIDATION_COPY } from '../copy/validation'
import { validateName } from '../domain/validation'
import { axeViolations } from './axe'

const copy = MOLECULES_COPY

describe('Moléculas', () => {
  it('Patient List Row: expande/recolhe com aria-expanded e mostra dados', async () => {
    function Harness() {
      const [expanded, setExpanded] = useState(false)
      return (
        <ul>
          <M.PatientListRow
            name="Ana Paula Ferreira"
            maskedPhone="**** 3150"
            birthDate="22/03/1978"
            sector="bem-estar"
            theme="Ansiedade e insônia"
            warning={copy.patientRow.bookingDateWarning('08/01/2027')}
            expanded={expanded}
            onExpandedChange={setExpanded}
            actions={<IconButtonMore label={copy.patientRow.more('Ana')} open={false} />}
          />
        </ul>
      )
    }
    render(<Harness />)
    const toggle = screen.getByRole('button', { name: copy.patientRow.expand('Ana Paula Ferreira') })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(copy.patientRow.themeLabel)).not.toBeInTheDocument()
    await userEvent.click(toggle)
    expect(screen.getByRole('button', { name: copy.patientRow.collapse('Ana Paula Ferreira') })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Ansiedade e insônia')).toBeInTheDocument()
    expect(screen.getByText(copy.patientRow.bookingDateWarning('08/01/2027'))).toBeInTheDocument()
  })

  it('Patient List Row sem agendamento oferece Agendar; versão mobile confirma presença', async () => {
    const onSchedule = vi.fn()
    const onCheckIn = vi.fn()
    render(
      <ul>
        <M.PatientListRow name="Beatriz" maskedPhone="**** 0000" birthDate="17/06/1982" sector={null} theme={null} expanded onExpandedChange={() => undefined} onSchedule={onSchedule} />
        <M.PatientListRowMobile name="Carla" maskedPhone="**** 1111" sector="saude-fisica" onCheckIn={onCheckIn} />
      </ul>,
    )
    expect(screen.getByText(copy.patientRow.noActiveBooking)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: copy.patientRow.schedule }))
    await userEvent.click(screen.getByRole('button', { name: copy.patientRow.checkIn('Carla') }))
    expect(onSchedule).toHaveBeenCalledOnce()
    expect(onCheckIn).toHaveBeenCalledOnce()
  })

  it('Row Action Menu: foco inicial, setas e Esc', async () => {
    const onAction = vi.fn()
    const onClose = vi.fn()
    render(<M.RowActionMenu onAction={onAction} onClose={onClose} />)
    const items = screen.getAllByRole('menuitem')
    expect(items).toHaveLength(4)
    expect(items[0]).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    expect(items[3]).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(onAction).toHaveBeenCalledWith('cancel-booking')
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('Select Menu: filtro troca o ativo para o cabeçalho; formulário marca o escolhido', async () => {
    const onSelect = vi.fn()
    const { rerender } = render(<M.SelectMenu variant="filter" value="bem-estar" onSelect={onSelect} onClose={() => undefined} />)
    expect(screen.getByRole('button', { name: 'Bem-estar' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.queryByRole('menuitemradio', { name: 'Bem-estar' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('menuitemradio', { name: UI_COPY.allSectors }))
    expect(onSelect).toHaveBeenCalledWith(null)
    rerender(<M.SelectMenu variant="form" value="saude-fisica" onSelect={onSelect} onClose={() => undefined} />)
    expect(screen.getAllByRole('menuitemradio')).toHaveLength(5)
    expect(screen.getByRole('menuitemradio', { name: 'Orientação de Saúde' })).toHaveAttribute('aria-checked', 'true')
  })

  it('Text Field: Reward Early / Punish Late', async () => {
    function Harness() {
      const [value, setValue] = useState('')
      const field = useFieldValidation(validateName)
      return (
        <M.TextField
          label="Nome completo"
          value={value}
          helper={copy.textField.requiredHelper}
          error={field.error}
          onValueChange={(next) => {
            setValue(next)
            field.reward(next)
          }}
          onBlur={() => field.punish(value)}
        />
      )
    }
    render(<Harness />)
    const input = screen.getByLabelText('Nome completo')
    await userEvent.type(input, 'Ana')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await userEvent.tab()
    expect(screen.getByRole('alert')).toHaveTextContent(VALIDATION_COPY.nameIncomplete)
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input.getAttribute('aria-describedby')).toBe(screen.getByRole('alert').id)
    await userEvent.type(input, ' Paula')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('Select Field abre o menu em portal encostado na caixa, exibe valueIcon e anuncia erro', async () => {
    function Harness() {
      const [open, setOpen] = useState(false)
      return (
        <form>
          <M.SelectField
            label={copy.selectField.label}
            placeholder={copy.selectField.placeholder}
            valueLabel="Saúde Física"
            valueIcon={<span data-testid="sector-icon" />}
            open={open}
            onOpenChange={setOpen}
            error={VALIDATION_COPY.sectorRequired}
          >
            <M.SelectMenu variant="form" value="saude-fisica" onSelect={() => setOpen(false)} onClose={() => setOpen(false)} />
          </M.SelectField>
        </form>
      )
    }
    render(<Harness />)
    const trigger = screen.getByRole('button', { name: `${copy.selectField.label} Saúde Física` })
    expect(screen.getByTestId('sector-icon')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(VALIDATION_COPY.sectorRequired)
    await userEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const menu = screen.getByRole('menu')
    expect(menu.closest('form')).toBeNull()
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Orientação de Saúde' }))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('Date Selector Group e Segmented Control usam rádios nativos', async () => {
    const onChange = vi.fn()
    const onView = vi.fn()
    render(
      <>
        <M.DateSelectorGroup
          name="data"
          value="2026-12-03"
          onChange={onChange}
          slots={[
            { date: '2026-12-03', available: true },
            { date: '2026-12-10', available: true },
            { date: '2026-12-17', available: false },
          ]}
        />
        <M.CalendarToolbar monthLabel="Fevereiro 2027" dateLabel="Hoje" dateTime="2027-02-18" onPrevious={() => undefined} onNext={() => undefined} view="month" onViewChange={onView} />
      </>,
    )
    expect(screen.getByRole('group', { name: copy.dateSelector.title })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '03/12/2026' })).toBeChecked()
    expect(screen.getByRole('radio', { name: '17/12/2026' })).toBeDisabled()
    await userEvent.click(screen.getByRole('radio', { name: '10/12/2026' }))
    expect(onChange).toHaveBeenCalledWith('2026-12-10')
    await userEvent.click(screen.getByRole('radio', { name: copy.calendar.list }))
    expect(onView).toHaveBeenCalledWith('list')
    expect(screen.getByText('Hoje').tagName).toBe('TIME')
  })

  it('Select Menu: mini barra de rolagem só quando há setores escondidos', () => {
    const { container } = render(<M.SelectMenu variant="form" value={null} onSelect={() => undefined} onClose={() => undefined} />)
    const menu = screen.getByRole('menu')
    expect(container.querySelector('[data-scroll-hint]')).not.toBeInTheDocument()
    Object.defineProperties(menu, { scrollHeight: { value: 264 }, clientHeight: { value: 132 } })
    fireEvent.scroll(menu)
    expect(container.querySelector('[data-scroll-hint] > div')).toHaveStyle({ height: '50%' })
  })

  it('Calendar Day Cell resume eventos excedentes', () => {
    const events = ['a', 'b', 'c', 'd'].map((id) => ({ id, type: 'mutirao' as const, title: `Mutirão ${id}` }))
    render(<M.CalendarDayCell day={18} label="18 de fevereiro" events={events} today selected />)
    const cell = screen.getByRole('button', { name: '18 de fevereiro' })
    expect(cell).toHaveAttribute('aria-current', 'date')
    expect(cell).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(copy.calendar.more(2))).toBeInTheDocument()
  })

  it('Nav Group: link aponta para visão geral e botão alterna submenu', () => {
    function Harness() {
      const [open, setOpen] = useState(false)
      return <M.NavGroup open={open} onOpenChange={setOpen} sectorsHref="#setores" activeSector="saude-fisica" hrefFor={(slug) => `#${slug}`} />
    }
    render(<Harness />)
    expect(screen.getByRole('link', { name: copy.navGroup.sectors })).toHaveAttribute('href', '#setores')
    fireEvent.click(screen.getByRole('button', { name: copy.navGroup.toggle }))
    expect(screen.getByRole('link', { name: 'Orientação de Saúde' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getAllByRole('link')).toHaveLength(6)
  })

  it('galeria de moléculas sem violações axe', async () => {
    const { container } = render(
      <main>
        <M.PageHeader title={copy.pageHeader.title} subtitle={copy.pageHeader.subtitle} highlight="25/12/2026." />
        <M.SearchToolbar search={{ value: '', onValueChange: () => undefined }} onNewPatient={() => undefined} />
        <M.TableHeader variant="sector-filter">
          <SelectTrigger label={UI_COPY.allSectors} open={false} />
        </M.TableHeader>
        <M.TableHeader variant="presence-date">
          <M.SegmentedControl legend="Presença" name="presenca" value="all" onChange={() => undefined} options={[{ value: 'all', label: 'Todos' }, { value: 'in', label: 'Presentes', count: 3 }]} />
        </M.TableHeader>
        <M.EmptyState variant="search" onAction={() => undefined} />
        <M.EmptyState variant="today" />
        <M.AppointmentSummaryCard name="Helena Martins Duarte" sector="assistencia-social" detail={{ kind: 'theme', value: 'Ansiedade' }} />
        <M.StatCard label={copy.statCard.scheduled} value={112} meta={{ present: 34, scheduled: 38 }} />
        <M.SectorCard sector="bem-estar" present={34} absent={4} scheduled={38} ring={{ percent: 85, scheduledRatio: 1, presentRatio: 0.85 }} />
        <ul>
          <M.CalendarEventRow event={{ id: '1', date: '2027-02-02', type: 'mutirao', title: 'Mutirão de abertura', description: 'Primeiro mutirão do ano.' }} today />
        </ul>
        <M.CalendarLegend />
        <M.StepProgress step={2} />
        <M.TextField label="Nome completo" value="" onValueChange={() => undefined} helper={copy.textField.requiredHelper} disabled />
      </main>,
    )
    expect(screen.getByText(copy.stepProgress.label(2, 2, 'Agendamento'))).toBeInTheDocument()
    expect(await axeViolations(container)).toEqual([])
  })
})

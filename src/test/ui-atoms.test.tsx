import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { ActionMenuItem } from '../components/ui/ActionMenuItem'
import { AttendanceBadge } from '../components/ui/AttendanceBadge'
import { BrandLogo } from '../components/ui/BrandLogo'
import { Button } from '../components/ui/Button'
import { CalendarEventChip } from '../components/ui/CalendarEventChip'
import { CountdownIndicator } from '../components/ui/CountdownIndicator'
import { DateTrigger } from '../components/ui/DateTrigger'
import { IconButtonMore, IconButtonNav } from '../components/ui/IconButton'
import { ALL_ICONS, IconBuscar, IconCalendarPlus, IconCancelarAgendamento, IconFazerCheckIn, IconUsuario, SECTOR_ICON } from '../components/ui/icons'
import { NavItem } from '../components/ui/NavItem'
import { NavSubitem } from '../components/ui/NavSubitem'
import { OccupancyRing } from '../components/ui/OccupancyRing'
import { SearchInput } from '../components/ui/SearchInput'
import { SectorLabel } from '../components/ui/SectorLabel'
import { SegmentedOption } from '../components/ui/SegmentedOption'
import { SelectOption } from '../components/ui/SelectOption'
import { SelectTrigger } from '../components/ui/SelectTrigger'
import { StatusIcon } from '../components/ui/StatusIcon'
import { SECTORS } from '../config/house'
import { UI_COPY } from '../copy/ui'
import { axeViolations } from './axe'

describe('Ícones (Figma 4011:29120)', () => {
  it('exporta os 33 ícones e 1 por setor', () => {
    expect(ALL_ICONS).toHaveLength(33)
    expect(new Set(ALL_ICONS.map((icon) => icon.displayName)).size).toBe(33)
    expect(Object.keys(SECTOR_ICON).sort()).toEqual(SECTORS.map((sector) => sector.slug).sort())
  })

  it.each(ALL_ICONS.map((Icon) => [Icon.displayName, Icon] as const))('%s: decorativo, currentColor, sem cor literal', (_name, Icon) => {
    const { container } = render(<Icon className="size-6" />)
    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveClass('size-6')
    expect(svg?.innerHTML).toContain('currentColor')
    expect(svg?.innerHTML).not.toMatch(/#[0-9a-f]{3,8}\b/i)
  })

  it('máscara do Usuário usa id único por instância', () => {
    const { container } = render(
      <>
        <IconUsuario />
        <IconUsuario />
      </>,
    )
    const ids = [...container.querySelectorAll('mask')].map((mask) => mask.id)
    expect(new Set(ids).size).toBe(2)
  })
})

describe('Átomos', () => {
  it('Button: variantes, ícone à esquerda/direita, disabled e clique', async () => {
    const onClick = vi.fn()
    render(
      <>
        <Button onClick={onClick}>Agendar</Button>
        <Button variant="secondary" icon={IconCalendarPlus}>
          Esquerda
        </Button>
        <Button variant="destructive" icon={IconCalendarPlus} iconPosition="right" disabled>
          Direita
        </Button>
      </>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Agendar' }))
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Agendar' })).toHaveClass('bg-action-primary', 'px-6')
    expect(screen.getByRole('button', { name: 'Esquerda' })).toHaveClass('border-default', 'pl-3', 'pr-5')
    expect(screen.getByRole('button', { name: 'Esquerda' }).firstElementChild?.tagName).toBe('svg')
    const right = screen.getByRole('button', { name: 'Direita' })
    expect(right).toBeDisabled()
    expect(right.lastElementChild?.tagName).toBe('svg')
  })

  it('Icon Buttons: nome acessível e estados open/disabled', () => {
    render(
      <>
        <IconButtonMore label={UI_COPY.iconButton.more} open />
        <IconButtonNav label={UI_COPY.iconButton.previousMonth} direction="previous" disabled />
      </>,
    )
    expect(screen.getByRole('button', { name: UI_COPY.iconButton.more })).toHaveAttribute('aria-haspopup', 'menu')
    expect(screen.getByRole('button', { name: UI_COPY.iconButton.more })).toHaveClass('border-2', 'border-brand')
    expect(screen.getByRole('button', { name: UI_COPY.iconButton.previousMonth })).toBeDisabled()
  })

  it('Attendance Badge: setor, check-in e sem agendamento; borda só com check-in disponível', () => {
    const { container } = render(
      <>
        <AttendanceBadge sector="saude-fisica" checkInAvailable />
        <AttendanceBadge sector="bem-estar" checkedIn size="lg" />
        <AttendanceBadge sector={null} />
        <AttendanceBadge sector="reabilitacao" />
        <AttendanceBadge sector="assistencia-social" checkedIn checkInAvailable />
      </>,
    )
    expect(screen.getByText(UI_COPY.attendance.scheduled('Orientação de Saúde'))).toBeInTheDocument()
    expect(screen.getByText(UI_COPY.attendance.checkedIn('Bem-estar'))).toBeInTheDocument()
    expect(screen.getByText(UI_COPY.attendance.noBooking)).toBeInTheDocument()
    const [available, checked, , future, done] = container.querySelectorAll(':scope > span')
    expect(available).toHaveClass('border', 'border-service-saude-fisica')
    expect(checked).toHaveClass('size-11', 'bg-service-bem-estar')
    for (const badge of [checked, future, done]) expect(badge).not.toHaveClass('border')
  })

  it('Select Trigger e Date Trigger refletem aberto/fechado', () => {
    render(
      <>
        <SelectTrigger label={UI_COPY.allSectors} open={false} />
        <DateTrigger date="25/12/2026" open />
      </>,
    )
    expect(screen.getByRole('button', { name: UI_COPY.allSectors })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('button', { name: '25/12/2026' })).toHaveAttribute('aria-haspopup', 'dialog')
    expect(screen.getByRole('button', { name: '25/12/2026' })).toHaveClass('shadow-ring-focus')
  })

  it('Select Option e Action Menu Item dentro de menu', () => {
    render(
      <div role="menu">
        <SelectOption label="Bem-estar" selected icon={SECTOR_ICON['bem-estar']} />
        <SelectOption label="Saúde Física" selected={false} />
        <ActionMenuItem label="Fazer check-in" icon={IconFazerCheckIn} />
        <ActionMenuItem label="Cancelar agendamento" icon={IconCancelarAgendamento} tone="destructive" />
      </div>,
    )
    expect(screen.getByRole('menuitemradio', { name: 'Bem-estar' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('menuitemradio', { name: 'Saúde Física' })).toHaveAttribute('aria-checked', 'false')
    expect(screen.getByRole('menuitem', { name: 'Cancelar agendamento' })).toHaveClass('text-destructive')
  })

  it('Search Input: digita, mostra limpar e limpa', async () => {
    function Harness() {
      const [value, setValue] = useState('')
      return <SearchInput value={value} onValueChange={setValue} onClear={() => setValue('')} />
    }
    render(<Harness />)
    const input = screen.getByRole('searchbox', { name: UI_COPY.search.label })
    expect(input).toHaveAttribute('placeholder', UI_COPY.search.placeholder)
    expect(screen.queryByRole('button', { name: UI_COPY.search.clear })).not.toBeInTheDocument()
    await userEvent.type(input, 'Ana')
    await userEvent.click(screen.getByRole('button', { name: UI_COPY.search.clear }))
    expect(input).toHaveValue('')
  })

  it('Segmented Option: rádio nativo com contador', async () => {
    function Harness() {
      const [value, setValue] = useState('todos')
      return (
        <fieldset>
          <legend>Filtro</legend>
          {['todos', 'presentes'].map((option) => (
            <SegmentedOption key={option} name="filtro" label={option} count={3} checked={value === option} onChange={() => setValue(option)} />
          ))}
        </fieldset>
      )
    }
    render(<Harness />)
    await userEvent.click(screen.getByRole('radio', { name: /presentes/ }))
    expect(screen.getByRole('radio', { name: /presentes/ })).toBeChecked()
    expect(screen.getByRole('radio', { name: /todos/ })).not.toBeChecked()
  })

  it('Nav Item / Nav Subitem: aria-current e modo recolhido', () => {
    render(
      <nav>
        <NavItem href="#buscar" label="Buscar" icon={IconBuscar} active />
        <NavItem href="#calendario" label="Calendário" icon={IconBuscar} collapsed />
        <NavSubitem href="#saude-fisica" label="Saúde Física" icon={SECTOR_ICON['saude-fisica']} />
      </nav>,
    )
    expect(screen.getByRole('link', { name: 'Buscar' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Calendário' })).toHaveClass('size-11')
    expect(screen.getByRole('link', { name: 'Saúde Física' })).not.toHaveAttribute('aria-current')
  })

  it('Exibição: Sector Label, Status Icon, Event Chip, Countdown, Occupancy Ring, Brand Logo', () => {
    render(
      <>
        <SectorLabel sector="psicologia" size="lg" />
        <StatusIcon tone="positive" />
        <CalendarEventChip type="sem-atividade" title="Recesso" />
        <CountdownIndicator seconds={3} progress={0.75} />
        <OccupancyRing sector="reabilitacao" scheduledRatio={0.95} presentRatio={0.85} percent={85} />
        <BrandLogo size="lg" />
      </>,
    )
    expect(screen.getByText('Apoio Psicológico')).toHaveClass('text-2xl', 'font-semibold')
    expect(screen.getByText('Recesso')).toHaveClass('text-warning')
    expect(screen.getByRole('timer')).toHaveTextContent(UI_COPY.countdown(3))
    expect(screen.getByText(UI_COPY.occupancy('Reabilitação', 85))).toBeInTheDocument()
    expect(screen.getByRole('img', { name: UI_COPY.brandLogoAlt })).toHaveClass('size-14')
  })

  it('galeria completa sem violações axe', async () => {
    const { container } = render(
      <main>
        <Button icon={IconCalendarPlus}>Agendar</Button>
        <IconButtonMore label={UI_COPY.iconButton.more} open={false} />
        <IconButtonNav label={UI_COPY.iconButton.nextMonth} direction="next" />
        <AttendanceBadge sector="assistencia-social" checkedIn />
        <SectorLabel sector="saude-fisica" />
        <SelectTrigger label={UI_COPY.allSectors} open={false} />
        <div role="menu">
          <SelectOption label="Saúde Física" selected />
          <ActionMenuItem label="Fazer check-in" icon={IconFazerCheckIn} />
        </div>
        <SearchInput value="Ana" onValueChange={() => undefined} onClear={() => undefined} />
        <fieldset>
          <legend>Visão</legend>
          <SegmentedOption name="visao" label="Mês" checked onChange={() => undefined} />
        </fieldset>
        <DateTrigger date="25/12/2026" open={false} />
        <nav>
          <NavItem href="#a" label="Agendar" icon={IconCalendarPlus} />
          <NavSubitem href="#b" label="Saúde Física" icon={SECTOR_ICON['saude-fisica']} active />
        </nav>
        <StatusIcon tone="destructive" />
        <CalendarEventChip type="mutirao" title="Mutirão de abertura" />
        <CountdownIndicator seconds={2} progress={0.5} />
        <OccupancyRing sector="bem-estar" scheduledRatio={0.5} presentRatio={0.3} percent={30} />
        <BrandLogo />
      </main>,
    )
    expect(within(container).getAllByRole('button').length).toBeGreaterThan(5)
    expect(await axeViolations(container)).toEqual([])
  })
})

import { useCallback, useMemo, useState } from 'react'
import { useAppState } from '../../app/appState'
import { useAsyncData } from '../../app/useAsyncData'
import { Button } from '../../components/ui/Button'
import { CalendarLegend, CalendarToolbar, PageHeader, type CalendarView } from '../../components/ui/molecules'
import { cn } from '../../components/ui/cn'
import { MOLECULES_COPY } from '../../copy/molecules'
import { PAGES_COPY } from '../../copy/pages'
import type { IsoDate } from '../../domain/types'
import { useServices } from '../../services'
import { CalendarList } from './CalendarList'
import { CalendarMonth } from './CalendarMonth'
import { monthKey, monthOf, type MonthRef } from './calendarGrid'

/**
 * Calendário — Visão Mês (4014:15558) e Lista (4014:15617): card radius lg + border/default com `Calendar Toolbar`,
 * dias da semana (surface/l2, borda inferior border/subtle, sans/xs/Semibold muted), grade 7 colunas de `Calendar Day Cell` e `Calendar Legend`;
 * Lista = `Calendar Event Row` contínua; rolar ou usar as setas muda o mês do cabeçalho. [DADO AUSENTE]: mês inicial — o mês atual, ou o primeiro mês com eventos a partir de hoje.
 */
export function CalendarPage() {
  const services = useServices()
  const { today } = useAppState()
  const copy = PAGES_COPY.calendario
  const year = Number(today.slice(0, 4))
  const load = useCallback((signal: AbortSignal) => services.calendar.listEvents(`${year}-01-01`, `${year + 1}-12-31`, signal), [services, year])
  const events = useAsyncData(load)
  const all = useMemo(() => events.data ?? [], [events.data])
  const [chosen, setChosen] = useState<MonthRef | null>(null)
  const [selected, setSelected] = useState<IsoDate>(today)
  const [listStart, setListStart] = useState<IsoDate>(today)
  const [view, setView] = useState<CalendarView>('month')
  const upcoming = all.find((event) => event.date >= today)
  const current = monthOf(today)
  const fallback = all.some((event) => event.date.startsWith(monthKey(current))) || !upcoming ? current : monthOf(upcoming.date)
  const month = chosen ?? fallback
  const key = monthKey(month)
  // O mês inicial depende dos eventos: a grade só aparece (e anima) com eles carregados, sem piscar o mês atual antes.
  const ready = events.status !== 'loading' || events.data !== null
  const monthName = copy.months[month.month]
  // Setas do `Calendar Toolbar` = "Evento anterior/próximo" (rótulos do Figma): a data ativa pula de evento em evento e o mês acompanha.
  const previous = [...all].reverse().find((event) => event.date < selected)
  const next = all.find((event) => event.date > selected)
  const jump = useCallback((date: IsoDate | undefined) => {
    if (!date) return
    setSelected(date)
    setChosen(monthOf(date))
  }, [])
  /** A Lista abre na data ativa ou, se ela não é do mês em exibição, no começo desse mês. */
  const changeView = (target: CalendarView) => {
    if (target === 'list') {
      const from = selected.startsWith(key) ? selected : `${key}-01`
      const start = (all.find((event) => event.date >= from) ?? all.at(-1))?.date
      setListStart(start ?? from)
      jump(start)
    }
    setView(target)
  }

  return (
    <>
      <PageHeader title={copy.title} subtitle={copy.subtitle(month.year)} />
      {/* Os dois preenchem a altura da tela. Mês: em tela baixa a página rola · Lista: rola por dentro. */}
      <section aria-label={`${monthName} ${month.year}`} className={cn('flex flex-col overflow-hidden rounded-lg border border-default bg-base', view === 'month' ? 'shrink-0 grow' : 'min-h-0 flex-1')}>
        <CalendarToolbar
          monthLabel={`${monthName} ${month.year}`}
          dateLabel={selected === today ? MOLECULES_COPY.calendar.today : `${selected.slice(8, 10)}/${selected.slice(5, 7)}`}
          dateTime={selected}
          onPrevious={() => jump(previous?.date)}
          onNext={() => jump(next?.date)}
          previousDisabled={!previous}
          nextDisabled={!next}
          view={view}
          onViewChange={changeView}
        />
        {events.status === 'error' ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-destructive">
            <span>{PAGES_COPY.loadError.message}</span>
            <Button variant="secondary" onClick={events.reload}>
              {PAGES_COPY.loadError.retry}
            </Button>
          </div>
        ) : view === 'month' ? (
          <>
            <CalendarMonth month={month} events={all} today={today} selected={selected} ready={ready} onSelect={jump} />
            <CalendarLegend />
          </>
        ) : all.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-secondary">{copy.emptyList}</p>
        ) : (
          <CalendarList events={all} today={today} selected={selected} start={listStart} onReach={jump} />
        )}
      </section>
    </>
  )
}

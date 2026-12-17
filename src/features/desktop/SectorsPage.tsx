import { useCallback, useMemo, useState } from 'react'
import { useAppState } from '../../app/appState'
import type { Route } from '../../app/route'
import { useAsyncData } from '../../app/useAsyncData'
import { getSector, type SectorSlug } from '../../config/house'
import { Button } from '../../components/ui/Button'
import { IconDownload, IconVoltar } from '../../components/ui/icons'
import { PageHeader, SectorCard, SegmentedControl, TableHeader } from '../../components/ui/molecules'
import { SectorList, TableCard } from '../../components/ui/organisms'
import { MOLECULES_COPY } from '../../copy/molecules'
import { PAGES_COPY } from '../../copy/pages'
import type { IsoDate } from '../../domain/types'
import { formatDateBR, nextHospitalDays } from '../../domain/validation'
import { useServices } from '../../services'
import { PatientRow } from './PatientRow'
import { SectorDatePicker } from './SectorDatePicker'
import { downloadCsv, toCsv, toSectorItem } from './sectorData'
import { usePatientActions } from './usePatientActions'

type Presence = 'todos' | 'presentes' | 'ausentes'

/**
 * Setores — Visão geral (4014:15525): `Page Header` + `Sector List` (números do mock = tela).
 * Setor aberto (4014:15531): contêiner radius lg + border/default com `Sector Card`, `TableCard` (Presença e Data) e barra de ações
 * (pad 16/20, background/neutral/subtle, borda superior): "Setores" ↔ "Baixar CSV".
 * Data do Setor aberto: dia de atendimento + as mesmas datas do Agendar, dias de Hospital do calendário (`SectorDatePicker`); ocupação e lista recarregam para a data escolhida.
 * Sem `overflow-hidden` no contêiner (cantos arredondados nos filhos) para não cortar o `FOCUS_RING` do `Sector Card`.
 */
export function SectorsPage({ sector, navigate }: { sector: SectorSlug | null; navigate: (route: Route) => void }) {
  const services = useServices()
  const { serviceDay, revision } = useAppState()
  const copy = PAGES_COPY.setores
  const [date, setDate] = useState<IsoDate>(serviceDay)
  const loadEvents = useCallback((signal: AbortSignal) => services.calendar.listEvents(serviceDay, `${Number(serviceDay.slice(0, 4)) + 1}-12-31`, signal), [services, serviceDay])
  const events = useAsyncData(loadEvents)
  const dateOptions = useMemo(() => [serviceDay, ...nextHospitalDays(events.data ?? [], serviceDay)], [serviceDay, events.data])
  // [DADO AUSENTE]: o mock devolve a mesma ocupação para qualquer data; o contrato já recebe a data escolhida.
  const loadOccupancy = useCallback((signal: AbortSignal) => services.sectors.listOccupancy(sector ? date : serviceDay, signal), [services, serviceDay, sector, date])
  const occupancy = useAsyncData(loadOccupancy, revision)
  const items = useMemo(() => (occupancy.data ?? []).map(toSectorItem), [occupancy.data])
  const open = sector ? items.find((item) => item.sector === sector) : undefined

  if (!sector) {
    return (
      <>
        <PageHeader title={copy.title} subtitle={copy.subtitle} highlight={copy.highlight(formatDateBR(serviceDay))} />
        {occupancy.status === 'error' ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-default bg-subtle px-5 py-4 text-sm text-destructive">
            <span>{PAGES_COPY.loadError.message}</span>
            <Button variant="secondary" onClick={occupancy.reload}>
              {PAGES_COPY.loadError.retry}
            </Button>
          </div>
        ) : (
          <SectorList items={items} onSelect={(slug) => navigate({ name: 'setores', sector: slug })} />
        )}
      </>
    )
  }
  return (
    <section aria-labelledby="setor-aberto" className="flex min-h-0 flex-1 flex-col rounded-lg border border-default bg-base">
      <h2 id="setor-aberto" className="sr-only">
        {getSector(sector).label}
      </h2>
      {open && <SectorCard {...open} showChevron={false} className="rounded-none rounded-t-lg border-0 border-b" onClick={() => navigate({ name: 'setores', sector: null })} />}
      <SectorPatients sector={sector} date={date} dateOptions={dateOptions} onDateChange={setDate} navigate={navigate} />
    </section>
  )
}

interface SectorPatientsProps {
  sector: SectorSlug
  date: IsoDate
  dateOptions: readonly IsoDate[]
  onDateChange: (date: IsoDate) => void
  navigate: (route: Route) => void
}

function SectorPatients({ sector, date, dateOptions, onDateChange, navigate }: SectorPatientsProps) {
  const services = useServices()
  const { serviceDay, revision } = useAppState()
  const copy = PAGES_COPY.setores
  const [presence, setPresence] = useState<Presence>('todos')
  const [expanded, setExpanded] = useState<string | null>(null)
  const { onAction, dialogs } = usePatientActions(navigate)
  const load = useCallback((signal: AbortSignal) => services.sectors.listSectorPatients(date, sector, signal), [services, date, sector])
  const list = useAsyncData(load, revision)
  const all = list.data ?? []
  const rows = all.filter((item) => presence === 'todos' || Boolean(item.activeBooking?.checkedInAt) === (presence === 'presentes'))

  return (
    <>
      {list.status === 'error' && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 border-b border-default bg-subtle px-5 py-4 text-sm text-destructive">
          <span>{PAGES_COPY.loadError.message}</span>
          <Button variant="secondary" onClick={list.reload}>
            {PAGES_COPY.loadError.retry}
          </Button>
        </div>
      )}
      <TableCard
        className="flex-1 rounded-none border-0"
        empty={list.status === 'ready' && rows.length === 0}
        // Filtro de presença sem resultado em data com agendados: só o título da busca, sem pedir para conferir o nome.
        emptyMessage={all.length === 0 ? copy.emptyDate : MOLECULES_COPY.emptySearch.title}
        header={
          <TableHeader variant="presence-date">
            <SegmentedControl<Presence>
              legend={copy.presenceLegend}
              name="presenca"
              value={presence}
              onChange={setPresence}
              options={[
                { value: 'todos', label: copy.all },
                { value: 'presentes', label: copy.present },
                { value: 'ausentes', label: copy.absent },
              ]}
            />
            <SectorDatePicker value={date} options={dateOptions} onChange={onDateChange} />
          </TableHeader>
        }
      >
        {rows.map((item, index) => (
          <PatientRow
            key={item.patient.id}
            index={index}
            item={item}
            serviceDay={serviceDay}
            subtitle="theme"
            stripe={index % 2 === 0 ? 'base' : 'subtle'}
            expanded={expanded === item.patient.id}
            onExpandedChange={(value) => setExpanded(value ? item.patient.id : null)}
            onAction={onAction}
          />
        ))}
      </TableCard>
      <div className="flex items-center justify-between rounded-b-lg border-t border-default bg-subtle px-5 py-4">
        <Button variant="secondary" icon={IconVoltar} onClick={() => navigate({ name: 'setores', sector: null })}>
          {copy.back}
        </Button>
        <Button icon={IconDownload} iconPosition="right" onClick={() => downloadCsv(`secretaria-${sector}-${date}.csv`, toCsv(rows))}>
          {copy.csv}
        </Button>
      </div>
      {dialogs}
    </>
  )
}

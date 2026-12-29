import { useCallback, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useAppState } from '../../app/appState'
import type { Route } from '../../app/route'
import { useTiming } from '../../app/timing'
import { useAsyncData } from '../../app/useAsyncData'
import { useDebounced } from '../../app/useDebounced'
import { getSector, type SectorSlug } from '../../config/house'
import { Button } from '../../components/ui/Button'
import { PageHeader, SearchToolbar, SelectMenu, TableHeader } from '../../components/ui/molecules'
import { TableCard } from '../../components/ui/organisms'
import { SelectTrigger } from '../../components/ui/SelectTrigger'
import { useFloatingMenu } from '../../components/ui/useFloatingMenu'
import { PAGES_COPY } from '../../copy/pages'
import { UI_COPY } from '../../copy/ui'
import { formatDateBR, normalizeText } from '../../domain/validation'
import { useServices } from '../../services'
import { PatientRow } from './PatientRow'
import { usePatientActions } from './usePatientActions'

export type PatientsVariant = 'home' | 'busca' | 'assistencia'

/**
 * Home (4014:15204), Busca (4014:15227) e Assistência (4014:15331): `Page Header` + `Search Toolbar` + `TableCard` (filtro por setor).
 * - Home: sem filtro = agendados do dia ainda sem check-in; ao filtrar por setor = do setor no dia (inclusive check-ins).
 * - Busca: sem filtro = cadastrados ainda sem check-in; ao filtrar = inclui check-ins do contexto.
 * - Assistência: sempre todos os cadastrados (com/sem agendamento e com/sem check-in).
 * - Ao digitar na busca (>= 2 chars) em qualquer página: busca global em todos os cadastrados (inclusive sem agendamento e check-ins), respeitando o filtro de setor se ativo.
 */
export function PatientsPage({ variant, navigate }: { variant: PatientsVariant; navigate: (route: Route) => void }) {
  const services = useServices()
  const timing = useTiming()
  const { serviceDay, revision } = useAppState()
  const [query, setQuery] = useState('')
  const [sector, setSector] = useState<SectorSlug | null>(null)
  const filterMenu = useFloatingMenu({ estimatedHeight: 372, anchor: 'overlap' })
  const [expanded, setExpanded] = useState<string | null>(null)
  const { onAction, dialogs } = usePatientActions(navigate)
  const term = useDebounced(query.trim(), variant === 'busca' ? timing.searchDebounceMs : 0)
  const searching = term.length >= timing.minSearchChars

  const load = useCallback(
    (signal: AbortSignal) => {
      if (searching) return services.patients.search(term, signal)
      if (variant === 'home') return services.dayList.listDay(serviceDay, null, signal)
      return services.patients.listAll(signal)
    },
    [services, serviceDay, variant, searching, term],
  )
  const list = useAsyncData(load, revision)
  const items = useMemo(() => {
    const needle = normalizeText(term)
    const isFiltered = searching || sector !== null
    const hideCheckedIn = (variant === 'home' || variant === 'busca') && !isFiltered
    return (list.data ?? []).filter(
      (item) =>
        (!hideCheckedIn || !item.activeBooking?.checkedInAt) &&
        (!sector || item.activeBooking?.sector === sector) &&
        (!searching || normalizeText(item.patient.fullName).includes(needle)),
    )
  }, [list.data, sector, term, searching, variant])

  const header =
    variant === 'home'
      ? { title: PAGES_COPY.home.title, subtitle: PAGES_COPY.home.subtitle, highlight: PAGES_COPY.home.highlight(formatDateBR(serviceDay)) }
      : PAGES_COPY[variant]
  const ready = list.status !== 'loading' || list.data !== null

  return (
    <>
      <PageHeader {...header} />
      <SearchToolbar
        search={{ value: query, onValueChange: setQuery, onClear: () => setQuery('') }}
        onNewPatient={() => navigate({ name: 'agendar', patientId: null })}
      />
      {list.status === 'error' && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-default bg-subtle px-5 py-4 text-sm text-destructive">
          <span>{PAGES_COPY.loadError.message}</span>
          <Button variant="secondary" onClick={list.reload}>
            {PAGES_COPY.loadError.retry}
          </Button>
        </div>
      )}
      <TableCard
        className="flex-1"
        empty={ready && list.status !== 'error' && items.length === 0}
        onNewPatient={() => navigate({ name: 'agendar', patientId: null })}
        header={
          <TableHeader variant="sector-filter">
            <div>
              <SelectTrigger
                ref={filterMenu.triggerRef}
                label={sector ? getSector(sector).label : UI_COPY.allSectors}
                sector={sector}
                open={filterMenu.open}
                onClick={filterMenu.toggle}
                className={filterMenu.open ? 'w-60 invisible' : 'w-60'}
              />
              {filterMenu.open &&
                createPortal(
                  <div ref={filterMenu.menuRef} className="fixed z-50" style={filterMenu.menuStyle}>
                    <SelectMenu
                      variant="filter"
                      fullWidth
                      value={sector}
                      onSelect={(value) => {
                        setSector(value)
                        filterMenu.close()
                      }}
                      onClose={filterMenu.close}
                    />
                  </div>,
                  document.body,
                )}
            </div>
          </TableHeader>
        }
      >
        {items.map((item, index) => (
          <PatientRow
            key={item.patient.id}
            index={index}
            item={item}
            serviceDay={serviceDay}
            stripe={index % 2 === 0 ? 'base' : 'subtle'}
            expanded={expanded === item.patient.id}
            onExpandedChange={(open) => setExpanded(open ? item.patient.id : null)}
            onAction={onAction}
          />
        ))}
      </TableCard>
      {dialogs}
    </>
  )
}

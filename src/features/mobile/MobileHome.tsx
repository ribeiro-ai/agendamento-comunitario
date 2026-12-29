import { useCallback, useMemo, useRef, useState } from 'react'
import { useAppState } from '../../app/appState'
import { useTiming } from '../../app/timing'
import { useAsyncData } from '../../app/useAsyncData'
import { getSector, type SectorSlug } from '../../config/house'
import { FLOWS_COPY } from '../../copy/flows'
import { formatDateBR, maskIdentifierSummary, normalizeText, searchByName } from '../../domain/validation'
import { useServices } from '../../services'
import { EmptyState, PatientListRowMobile, SelectMenu } from '../../components/ui/molecules'
import { IconCalendarPlus } from '../../components/ui/icons'
import { SearchInput } from '../../components/ui/SearchInput'
import { SelectTrigger } from '../../components/ui/SelectTrigger'
import { useDismissMenu } from '../../components/ui/useDismissMenu'
import { FOCUS_RING, cn } from '../../components/ui/cn'
import { UI_COPY } from '../../copy/ui'
import { QuickCheckIn, type QuickCheckInTarget } from './QuickCheckIn'
import { useDismissKeyboard } from './useDismissKeyboard'

export interface MobileHomeProps {
  onNewBooking: () => void
}

/**
 * Figma `00 — Listagem do Dia` (4035:42409): bloco de informação (pad 16/20, gap 16, background/neutral/muted) com título sans/xl/Semibold
 * + linha de busca (gap 8: `Search Input`, "Novo cadastro" (4035:43723) pad 12/16, ícone 18, action/primary radius lg, mesma caixa do `Select Trigger` só ícone; altura da linha = FILL) e lista `Patient List Row — Mobile`.
 * Estados: `00b` check-in rápido (toque no badge) · `00c` sem atendimentos.
 */
export function MobileHome({ onNewBooking }: MobileHomeProps) {
  const services = useServices()
  const timing = useTiming()
  const { serviceDay, revision } = useAppState()
  const [query, setQuery] = useState('')
  const [sector, setSector] = useState<SectorSlug | null>(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const filterRef = useRef<HTMLDivElement>(null)
  const closeFilter = useCallback(() => setFilterOpen(false), [])
  useDismissMenu(filterRef, filterOpen, closeFilter)
  const [checkIn, setCheckIn] = useState<QuickCheckInTarget | null>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  useDismissKeyboard(searchRef)
  const load = useCallback((signal: AbortSignal) => services.dayList.listDay(serviceDay, sector, signal), [services, serviceDay, sector])
  const list = useAsyncData(load, revision)
  const items = useMemo(() => {
    const all = list.data ?? []
    return normalizeText(query).length < timing.minSearchChars ? all : searchByName(all, query, (item) => item.patient.fullName)
  }, [list.data, query, timing.minSearchChars])
  const filtering = query.trim().length >= timing.minSearchChars || sector !== null
  const ready = list.status !== 'loading' || list.data !== null

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-4 bg-muted px-5 py-4">
        {/* `Cabeçalho — Listagem` (4035:43744): SPACE_BETWEEN, gap 12 — título à esquerda, data à direita. */}
        <h2 className="flex items-center justify-between gap-3 text-xl font-semibold text-secondary">
          <span>{FLOWS_COPY.home.listTitle}</span>{' '}
          <time dateTime={serviceDay}>{formatDateBR(serviceDay)}</time>
        </h2>
        <search className="flex items-stretch gap-2">
          <div ref={searchRef} className="min-w-0 flex-1">
            <SearchInput value={query} onValueChange={setQuery} onClear={() => setQuery('')} textSize="base" />
          </div>
          <button
            type="button"
            aria-label={FLOWS_COPY.home.newPatient}
            onClick={onNewBooking}
            className={cn('inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent px-4 py-3 bg-action-primary text-on-primary hover:bg-action-primary-hover', FOCUS_RING)}
          >
            <IconCalendarPlus className="size-4.5" />
          </button>
          <div ref={filterRef} className="relative flex shrink-0">
            <SelectTrigger
              compact
              sector={sector}
              label={sector ? getSector(sector).label : UI_COPY.allSectors}
              open={filterOpen}
              onClick={() => setFilterOpen((open) => !open)}
            />
            {filterOpen && (
              <div className="absolute top-full right-0 z-10 mt-2">
                <SelectMenu
                  variant="filter"
                  value={sector}
                  onSelect={(value) => {
                    setSector(value)
                    setFilterOpen(false)
                  }}
                  onClose={closeFilter}
                />
              </div>
            )}
          </div>
        </search>
      </div>
      {ready && items.length === 0 ? (
        <div className="p-6">
          {/* Busca vazia: mesma caixa do `TableCard` Estado=Vazio (4011:38279) — radius xl, borda border/subtle. */}
          <EmptyState variant={filtering ? 'search' : 'today'} onAction={onNewBooking} className={cn(filtering && 'rounded-xl border border-subtle')} />
        </div>
      ) : (
        <ul aria-busy={!ready} aria-label={FLOWS_COPY.home.listTitle} className="min-h-0 flex-1 overflow-y-auto">
          {items.map((item, index) => (
            <PatientListRowMobile
              key={item.patient.id}
              cascadeIndex={index}
              name={item.patient.fullName}
              maskedPhone={maskIdentifierSummary(item.patient.phoneLast4, item.patient.contactKind)}
              sector={item.activeBooking?.sector ?? null}
              checkedIn={Boolean(item.activeBooking?.checkedInAt)}
              stripe={index % 2 === 0 ? 'base' : 'subtle'}
              onCheckIn={item.activeBooking && item.activeBooking.date === serviceDay && !item.activeBooking.checkedInAt ? () => setCheckIn({ kind: 'check-in', item }) : undefined}
              onUndoCheckIn={item.activeBooking?.date === serviceDay && item.activeBooking.checkedInAt ? () => setCheckIn({ kind: 'undo', item }) : undefined}
            />
          ))}
        </ul>
      )}
      <QuickCheckIn target={checkIn} onClose={() => setCheckIn(null)} />
    </div>
  )
}

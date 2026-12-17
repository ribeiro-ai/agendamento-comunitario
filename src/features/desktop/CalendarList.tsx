import { useReducedMotion } from 'motion/react'
import { memo, useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { CalendarEventRow } from '../../components/ui/molecules'
import type { CalendarEvent, IsoDate } from '../../domain/types'

/** Sem novos eventos de rolagem por esse tempo = a rolagem automática terminou. */
const IDLE_MS = 150

export interface CalendarListProps {
  events: readonly CalendarEvent[]
  today: IsoDate
  /** Data ativa: a lista rola até ela quando muda pelas setas. */
  selected: IsoDate
  /** Data em que a lista abriu: a cascata de entrada começa nela. */
  start: IsoDate
  /** O usuário rolou: evento que está no topo (o mês do cabeçalho acompanha). */
  onReach: (date: IsoDate) => void
}

/** Linhas fora do ciclo da rolagem: a data ativa muda a cada evento sem redesenhar a lista inteira. */
const Rows = memo(function Rows({ events, today, start }: { events: readonly CalendarEvent[]; today: IsoDate; start: IsoDate }) {
  const first = events.findIndex((event) => event.date >= start)
  return events.map((event, index) => (
    <CalendarEventRow key={event.id} cascadeIndex={Math.max(0, index - first)} event={event} today={event.date === today} stripe={index % 2 === 0 ? 'base' : 'subtle'} />
  ))
})

/** Evento no topo da área visível; na última tela a referência desce até o fim, para o último mês também ser alcançado. */
function eventAtTop(list: HTMLElement, events: readonly CalendarEvent[]) {
  const left = list.scrollHeight - list.clientHeight - list.scrollTop
  const line = list.scrollTop + Math.max(0, list.clientHeight - left)
  const rows = [...list.children] as HTMLElement[]
  const index = rows.findIndex((row) => row.offsetTop + row.offsetHeight / 2 > line)
  return events[index === -1 ? rows.length - 1 : index]
}

function useListScroll(listRef: RefObject<HTMLUListElement | null>, { events, selected, onReach }: Omit<CalendarListProps, 'today' | 'start'>) {
  const reduce = useReducedMotion()
  /** Última data informada pela própria rolagem: não rola de volta até ela. */
  const reached = useRef<IsoDate | null>(null)
  const automatic = useRef(false)
  const opened = useRef(false)

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list || reached.current === selected) return
    const row = list.children[events.findIndex((event) => event.date >= selected)]
    if (!(row instanceof HTMLElement)) return
    automatic.current = true
    reached.current = selected
    list.scrollTo?.({ top: row.offsetTop, behavior: opened.current && !reduce ? 'smooth' : 'auto' })
    opened.current = true
  }, [listRef, events, selected, reduce])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    let timer = 0
    const onScroll = () => {
      if (automatic.current) {
        window.clearTimeout(timer)
        timer = window.setTimeout(() => (automatic.current = false), IDLE_MS)
        return
      }
      const event = eventAtTop(list, events)
      if (!event || event.date === reached.current) return
      reached.current = event.date
      onReach(event.date)
    }
    const takeOver = () => {
      automatic.current = false
    }
    const gestures = ['wheel', 'touchmove', 'pointerdown', 'keydown'] as const
    list.addEventListener('scroll', onScroll, { passive: true })
    // Na janela: a casca também rola a lista quando o gesto começa fora dela (`useMainScroll`).
    gestures.forEach((name) => window.addEventListener(name, takeOver, { capture: true, passive: true }))
    return () => {
      window.clearTimeout(timer)
      list.removeEventListener('scroll', onScroll)
      gestures.forEach((name) => window.removeEventListener(name, takeOver, true))
    }
  }, [listRef, events, onReach])
}

/** Lista contínua de todos os eventos: rolar passa de um mês para o outro. */
export function CalendarList({ events, today, selected, start, onReach }: CalendarListProps) {
  const listRef = useRef<HTMLUListElement>(null)
  useListScroll(listRef, { events, selected, onReach })
  return (
    <ul ref={listRef} className="relative min-h-0 flex-1 overflow-y-auto">
      <Rows events={events} today={today} start={start} />
    </ul>
  )
}

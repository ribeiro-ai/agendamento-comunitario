import type { SectorSlug } from '../../../config/house'
import { ORGANISMS_COPY } from '../../../copy/organisms'
import { Button } from '../Button'
import { IconCheck, IconVoltar } from '../icons'
import { SummaryRow } from '../molecules/SummaryRow'
import { DialogLayer } from './DialogLayer'
import { MODAL_CARD } from './dialogStyles'

export interface ModalConfirmProps {
  open: boolean
  name: string
  sector: SectorSlug
  /** Data do agendamento (dd/mm/aaaa). */
  date: string
  onCancel: () => void
  onConfirm: () => void
  /** Variante "Agendar — Confirmar agendamento" (4014:13261): textos da tela sobrescrevem os do componente. */
  copy?: Partial<ConfirmCopy>
  /** Bloqueia o botão principal durante o envio. */
  busy?: boolean
  /** Mensagem de falha (`role="alert"`) acima das ações; o consumidor limpa ao fechar/reabrir. */
  error?: string | null
}

type ConfirmCopy = { -readonly [K in keyof typeof ORGANISMS_COPY.confirm]: string }

/**
 * Figma `Modal — Confirmação` (4011:40112): 448px, pad 24, gap 24, radius xl, background/neutral/base + border/subtle.
 * Título sans/lg/Semibold + descrição sans/sm secondary (gap 8); resumo (radius lg, background/neutral/subtle + border/default) com 3 `Summary Row`;
 * ações (4011:40107: primaryAxisAlignItems MAX → à direita, botões HUG) gap 16: Secondary "Voltar" (ícone esq.) + Primary "Confirmar presença" (Check à dir.).
 */
export function ModalConfirm({ open, name, sector, date, onCancel, onConfirm, copy: override, busy = false, error = null }: ModalConfirmProps) {
  const copy: ConfirmCopy = { ...ORGANISMS_COPY.confirm, ...override }
  return (
    <DialogLayer open={open} onClose={onCancel} describedBy className={MODAL_CARD}>
      {({ titleId, descriptionId }) => (
        <>
          <div className="flex flex-col gap-2">
            <h2 id={titleId} className="text-lg font-semibold text-primary">
              {copy.title}
            </h2>
            <p id={descriptionId} className="text-sm text-secondary">
              {copy.description}
            </p>
          </div>
          <dl className="flex flex-col overflow-hidden rounded-lg border border-default bg-subtle">
            <SummaryRow label={copy.name} value={name} />
            <SummaryRow label={copy.sector} sector={sector} />
            <SummaryRow label={copy.booking} value={date} divider={false} />
          </dl>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex items-center justify-end gap-4">
            <Button variant="secondary" icon={IconVoltar} onClick={onCancel}>
              {copy.back}
            </Button>
            <Button icon={IconCheck} iconPosition="right" onClick={onConfirm} disabled={busy} data-autofocus>
              {copy.confirm}
            </Button>
          </div>
        </>
      )}
    </DialogLayer>
  )
}

import { ORGANISMS_COPY, type RichSegment } from '../../../copy/organisms'
import { Button } from '../Button'
import { cn } from '../cn'
import { CountdownIndicator } from '../CountdownIndicator'
import { StatusIcon } from '../StatusIcon'
import { DialogLayer } from './DialogLayer'

interface FeedbackBase {
  open: boolean
  onClose: () => void
  /** Dados do resumo (nome, setor e data em Semi Bold). */
  name: string
  sector: string
  date: string
}

export type ModalFeedbackProps =
  | (FeedbackBase & { tone: 'positive'; countdown: { seconds: number; progress: number } })
  | (FeedbackBase & { tone: 'destructive'; onRetry: () => void })

function Message({ id, segments, className }: { id: string; segments: RichSegment[]; className?: string }) {
  return (
    <p id={id} className={cn('text-base text-secondary', className)}>
      {segments.map(([text, strong], index) =>
        strong ? (
          <strong key={index} className="font-semibold text-primary">
            {text}
          </strong>
        ) : (
          text
        ),
      )}
    </p>
  )
}

/**
 * Figma `Modal — Feedback` (4011:41255): 586px, radius xl; conteúdo pad 40/24, gap 20.
 * positive: base + border/subtle, `Status Icon` + título sans/3xl/Bold + mensagem 16 (centralizados) + `Countdown Indicator`.
 * destructive: surface/status/destructive-subtle + border/status/destructive, título sans/lg/Semibold, ações à direita (4011:41251: MAX, botões HUG) gap 12 (Voltar ao cadastro · Tentar novamente).
 * Mensagem sem Text Style no Figma (16/Regular + trechos Semi Bold) → text-base.
 */
export function ModalFeedback(props: ModalFeedbackProps) {
  const { open, onClose, name, sector, date } = props
  const copy = ORGANISMS_COPY.feedback
  const positive = props.tone === 'positive'
  return (
    <DialogLayer
      open={open}
      onClose={onClose}
      describedBy
      className={cn('w-full max-w-146.5 rounded-xl border', positive ? 'border-subtle bg-base' : 'border-destructive bg-status-destructive-subtle')}
    >
      {({ titleId, descriptionId }) => (
        <div className="flex flex-col items-center gap-5 px-6 py-10">
          {positive && <StatusIcon tone="positive" />}
          <div className={cn('flex w-full flex-col gap-2', positive && 'text-center')}>
            <h2 id={titleId} className={positive ? 'text-3xl font-bold text-primary' : 'text-lg font-semibold text-primary'}>
              {positive ? copy.successTitle : copy.errorTitle}
            </h2>
            <Message id={descriptionId} segments={positive ? copy.success(name, sector, date) : copy.error(name, sector, date)} />
          </div>
          {props.tone === 'positive' ? (
            <CountdownIndicator seconds={props.countdown.seconds} progress={props.countdown.progress} />
          ) : (
            <div className="flex w-full items-center justify-end gap-3">
              <Button variant="secondary" onClick={onClose}>
                {copy.backToForm}
              </Button>
              <Button onClick={props.onRetry} data-autofocus>
                {copy.retry}
              </Button>
            </div>
          )}
        </div>
      )}
    </DialogLayer>
  )
}

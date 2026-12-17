import { motion } from 'motion/react'
import { MOLECULES_COPY } from '../../../copy/molecules'
import { SPRING_PROGRESS } from '../../../styles/motion'
import { cn } from '../cn'

export interface StepProgressProps {
  /** Figma Etapa=1|2. */
  step: 1 | 2
  /** Com `titleId`, o rótulo vira o título (`<h2>`) da etapa do fluxo. */
  titleId?: string
  className?: string
}

/**
 * Figma `Step Progress — Mobile` (4017:40789): 2 barras 4px (radius full, gap 8) + rótulo sans/sm secondary.
 * Barra ativa action/primary/default; inativa usa `border/subtle` como preenchimento (token de borda no Figma).
 */
export function StepProgress({ step, titleId, className }: StepProgressProps) {
  const { steps, label } = MOLECULES_COPY.stepProgress
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div aria-hidden="true" className="flex gap-2">
        {steps.map((name, index) => (
          <span key={name} className="h-1 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bd-subtle)' }}>
            <motion.span
              className="block h-full origin-left rounded-full bg-action-primary"
              initial={false}
              animate={{ scaleX: index < step ? 1 : 0 }}
              transition={SPRING_PROGRESS}
            />
          </span>
        ))}
      </div>
      {titleId ? (
        <h2 id={titleId} tabIndex={-1} data-flow-title className="text-sm font-normal text-secondary outline-none">
          {label(step, steps.length, steps[step - 1])}
        </h2>
      ) : (
        <p className="text-sm text-secondary">{label(step, steps.length, steps[step - 1])}</p>
      )}
    </div>
  )
}

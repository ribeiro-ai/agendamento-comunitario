import { motion } from 'motion/react'
import { useId, type InputHTMLAttributes } from 'react'
import { MESSAGE_TRANSITION } from '../../../styles/motion'
import { cn } from '../cn'

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'children'> {
  label: string
  value: string
  onValueChange: (value: string) => void
  /** Figma `Show Helper` + `Helper`. */
  helper?: string
  /** Mensagem de erro já resolvida (ver `useFieldValidation`). */
  error?: string | null
  /** Figma State=filled: dado já conhecido, sem destaque de campo a preencher. */
  filled?: boolean
}

/**
 * Figma `Text Field` (4011:40621): label sans/base/Semibold; caixa pad 12/16, radius xl, borda 1px; valor sans/base; helper sans/xs muted (gap 4).
 * default: base + border/default, placeholder muted · filled: background/neutral/subtle + border/subtle · focus: borda brand + ring/focus
 * · error: border/status/destructive + helper destructive · disabled: background/neutral/muted + text/neutral/disabled.
 * State=active (borda 2px brand) não se distingue de focus em `<input>` → coberto por focus.
 */
export function TextField({ label, value, onValueChange, helper, error, filled = false, disabled, className, id, ...props }: TextFieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const messageId = `${inputId}-message`
  const message = error ?? helper
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={inputId} className={cn('text-base font-semibold', disabled ? 'text-disabled' : 'text-primary')}>
        {label}
      </label>
      <input
        id={inputId}
        value={value}
        disabled={disabled}
        onChange={(event) => onValueChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={cn(
          'w-full rounded-xl border px-4 py-3 text-base text-primary outline-none transition-colors placeholder:text-muted',
          disabled
            ? 'cursor-not-allowed border-subtle bg-muted text-disabled placeholder:text-disabled'
            : error
              ? 'border-destructive bg-base focus:shadow-ring-focus'
              : filled
                ? 'border-subtle bg-subtle focus:border-brand focus:bg-base focus:shadow-ring-focus'
                : 'border-default bg-base focus:border-brand focus:shadow-ring-focus',
        )}
        {...props}
      />
      {error ? (
        <motion.p key="error" id={messageId} role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={MESSAGE_TRANSITION} className="text-xs text-destructive">
          {error}
        </motion.p>
      ) : (
        helper && (
          <p id={messageId} className={cn('text-xs', disabled ? 'text-disabled' : 'text-muted')}>
            {helper}
          </p>
        )
      )}
    </div>
  )
}

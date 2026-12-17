import { useState } from 'react'
import { validationMessage } from '../../copy/validation'
import type { ValidationErrorKey } from '../../domain/validation'

/**
 * Validação "Reward Early, Punish Late": o erro só aparece no blur (ou no envio, via `validateNow`);
 * depois de exibido, é reavaliado a cada alteração e some assim que o valor fica válido.
 */
export function useFieldValidation<T>(validate: (value: T) => ValidationErrorKey | null) {
  const [shown, setShown] = useState<ValidationErrorKey | null>(null)
  return {
    error: validationMessage(shown),
    /** Chamar no `onBlur` com o valor atual. */
    punish: (value: T) => setShown(validate(value)),
    /** Chamar no `onChange` com o novo valor. */
    reward: (value: T) => {
      if (shown !== null) setShown(validate(value))
    },
    /** Envio do formulário: valida e exibe; retorna `true` se válido. */
    validateNow: (value: T) => {
      const key = validate(value)
      setShown(key)
      return key === null
    },
    /** Limpa o erro exibido (ex.: ao trocar de setor ou recarregar dados). */
    reset: () => setShown(null),
  }
}

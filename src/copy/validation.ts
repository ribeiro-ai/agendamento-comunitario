import type { ValidationErrorKey } from '../domain/validation'

/**
 * Mensagens de validação (case white-label / NDA).
 */
export const VALIDATION_COPY = {
  nameRequired: 'Digite o nome completo.',
  nameIncomplete: 'Digite nome e sobrenome.',
  nameInvalid: 'Use apenas letras no nome.',
  nameTooLong: 'Use no máximo 80 caracteres no nome.',
  whatsappRequired: 'Digite o WhatsApp com DDD.',
  whatsappInvalid: 'Confira o número: DDD + 9 dígitos, começando com 9.',
  cpfPrefixRequired: 'Digite os 5 primeiros dígitos do documento.',
  cpfPrefixInvalid: 'Informe exatamente os 5 primeiros dígitos do documento.',
  birthdateIncomplete: 'Preencha dia, mês e ano.',
  birthdateInvalid: 'Essa data não existe. Confira dia e mês.',
  birthdateFuture: 'A data de nascimento não pode estar no futuro.',
  themeRequired: 'Informe o motivo do atendimento.',
  themeTooShort: 'O motivo do atendimento precisa ter pelo menos 3 caracteres.',
  themeTooLong: 'Use no máximo 40 caracteres.',
  sectorRequired: 'Selecione um setor para continuar.',
  dateRequired: 'Selecione uma data para continuar.',
} as const satisfies Record<ValidationErrorKey, string>

export function validationMessage(key: ValidationErrorKey | null): string | null {
  return key ? VALIDATION_COPY[key] : null
}

import { describe, expect, it } from 'vitest'
import { VALIDATION_COPY, validationMessage } from '../copy/validation'
import {
  birthdateToIso,
  maskCpfPrefix,
  maskIdentifierSummary,
  maskPhoneLast4,
  maskWhatsApp,
  nextAttendanceDays,
  normalizeText,
  searchByName,
  serviceDayOf,
  validateBirthdate,
  validateCpfPrefix,
  validateName,
  validateTheme,
  validateWhatsApp,
} from '../domain/validation'

describe('validation', () => {
  it('nome exige nome e sobrenome com letras', () => {
    expect(validateName('')).toBe('nameRequired')
    expect(validateName('Ana')).toBe('nameIncomplete')
    expect(validateName('Ana 3')).toBe('nameInvalid')
    expect(validateName('A'.repeat(81) + ' B')).toBe('nameTooLong')
    expect(validateName('  Ana   Paula  Ferreira ')).toBeNull()
  })

  it('celular: máscara progressiva e regra DDD + 9', () => {
    expect(maskWhatsApp('21987654321')).toBe('(21) 98765-4321')
    expect(maskWhatsApp('219')).toBe('(21) 9')
    expect(validateWhatsApp('')).toBe('whatsappRequired')
    expect(validateWhatsApp('(21) 8765-4321')).toBe('whatsappInvalid')
    expect(validateWhatsApp('(21) 98765-4321')).toBeNull()
    expect(maskPhoneLast4('3150')).toBe('**** 3150')
  })

  it('prefixo do CPF: máscara XXX.XX, exatamente 5 dígitos e resumo formatado', () => {
    expect(maskCpfPrefix('48219999')).toBe('482.19')
    expect(maskCpfPrefix('482')).toBe('482')
    expect(validateCpfPrefix('')).toBe('cpfPrefixRequired')
    expect(validateCpfPrefix('482.1')).toBe('cpfPrefixInvalid')
    expect(validateCpfPrefix('482.19')).toBeNull()
    expect(maskIdentifierSummary('48219', 'cpfPrefix')).toBe('CPF 482.19***')
    expect(maskIdentifierSummary('3150', 'whatsapp')).toBe('**** 3150')
  })

  it('nascimento: incompleto, inexistente, futuro e válido', () => {
    const now = new Date(2026, 11, 14)
    expect(validateBirthdate({ day: '1', month: '2', year: '19' }, now)).toBe('birthdateIncomplete')
    expect(validateBirthdate({ day: '31', month: '02', year: '1990' }, now)).toBe('birthdateInvalid')
    expect(validateBirthdate({ day: '15', month: '12', year: '2026' }, now)).toBe('birthdateFuture')
    expect(validateBirthdate({ day: '22', month: '3', year: '1978' }, now)).toBeNull()
    expect(birthdateToIso({ day: '2', month: '3', year: '1978' })).toBe('1978-03-02')
  })

  it('motivo do atendimento só é exigido quando o setor pede', () => {
    expect(validateTheme('', false)).toBeNull()
    expect(validateTheme('', true)).toBe('themeRequired')
    expect(validateTheme('ab', true)).toBe('themeTooShort')
    expect(validateTheme('x'.repeat(41), true)).toBe('themeTooLong')
    expect(validateTheme('Ansiedade e insônia', true)).toBeNull()
  })

  it('busca normaliza acento, caixa e espaços', () => {
    expect(normalizeText('  JOÃO   Conceição ')).toBe('joao conceicao')
  })

  it('busca prioriza quem começa com o termo, depois outra palavra, depois quem só contém', () => {
    const names = ['Amanda Correia', 'Beatriz Ana Lima', 'Bruno Dias', 'Ana Paula']
    expect(searchByName(names, 'an', (name) => name)).toEqual(['Ana Paula', 'Beatriz Ana Lima', 'Amanda Correia'])
  })

  it('dia de atendimento é quinta-feira', () => {
    expect(serviceDayOf(new Date(2026, 11, 17))).toBe('2026-12-17')
    expect(serviceDayOf(new Date(2026, 11, 14))).toBe('2026-12-17')
    expect(nextAttendanceDays(new Date(2026, 11, 17), 2)).toEqual(['2026-12-24', '2026-12-31'])
  })

  it('toda chave de erro tem mensagem em src/copy', () => {
    for (const key of Object.keys(VALIDATION_COPY) as (keyof typeof VALIDATION_COPY)[]) {
      expect(validationMessage(key)).toBeTruthy()
    }
    expect(validationMessage(null)).toBeNull()
  })
})

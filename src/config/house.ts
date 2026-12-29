/**
 * Configuração institucional white-label (NDA) e os 5 serviços comunitários.
 * Por direitos de contrato e confidencialidade, o nome da organização real não é divulgado neste projeto.
 */
export const COMMUNITY_HOUSE = {
  name: 'Atendimento Comunitário (Projeto White-Label)',
  shortName: 'Secretaria',
  timezone: 'America/Sao_Paulo',
  /** Dia de atendimento comunitário (0 = domingo … 4 = quinta). */
  attendanceWeekday: 4,
  attendanceStart: '19:00',
  attendanceEnd: '20:30',
  /** Cota presencial (tablet da secretaria) vs. agendamento online. */
  deskQuotaPercent: 5,
  /** Capacidade configurável por serviço/dia. */
  sectorCapacity: null,
} as const

export const SECTORS = [
  { slug: 'psicologia', label: 'Apoio Psicológico', requiresTheme: true },
  { slug: 'saude-fisica', label: 'Orientação de Saúde', requiresTheme: true },
  { slug: 'assistencia-social', label: 'Assistência Social', requiresTheme: true },
  { slug: 'bem-estar', label: 'Bem-estar', requiresTheme: false },
  { slug: 'reabilitacao', label: 'Reabilitação', requiresTheme: false },
] as const

export type SectorSlug = (typeof SECTORS)[number]['slug']
export type SectorDefinition = (typeof SECTORS)[number]

export function getSector(slug: SectorSlug): SectorDefinition {
  const found = SECTORS.find((sector) => sector.slug === slug)
  if (!found) throw new Error(`Serviço desconhecido: ${slug}`)
  return found
}

export function isSectorSlug(value: string): value is SectorSlug {
  return SECTORS.some((sector) => sector.slug === value)
}

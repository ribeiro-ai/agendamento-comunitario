import type { SectorSlug } from '../../config/house'

export interface SectorStyle {
  /** `text/service/*` — ícone/acento. */
  text: string
  /** `surface/service/*`. */
  surface: string
  /** `border/service/*`. */
  border: string
  /** `surface/service/bar/*` como fundo (marcadores). */
  bar: string
  /** `surface/service/bar-subtle/*` como fundo. */
  barSubtle: string
  /** `surface/service/bar/*` para stroke SVG (var interna de tokens.css). */
  barVar: string
  /** `surface/service/bar-subtle/*` para stroke SVG. */
  barSubtleVar: string
}

/** Classes estáticas (o Tailwind só gera o que aparece literal no código). */
export const SECTOR_STYLE: Record<SectorSlug, SectorStyle> = {
  'bem-estar': {
    text: 'text-service-bem-estar',
    surface: 'bg-service-bem-estar',
    border: 'border-service-bem-estar',
    bar: 'bg-service-bar-bem-estar',
    barSubtle: 'bg-service-bar-subtle-bem-estar',
    barVar: 'var(--bg-service-bar-bem-estar)',
    barSubtleVar: 'var(--bg-service-bar-subtle-bem-estar)',
  },
  'saude-fisica': {
    text: 'text-service-saude-fisica',
    surface: 'bg-service-saude-fisica',
    border: 'border-service-saude-fisica',
    bar: 'bg-service-bar-saude-fisica',
    barSubtle: 'bg-service-bar-subtle-saude-fisica',
    barVar: 'var(--bg-service-bar-saude-fisica)',
    barSubtleVar: 'var(--bg-service-bar-subtle-saude-fisica)',
  },
  psicologia: {
    text: 'text-service-psicologia',
    surface: 'bg-service-psicologia',
    border: 'border-service-psicologia',
    bar: 'bg-service-bar-psicologia',
    barSubtle: 'bg-service-bar-subtle-psicologia',
    barVar: 'var(--bg-service-bar-psicologia)',
    barSubtleVar: 'var(--bg-service-bar-subtle-psicologia)',
  },
  reabilitacao: {
    text: 'text-service-reabilitacao',
    surface: 'bg-service-reabilitacao',
    border: 'border-service-reabilitacao',
    bar: 'bg-service-bar-reabilitacao',
    barSubtle: 'bg-service-bar-subtle-reabilitacao',
    barVar: 'var(--bg-service-bar-reabilitacao)',
    barSubtleVar: 'var(--bg-service-bar-subtle-reabilitacao)',
  },
  'assistencia-social': {
    text: 'text-service-assistencia-social',
    surface: 'bg-service-assistencia-social',
    border: 'border-service-assistencia-social',
    bar: 'bg-service-bar-assistencia-social',
    barSubtle: 'bg-service-bar-subtle-assistencia-social',
    barVar: 'var(--bg-service-bar-assistencia-social)',
    barSubtleVar: 'var(--bg-service-bar-subtle-assistencia-social)',
  },
}

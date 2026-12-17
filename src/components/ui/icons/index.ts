import type { SectorSlug } from '../../../config/house'
import * as actions from './actions'
import type { IconComponent } from './createIcon'
import { IconMaisOpcoes } from './IconMaisOpcoes'
import * as navigation from './navigation'
import * as sectors from './sectors'

export type { IconComponent, IconProps } from './createIcon'
export * from './actions'
export { IconMaisOpcoes, type IconMaisOpcoesProps } from './IconMaisOpcoes'
export * from './navigation'
export * from './sectors'

/** Os 33 ícones da grade `Grade — Ícones`. */
export const ALL_ICONS: readonly IconComponent[] = [...Object.values(navigation), ...Object.values(actions), IconMaisOpcoes, ...Object.values(sectors)]

/** Ícone por serviço comunitário (`Icon / Serviço / *`). */
export const SECTOR_ICON: Record<SectorSlug, IconComponent> = {
  'bem-estar': sectors.IconServicoBemEstar,
  'saude-fisica': sectors.IconServicoSaudeFisica,
  psicologia: sectors.IconServicoPsicologia,
  reabilitacao: sectors.IconServicoReabilitacao,
  'assistencia-social': sectors.IconServicoAssistenciaSocial,
}

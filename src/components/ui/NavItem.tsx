import type { AnchorHTMLAttributes } from 'react'
import { navItemClass } from './navStyles'
import { IconCaret, IconCaretUp, type IconComponent } from './icons'

export interface NavItemProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> {
  label: string
  icon: IconComponent
  active?: boolean
  collapsed?: boolean
  /** Figma `Show Caret` + `Caret Icon` (Caret | Caret Up). */
  caret?: 'down' | 'up'
}

/**
 * Figma `Nav Item` (4011:28580): 44px, pad 10/12 (Collapsed: 10, 44×44), gap 12, radius lg; ícone 18 + label
 * sans/base/Medium text/neutral/secondary. Active: action/selection + text/on/selection Semibold. `<a>`.
 */
export function NavItemContent({ label, icon: Icon, collapsed, caret }: Pick<NavItemProps, 'label' | 'icon' | 'collapsed' | 'caret'>) {
  const Caret = caret === 'up' ? IconCaretUp : IconCaret
  return (
    <>
      <Icon className="size-4.5" />
      {!collapsed && <span className="min-w-0 flex-1 truncate text-left">{label}</span>}
      {!collapsed && caret && <Caret className="size-3" />}
    </>
  )
}

export function NavItem({ label, icon, active = false, collapsed = false, caret, className, ...props }: NavItemProps) {
  return (
    <a
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed ? label : undefined}
      title={collapsed ? label : undefined}
      className={navItemClass(active, collapsed, className)}
      {...props}
    >
      <NavItemContent label={label} icon={icon} collapsed={collapsed} caret={caret} />
    </a>
  )
}

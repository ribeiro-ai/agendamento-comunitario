import { useId, type ReactNode, type SVGProps } from 'react'

export type IconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'viewBox'>
export type IconComponent = ((props: IconProps) => ReactNode) & { displayName: string }

/**
 * Ícone 1:1 com o vetor exportado do Figma. Cor via `currentColor` (herda `text-*` do pai);
 * tamanho padrão = frame do Figma, sobrescrito por `className="size-*"`. Decorativo por padrão.
 */
export function createIcon(name: string, width: number, height: number, render: (id: string) => ReactNode): IconComponent {
  function Icon({ className, ...props }: IconProps) {
    const id = useId()
    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        aria-hidden="true"
        focusable="false"
        className={className ? `shrink-0 ${className}` : 'shrink-0'}
        {...props}
      >
        {render(id)}
      </svg>
    )
  }
  Icon.displayName = name
  return Icon
}

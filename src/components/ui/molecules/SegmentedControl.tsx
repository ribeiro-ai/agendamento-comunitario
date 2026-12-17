import { cn } from '../cn'
import { SegmentedOption } from '../SegmentedOption'

export interface SegmentedControlOption<T extends string> {
  value: T
  label: string
  count?: number
}

export interface SegmentedControlProps<T extends string> {
  /** Nome acessível do grupo (legend visualmente oculta). */
  legend: string
  name: string
  options: readonly SegmentedControlOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}

/**
 * Figma `Segmented Control` (4012:5845): pad 4, gap 4, min 44, radius xl, background/neutral/base + border/default; 2–5 `Segmented Option`.
 * Figma pede `role="radiogroup"`: usado `<fieldset>` + rádios nativos (trava `prefer-tag-over-role`).
 */
export function SegmentedControl<T extends string>({ legend, name, options, value, onChange, className }: SegmentedControlProps<T>) {
  return (
    <fieldset className={cn('inline-flex min-h-11 items-center gap-1 rounded-xl border border-default bg-base p-1', className)}>
      <legend className="sr-only">{legend}</legend>
      {options.map((option) => (
        <SegmentedOption
          key={option.value}
          name={name}
          value={option.value}
          label={option.label}
          count={option.count}
          checked={option.value === value}
          onChange={() => onChange(option.value)}
        />
      ))}
    </fieldset>
  )
}

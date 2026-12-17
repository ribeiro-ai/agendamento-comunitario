/** Junta classes ignorando valores falsos. */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}

/** Effect Style `ring/focus` (2px base + 4px ring/focus) só no foco por teclado. */
export const FOCUS_RING = 'outline-none focus-visible:shadow-ring-focus'
/** Effect Style `ring/destructive`. */
export const FOCUS_RING_DESTRUCTIVE = 'outline-none focus-visible:shadow-ring-destructive'

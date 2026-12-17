import { cn } from '../cn'

/** Classes do cartão dos modais Tablet/Desktop de 448px (`Modal — Confirmação` 4011:40112 / `Modal — Descartar` 4011:41159). */
export const MODAL_CARD = 'w-full max-w-112 gap-6 rounded-xl border border-subtle bg-base p-6'

/** Superfície do `Dialog Shell — Mobile` (4017:40790): 361px, radius 3xl, surface/l1 + border/subtle + shadow/xl. */
export const MOBILE_DIALOG_SURFACE = 'w-full max-w-90.25 rounded-3xl border border-subtle bg-surface-l1 shadow-xl'

/** `Dialog Shell — Mobile` aplicado direto ao `<dialog>` (pad 24/16, gap 32 do DialogCard 4035:43208). */
export const MOBILE_DIALOG = cn(MOBILE_DIALOG_SURFACE, 'gap-8 px-4 py-6')

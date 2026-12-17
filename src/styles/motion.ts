import type { Transition, Variants } from 'motion/react'

/*
 * Vocabulário de movimento. Base herdada de `agendamento-comunitario/app/src/styles/motion.ts`.
 * [DADO AUSENTE]: o `Secretaria Comunitária (White-Label · NDA)` não tem protótipo (0 reactions/transitions nos nós 2001:20, 4014:19583,
 * 4007:17282, 4014:15202). Sidebar, Accordion, Sheet, Modal e Scrim usam só curvas/tempos já existentes abaixo.
 * `<MotionConfig reducedMotion="user">` (App.tsx) zera transform/layout quando o SO pede menos movimento.
 */

/** Curva "Apple" (ease-out expressivo) usada em todas as transições de etapa. */
export const EASE_APPLE = [0.22, 1, 0.36, 1] as const

/** Spring de altura (DialogShell / painéis com ResizeObserver) — criticamente amortecido, sem bounce. */
export const SPRING_HEIGHT: Transition = { type: 'spring', stiffness: 300, damping: 32, mass: 0.9 }

/** Spring das barras do `Step Progress — Mobile`. */
export const SPRING_PROGRESS: Transition = { type: 'spring', stiffness: 340, damping: 30 }

/** Microfeedback de toque em botões e cartões. */
export const TAP_SCALE = { scale: 0.98 } as const

/** Etapas no mesmo contêiner: `custom` = 1 (avançar) ou -1 (voltar). Sem `scale` no filho medido. */
export const STEP_VARIANTS: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 14 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.24, ease: EASE_APPLE } },
  exit: (direction: number) => ({ opacity: 0, x: direction * -14, transition: { duration: 0.16, ease: EASE_APPLE } }),
}

/** Troca entre contêineres diferentes (ex.: lista → formulário de agendamento). */
export const SURFACE_VARIANTS: Variants = {
  enter: { opacity: 0, y: 8, scale: 0.985 },
  center: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.26, ease: EASE_APPLE } },
  exit: { opacity: 0, y: -6, scale: 0.99, transition: { duration: 0.16, ease: EASE_APPLE } },
}

/** Entrada/saída de barra fixa no topo (`Mobile Header — Secretaria`). */
export const TOPBAR_VARIANTS: Variants = {
  enter: { opacity: 0, y: -16 },
  center: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_APPLE } },
  exit: { opacity: 0, y: -16, transition: { duration: 0.18, ease: EASE_APPLE } },
}

/** Mensagens de campo (erro/ajuda) entrando e saindo. */
export const MESSAGE_TRANSITION: Transition = { duration: 0.16 }

/** `Sidebar` Collapsed=false ↔ true (largura). Mesmo tempo/curva do `SURFACE_VARIANTS.center`. */
export const SIDEBAR_TRANSITION: Transition = { duration: 0.26, ease: EASE_APPLE }

/**
 * Expansão de linha em `Patient List Row` (Expanded=false → true). Altura por spring, conteúdo com fade curto.
 * Recorte só durante a transição (`transitionEnd` → `visible`) para não cortar o `FOCUS_RING` dos botões da linha aberta.
 */
export const ACCORDION_VARIANTS: Variants = {
  collapsed: { height: 0, opacity: 0, overflow: 'hidden', transition: { height: { duration: 0.16, ease: EASE_APPLE }, opacity: { duration: 0.12 } } },
  expanded: { height: 'auto', opacity: 1, transition: { height: SPRING_HEIGHT, opacity: { duration: 0.2, delay: 0.04 } }, transitionEnd: { overflow: 'visible' } },
}

/** Campo que surge ao lado (2ª coluna do grid, ex. "Motivo do atendimento" no Desktop): fade + leve `x`, sem mexer em altura. */
export const SIDE_FADE_VARIANTS: Variants = {
  hidden: { opacity: 0, x: -8, transition: { duration: 0.14, ease: EASE_APPLE } },
  shown: { opacity: 1, x: 0, transition: { duration: 0.24, ease: EASE_APPLE } },
}

/** Cards de data (`Date Selector Group`) entrando da esquerda para a direita. */
export function dateCardTransition(index: number): Transition {
  return { duration: 0.24, ease: EASE_APPLE, delay: index * 0.045 }
}

/**
 * Campos condicionais (datas e "Motivo do atendimento" ao escolher o setor). Deriva de `ACCORDION_VARIANTS` + leve `y`.
 * `overflow` só recorta durante a transição: `transitionEnd` libera `visible` ao abrir (anéis de foco não são cortados).
 */
export const REVEAL_VARIANTS: Variants = {
  collapsed: {
    height: 0,
    opacity: 0,
    y: -6,
    overflow: 'hidden',
    transition: { height: { duration: 0.18, ease: EASE_APPLE }, opacity: { duration: 0.12 }, y: { duration: 0.18, ease: EASE_APPLE } },
  },
  expanded: {
    height: 'auto',
    opacity: 1,
    y: 0,
    transition: { height: SPRING_HEIGHT, opacity: { duration: 0.2, delay: 0.04 }, y: { duration: 0.26, ease: EASE_APPLE } },
    transitionEnd: { overflow: 'visible' },
  },
}

/** Submenu de setores (`Nav Group`): mesma abertura do `REVEAL_VARIANTS`, com micro-stagger nos `Nav Subitem`. */
export const SUBMENU_VARIANTS: Variants = {
  collapsed: {
    height: 0,
    opacity: 0,
    overflow: 'hidden',
    transition: { height: { duration: 0.18, ease: EASE_APPLE }, opacity: { duration: 0.12 }, staggerChildren: 0.015, staggerDirection: -1 },
  },
  expanded: {
    height: 'auto',
    opacity: 1,
    transition: { height: SPRING_HEIGHT, opacity: { duration: 0.16 }, staggerChildren: 0.03, delayChildren: 0.03 },
    transitionEnd: { overflow: 'visible' },
  },
}

export const SUBMENU_ITEM_VARIANTS: Variants = {
  collapsed: { opacity: 0, x: -4, transition: { duration: 0.1 } },
  expanded: { opacity: 1, x: 0, transition: { duration: 0.22, ease: EASE_APPLE } },
}

/** Rotação do caret (Nav Group / Icon Button Expandir). */
export const CARET_TRANSITION: Transition = { duration: 0.24, ease: EASE_APPLE }

/** Teto do stagger das listas: itens além do 10º entram juntos (listas longas nunca ficam lentas). */
const LIST_STAGGER_STEP = 0.035
const LIST_STAGGER_CAP = 10

/** Entrada em cascata de linha de lista (`Patient List Row` / `— Mobile`): só na montagem do item (chave estável = id). */
export function listItemMotion(index: number) {
  return {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3, ease: EASE_APPLE, delay: Math.min(index, LIST_STAGGER_CAP) * LIST_STAGGER_STEP },
  } as const
}

/** Entrada em sequência dos blocos de uma página Tablet/Desktop (campos do Agendar, cards de Setores, semanas do Calendário). */
export function blockMotion(index: number) {
  return {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.36, ease: EASE_APPLE, delay: 0.1 + index * 0.06 },
  } as const
}

/** Micro-onda vertical dos 3 pontos de `Icon / Mais opções` (1× ao montar e a cada hover/foco; sem loop). */
export const DOT_WAVE = { y: [0, -2.5, 0] }
export function dotWaveTransition(index: number): Transition {
  return { duration: 0.42, ease: EASE_APPLE, delay: index * 0.06 }
}

/**
 * `Occupancy Ring`: preenchimento dos arcos de 0 ao valor — agendados (0) e, em seguida, presentes (1).
 * Começa depois da entrada da página (`SURFACE_VARIANTS.center`, 0.26s): junto com ela, a curva gasta ~60% do trajeto no fade e o preenchimento não é percebido.
 */
export function ringFillTransition(index: number): Transition {
  const delay = 0.26 + index * 0.2
  return { pathLength: { duration: 1.4, ease: EASE_APPLE, delay }, opacity: { duration: 0.1, delay } }
}

/** `Bottom Sheet — Setor` (mobile): sobe da borda inferior. */
export const SHEET_VARIANTS: Variants = {
  enter: { y: '100%' },
  center: { y: 0, transition: { duration: 0.3, ease: EASE_APPLE } },
  exit: { y: '100%', transition: { duration: 0.18, ease: EASE_APPLE } },
}

/** `Modal — Confirmação`, `Modal — Descartar` e `Modal — Feedback`. */
export const MODAL_VARIANTS: Variants = {
  enter: { opacity: 0, y: 8, scale: 0.985 },
  center: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.24, ease: EASE_APPLE } },
  exit: { opacity: 0, y: 6, scale: 0.99, transition: { duration: 0.16, ease: EASE_APPLE } },
}

/** Fundo `overlay/scrim` atrás de Modal e Bottom Sheet. */
export const SCRIM_VARIANTS: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.2, ease: EASE_APPLE } },
  exit: { opacity: 0, transition: { duration: 0.16, ease: EASE_APPLE } },
}

/** Tempos de feedback (Doherty Threshold / Apple HIG). */
export const FEEDBACK_TIMING = {
  /** Tempo mínimo das telas de espera (Registrando, Atualizando, Cancelando). */
  minAsyncMs: 900,
  /** Tempo mínimo das ações com loading no próprio botão. */
  minButtonActionMs: 500,
  /** Debounce da busca por nome. */
  searchDebounceMs: 180,
  /** Só mostra indicador de carregamento se a busca passar disso. */
  searchIndicatorDelayMs: 200,
  /** Mínimo de caracteres para disparar a busca. */
  minSearchChars: 2,
  /** Retorno automático após confirmação de check-in. */
  checkInAutoReturnMs: 3500,
} as const

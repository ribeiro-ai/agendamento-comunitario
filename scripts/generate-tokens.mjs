/**
 * Gera `src/styles/tokens.css` (Tailwind CSS v4 — arquitetura v2.0) a partir de `tokens/figma-tokens.json`.
 * Determinístico: mesma entrada → mesmo arquivo, byte a byte. Nada é digitado à mão.
 *
 *   node scripts/generate-tokens.mjs           → escreve o arquivo
 *   node scripts/generate-tokens.mjs --check   → falha (exit 1) se o arquivo em disco divergir
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const SNAPSHOT_PATH = resolve(ROOT, 'tokens/figma-tokens.json')
export const OUTPUT_PATH = resolve(ROOT, 'src/styles/tokens.css')

/** Namespace do `codeSyntax.WEB` → prefixo interno curto (não gera utilitário). */
const COLOR_NAMESPACES = { 'background-color': 'bg', 'text-color': 'fg', 'border-color': 'bd', 'ring-color': 'rg' }
const FONT_FALLBACK = { sans: 'ui-sans-serif, system-ui, sans-serif', serif: 'ui-serif, serif' }

const rem = (px) => `${+(px / 16).toFixed(4)}rem`
const webVar = (web) => /^var\(--([a-z0-9-]+)\)$/.exec(web ?? '')?.[1] ?? null

function fail(message) {
  throw new Error(`[tokens] ${message}`)
}

function collection(snapshot, name) {
  return snapshot.collections.find((item) => item.name === name) ?? fail(`coleção ausente: ${name}`)
}

function colorBlocks(snapshot) {
  const color = collection(snapshot, 'Color')
  const [light, dark] = color.modes
  if (light !== 'Light' || dark !== 'Dark') fail(`modes esperados Light/Dark, recebidos ${color.modes.join('/')}`)
  const seen = new Set()
  return color.variables.map((variable) => {
    const token = webVar(variable.codeSyntax.WEB) ?? fail(`${variable.name}: codeSyntax.WEB inválido`)
    const namespace = Object.keys(COLOR_NAMESPACES).find((ns) => token.startsWith(`${ns}-`))
    if (!namespace) fail(`${variable.name}: namespace fora de --background/text/border/ring-color-* (${token})`)
    if (seen.has(token)) fail(`token duplicado: ${token}`)
    seen.add(token)
    const key = token.slice(namespace.length + 1)
    const internal = `--${COLOR_NAMESPACES[namespace]}-${key}`
    const value = (mode) => {
      const entry = variable.values[mode]
      return `  ${internal}: ${entry.value};${entry.alias ? ` /* ${entry.alias} */` : ''}`
    }
    return { figma: variable.name, theme: `--${token}`, internal, light: value(light), dark: value(dark) }
  })
}

function typography(snapshot) {
  const lines = []
  const sizes = new Map()
  for (const variable of collection(snapshot, 'Typography').variables) {
    const token = webVar(variable.codeSyntax.WEB) ?? fail(`${variable.name}: codeSyntax.WEB inválido`)
    const { value } = variable.values.Base
    if (token.startsWith('font-weight-')) lines.push(`  --${token}: ${value};`)
    else if (token.startsWith('font-')) {
      const role = token.slice('font-'.length)
      lines.push(`  --${token}: "${value}", ${FONT_FALLBACK[role] ?? 'sans-serif'};`)
    } else if (token.startsWith('text-')) {
      lines.push(`  --${token}: ${rem(value)};`)
      if (!token.endsWith('--line-height')) sizes.set(variable.name, token)
    } else fail(`${variable.name}: namespace tipográfico desconhecido (${token})`)
  }
  // Text Styles: line-height e letter-spacing por tamanho (ex.: size/3-5xl → --text-display).
  const bySize = new Map()
  for (const style of snapshot.textStyles) {
    const token = sizes.get(style.boundVariables.fontSize) ?? fail(`${style.name}: fontSize sem variável`)
    const spacing = style.letterSpacing.unit === 'PERCENT' ? style.letterSpacing.value / 100 : fail(`${style.name}: letterSpacing não percentual`)
    const lineHeight = style.lineHeight.unit === 'PIXELS' ? style.lineHeight.value : fail(`${style.name}: lineHeight não em px`)
    const previous = bySize.get(token)
    if (previous && (previous.spacing !== spacing || previous.lineHeight !== lineHeight)) fail(`${token}: Text Styles divergentes`)
    bySize.set(token, { spacing, lineHeight })
  }
  const declared = new Set(lines.map((line) => line.trim().split(':')[0]))
  for (const [token, { spacing, lineHeight }] of bySize) {
    if (!declared.has(`--${token}--line-height`)) lines.push(`  --${token}--line-height: ${rem(lineHeight)};`)
    if (spacing !== 0) lines.push(`  --${token}--letter-spacing: ${+spacing.toFixed(4)}em;`)
  }
  return lines
}

function scale(snapshot) {
  const lines = []
  const spacing = collection(snapshot, 'Scale').variables.find((variable) => variable.name === 'spacing/1')
  lines.push(`  --spacing: ${rem(spacing?.values.Base.value ?? fail('spacing/1 ausente'))};`)
  for (const variable of collection(snapshot, 'Scale').variables) {
    const token = webVar(variable.codeSyntax.WEB)
    if (!token) continue // literais (0px, 1px, calc(...)) são utilitários nativos: p-N, border-N, rounded-full.
    if (!/^(radius|container)-/.test(token)) fail(`${variable.name}: namespace de escala inesperado (${token})`)
    lines.push(`  --${token}: ${rem(variable.values.Base.value)};`)
  }
  return lines
}

const px = (value) => (value === 0 ? '0' : `${value}px`)
const shadow = (effect, color) => `${effect.type === 'INNER_SHADOW' ? 'inset ' : ''}${px(effect.offset[0])} ${px(effect.offset[1])} ${px(effect.radius)} ${px(effect.spread)} ${color}`

/** Figma registra blur com o dobro do desvio-padrão do CSS (`blur/xs` 8 → `blur(4px)`). */
const cssBlur = (radius) => `${radius / 2}px`

function effects(snapshot, colorTokens) {
  const themed = []
  const plain = []
  const colorOf = (effect) => {
    if (!effect.colorVar) return effect.color
    const match = colorTokens.find((token) => token.figma === effect.colorVar) ?? fail(`effect colorVar desconhecida: ${effect.colorVar}`)
    return `var(${match.internal})`
  }
  for (const style of snapshot.effectStyles) {
    const visible = style.effects.filter((effect) => effect.visible !== false)
    const [group, size] = style.name.split('/')
    const shadows = visible.filter((effect) => effect.type.endsWith('SHADOW'))
    const blurs = visible.filter((effect) => effect.type.endsWith('BLUR'))
    if (group === 'shadow' || group === 'inset-shadow') plain.push(`  --${group}-${size}: ${shadows.map((e) => shadow(e, colorOf(e))).join(', ')};`)
    else if (group === 'drop-shadow') plain.push(`  --drop-shadow-${size}: ${shadows.map((e) => `${px(e.offset[0])} ${px(e.offset[1])} ${px(e.radius)} ${colorOf(e)}`).join(', ')};`)
    else if (group === 'blur') plain.push(`  --blur-${size}: ${cssBlur(blurs[0].radius)};`)
    else if (group === 'glass') {
      plain.push(`  --shadow-glass: ${shadows.map((e) => shadow(e, colorOf(e))).join(', ')};`)
      plain.push(`  --blur-glass: ${cssBlur(blurs[0].radius)};`)
    } else if (group === 'ring') themed.push(`  --shadow-ring-${size}: ${shadows.map((e) => shadow(e, colorOf(e))).join(', ')};`)
    else fail(`Effect Style sem mapeamento: ${style.name}`)
  }
  return { themed, plain }
}

export function generate(snapshot) {
  const colors = colorBlocks(snapshot)
  const fx = effects(snapshot, colors)
  const counts = snapshot.collections.map((item) => `${item.name} ${item.count}`).join(', ')
  return [
    '/*',
    ' * GERADO por scripts/generate-tokens.mjs — NÃO EDITAR À MÃO.',
    ` * Fonte: tokens/figma-tokens.json (${snapshot.source.file}, nó ${snapshot.source.nodeId}).`,
    ` * Variáveis: ${counts}. Text Styles ${snapshot.textStyles.length}. Effect Styles ${snapshot.effectStyles.length}.`,
    ' */',
    '@import "tailwindcss";',
    '',
    '@custom-variant dark (&:where(.dark, .dark *));',
    '',
    '/* Color · mode Light */',
    ':root {',
    ...colors.map((token) => token.light),
    '}',
    '',
    '/* Color · mode Dark */',
    '.dark {',
    ...colors.map((token) => token.dark),
    '}',
    '',
    '/* Namespaces por propriedade = codeSyntax.WEB do Figma (bg-*, text-*, border-*, ring-*) */',
    '@theme inline {',
    ...colors.map((token) => `  ${token.theme}: var(${token.internal});`),
    ...fx.themed,
    '}',
    '',
    '@theme {',
    '  --color-*: initial;',
    '',
    ...typography(snapshot),
    '',
    ...scale(snapshot),
    '',
    ...fx.plain,
    '}',
    '',
    '@layer base {',
    '  html {',
    '    font-family: var(--font-sans);',
    '    color: var(--text-color-primary);',
    '    background-color: var(--background-color-subtle);',
    '  }',
    '',
    '  body {',
    '    min-height: 100dvh;',
    '  }',
    '}',
    '',
  ].join('\n')
}

export function readSnapshot() {
  return JSON.parse(readFileSync(SNAPSHOT_PATH, 'utf8'))
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const css = generate(readSnapshot())
  if (process.argv.includes('--check')) {
    const current = readFileSync(OUTPUT_PATH, 'utf8')
    if (current !== css) {
      console.error('[tokens] src/styles/tokens.css divergente de tokens/figma-tokens.json — rode npm run tokens:build')
      process.exit(1)
    }
  } else {
    writeFileSync(OUTPUT_PATH, css)
    console.warn(`[tokens] ${OUTPUT_PATH} gerado`)
  }
}

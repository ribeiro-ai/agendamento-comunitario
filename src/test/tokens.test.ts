// @vitest-environment node
/**
 * Prova da compilação Tailwind v4 (arquitetura v2.0) e da sincronia Figma → tokens.css.
 * Roda o build real do `@tailwindcss/vite` sobre `src/styles/tokens.css`.
 */
import tailwindcss from '@tailwindcss/vite'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { build } from 'vite'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const ROOT = resolve(import.meta.dirname, '../..')
const TOKENS_CSS = join(ROOT, 'src/styles/tokens.css')
const SNAPSHOT = JSON.parse(readFileSync(join(ROOT, 'tokens/figma-tokens.json'), 'utf8')) as {
  collections: { name: string; count: number; modes: string[]; variables: { name: string; codeSyntax: { WEB: string | null }; values: Record<string, { value: unknown }> }[] }[]
  textStyles: unknown[]
  effectStyles: unknown[]
}

const SEMANTIC = ['bg-action-primary', 'bg-service-bem-estar', 'bg-surface-l1', 'text-primary', 'text-on-primary', 'text-service-bem-estar', 'border-default', 'border-service-bem-estar', 'ring-focus', 'ring-destructive']
const TAILWIND_DEFAULTS = ['bg-red-500', 'text-blue-600', 'border-gray-200', 'ring-indigo-500', 'bg-white', 'text-black']

let compiled = ''
let workdir = ''

beforeAll(async () => {
  workdir = mkdtempSync(join(tmpdir(), 'community-tokens-'))
  const candidates = [...SEMANTIC, ...TAILWIND_DEFAULTS].join(' ')
  writeFileSync(join(workdir, 'entry.css'), `@import "${TOKENS_CSS}";\n@source inline("${candidates}");\n`)
  writeFileSync(join(workdir, 'main.js'), 'import "./entry.css"\n')
  writeFileSync(join(workdir, 'index.html'), '<!doctype html><script type="module" src="./main.js"></script>\n')
  await build({ root: workdir, configFile: false, logLevel: 'silent', plugins: [tailwindcss()], build: { outDir: join(workdir, 'dist'), minify: false } })
  const assets = join(workdir, 'dist/assets')
  const css = readdirSync(assets).find((file) => file.endsWith('.css'))
  compiled = css ? readFileSync(join(assets, css), 'utf8') : ''
}, 60000)

afterAll(() => rmSync(workdir, { recursive: true, force: true }))

describe('Tailwind v4 — namespaces por propriedade + --color-*: initial', () => {
  it.each(SEMANTIC)('emite a utilidade semântica %s', (utility) => {
    expect(compiled).toMatch(new RegExp(`\\.${utility}\\s*\\{`))
  })

  it('bg/text/border/ring apontam para as variáveis internas de tema', () => {
    expect(compiled).toMatch(/\.bg-action-primary\s*\{\s*background-color:\s*var\(--bg-action-primary\)/)
    expect(compiled).toMatch(/\.text-on-primary\s*\{\s*color:\s*var\(--fg-on-primary\)/)
    expect(compiled).toMatch(/\.border-default\s*\{\s*border-color:\s*var\(--bd-default\)/)
    expect(compiled).toMatch(/--tw-ring-color:\s*var\(--rg-focus\)/)
  })

  it.each(TAILWIND_DEFAULTS)('NÃO gera a paleta padrão: %s', (utility) => {
    expect(compiled).not.toMatch(new RegExp(`\\.${utility}\\s*\\{`))
  })

  it('não emite variáveis --color-* da paleta padrão', () => {
    expect(compiled).not.toMatch(/--color-(red|blue|gray|slate|white|black)/)
  })

  it('não gera pleonasmo (bg-bg-*, text-text-*)', () => {
    expect(compiled).not.toMatch(/\.(bg-bg|text-text|border-border|ring-ring)-/)
  })

  it('base: html usa tokens de fonte e cor', () => {
    expect(compiled).toMatch(/html\s*\{[^}]*font-family:\s*var\(--font-sans\)/)
    expect(compiled).toMatch(/--text-color-primary:\s*var\(--fg-primary\)/)
    expect(compiled).toMatch(/--background-color-subtle:\s*var\(--bg-subtle\)/)
  })
})

describe('Sincronia tokens/figma-tokens.json ↔ src/styles/tokens.css', () => {
  const css = readFileSync(TOKENS_CSS, 'utf8')
  const block = (selector: string) => css.slice(css.indexOf(`${selector} {`), css.indexOf('}', css.indexOf(`${selector} {`)))

  it('snapshot tem 328 variáveis (158/77/38/55), 27 Text Styles e 26 Effect Styles', () => {
    expect(SNAPSHOT.collections.map((item) => [item.name, item.variables.length])).toEqual([['Primitives', 158], ['Color', 77], ['Typography', 38], ['Scale', 55]])
    expect(SNAPSHOT.textStyles).toHaveLength(27)
    expect(SNAPSHOT.effectStyles).toHaveLength(26)
  })

  it('as 77 cores aparecem em :root (Light) e .dark (Dark) com o valor resolvido do Figma', () => {
    const color = SNAPSHOT.collections.find((item) => item.name === 'Color')
    const prefix: Record<string, string> = { 'background-color': 'bg', 'text-color': 'fg', 'border-color': 'bd', 'ring-color': 'rg' }
    for (const variable of color?.variables ?? []) {
      const token = /var\(--([a-z0-9-]+)\)/.exec(variable.codeSyntax.WEB ?? '')?.[1] ?? ''
      const ns = Object.keys(prefix).find((key) => token.startsWith(`${key}-`)) ?? ''
      const internal = `--${prefix[ns]}-${token.slice(ns.length + 1)}`
      expect(block(':root')).toContain(`${internal}: ${String(variable.values.Light?.value)};`)
      expect(block('.dark')).toContain(`${internal}: ${String(variable.values.Dark?.value)};`)
      expect(css).toContain(`--${token}: var(${internal});`)
    }
  })

  it('tokens.css é idêntico à saída do gerador (npm run tokens:build)', () => {
    expect(() => execFileSync(process.execPath, [join(ROOT, 'scripts/generate-tokens.mjs'), '--check'], { stdio: 'pipe' })).not.toThrow()
  })
})

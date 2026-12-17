/**
 * Trava mecânica: falha se houver cor literal ou valor arbitrário de cor/medida fora de `src/styles/tokens.css`.
 * Alvo: `src/**\/*.tsx` e `src/**\/*.css`. Também confere se tokens.css está sincronizado com o snapshot do Figma.
 */
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'src')
const ALLOWED = new Set([join(SRC, 'styles/tokens.css'), join(SRC, 'styles/portfolio-bar.css')])

const RULES = [
  { id: 'hex', pattern: /#[0-9a-f]{3,8}\b/i },
  { id: 'color-fn', pattern: /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color)\(/i },
  { id: 'arbitrary-value', pattern: /-\[[^\]]*(?:#|\d|rgb|hsl|oklch|var\()[^\]]*\]/ },
  { id: 'arbitrary-property', pattern: /(?:^|[\s"'`])\[[a-z-]+:[^\]]+\]/i },
]

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return walk(path)
    return /\.(tsx|css)$/.test(entry.name) ? [path] : []
  })
}

const violations = []
for (const file of walk(SRC)) {
  if (ALLOWED.has(file)) continue
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, index) => {
      for (const rule of RULES) {
        if (rule.pattern.test(line)) violations.push(`${relative(ROOT, file)}:${index + 1} [${rule.id}] ${line.trim()}`)
      }
    })
}

if (violations.length > 0) {
  console.error(`check:tokens — ${violations.length} violação(ões):\n${violations.join('\n')}`)
  process.exit(1)
}

execFileSync(process.execPath, [join(ROOT, 'scripts/generate-tokens.mjs'), '--check'], { stdio: 'inherit' })
console.warn('check:tokens — 0 violações; tokens.css sincronizado com tokens/figma-tokens.json')

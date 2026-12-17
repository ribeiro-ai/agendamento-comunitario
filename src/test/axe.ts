import axe from 'axe-core'

/**
 * Roda axe-core no contêiner. `color-contrast` exige canvas (inexistente no jsdom) e
 * `region` não se aplica a componentes isolados; ambos são validados no app real.
 */
export async function axeViolations(container: Element): Promise<string[]> {
  const result = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  })
  return result.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.html).join(' | ')}`)
}

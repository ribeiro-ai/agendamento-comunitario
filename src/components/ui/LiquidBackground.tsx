import { useEffect, useRef } from 'react'

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`

// Gradiente fluido orgânico com orbes difusos em órbita + correntes líquidas (sem textura)
const FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec2 u_resolution;
  uniform float u_time;

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    float t = u_time * 1.05;

    // Dobra de domínio suave para fluxo líquido orgânico
    vec2 q = vec2(
      sin(p.x * 1.6 + t * 0.8) * 0.28 + cos(p.y * 1.4 - t * 0.6) * 0.22,
      cos(p.x * 1.3 - t * 0.7) * 0.25 + sin(p.y * 1.7 + t * 0.5) * 0.25
    );
    vec2 wp = p + q * 0.45;

    // 3 orbes difusos em órbita ampla atrás do modal
    vec2 c1 = vec2(sin(t * 0.55) * 0.55, cos(t * 0.42) * 0.46);
    vec2 c2 = vec2(cos(t * 0.48) * 0.60, sin(t * 0.62) * 0.48);
    vec2 c3 = vec2(sin(t * 0.38 + 2.1) * 0.48, cos(t * 0.52 + 1.4) * 0.52);

    float orb1 = exp(-dot(wp - c1, wp - c1) * 2.4);
    float orb2 = exp(-dot(wp - c2, wp - c2) * 2.1);
    float orb3 = exp(-dot(wp - c3, wp - c3) * 2.6);

    // Paleta principal: pérola claro + azul céu + azul luminoso + névoa índigo
    vec3 pearl      = vec3(0.973, 0.980, 0.988);
    vec3 sky        = vec3(0.859, 0.918, 0.996);
    vec3 azure      = vec3(0.576, 0.773, 0.992);
    vec3 indigoMist = vec3(0.780, 0.824, 0.996);
    vec3 brandBlue  = vec3(0.376, 0.647, 0.980);

    vec3 col = mix(pearl, sky, clamp(orb1 * 0.90 + 0.15, 0.0, 1.0));
    col = mix(col, azure, clamp(orb2 * 0.85, 0.0, 1.0));
    col = mix(col, indigoMist, clamp(orb3 * 0.80, 0.0, 1.0));
    col = mix(col, brandBlue, clamp(orb1 * orb2 * 1.15, 0.0, 0.68));

    gl_FragColor = vec4(col, 1.0);
  }
`

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

/** Fundo lento: ~30 quadros/s bastam e deixam a GPU livre para as animações da interface (tablet). Folga de 2ms para telas de 60Hz. */
const FRAME_MS = 1000 / 30 - 2

/**
 * Fundo líquido WebGL (Liquid Glass) — portado de `agendamento-comunitario` (somente leitura). 0.5× DPR, ~30 quadros/s, pausa em `visibilitychange`,
 * quadro estático com `prefers-reduced-motion`. Paleta principal em floats no shader.
 * Fallback (sem WebGL/jsdom): `bg-subtle` (background/neutral/subtle).
 * [DADO AUSENTE]: o Figma representa o fundo como surface/l2 + gradiente radial (Mobile) e background/neutral/base (Desktop);
 * a animação líquida vem da referência `agendamento-comunitario`. Sem variante dark no shader.
 */
export function LiquidBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    // jsdom/navegadores sem WebGL: mantém só o fundo sólido do token
    if (!canvas || typeof window.WebGLRenderingContext === 'undefined') return

    const gl =
      canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })

    if (!gl) return

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    if (!vs || !fs) return

    const program = gl.createProgram()
    if (!program) return
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return

    // `.call` evita falso positivo da regra de Hooks (o método WebGL começa com "use")
    gl.useProgram.call(gl, program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    )

    const posLoc = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    const resLoc = gl.getUniformLocation(program, 'u_resolution')
    const timeLoc = gl.getUniformLocation(program, 'u_time')

    const resize = () => {
      // 0.5x DPR reduz ~75% do custo de GPU mantendo o gradiente 100% suave em celulares simples
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.5
      canvas.width = Math.max(1, Math.floor(window.innerWidth * scale))
      canvas.height = Math.max(1, Math.floor(window.innerHeight * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    resize()
    window.addEventListener('resize', resize)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let rafId = 0
    let startTime = performance.now()
    let pausedAt = 0
    let lastFrame = 0

    const renderFrame = (now: number) => {
      const elapsed = (now - startTime) * 0.001
      gl.uniform2f(resLoc, canvas.width, canvas.height)
      gl.uniform1f(timeLoc, elapsed)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }

    const loop = (now: number) => {
      if (now - lastFrame >= FRAME_MS) {
        lastFrame = now
        renderFrame(now)
      }
      rafId = window.requestAnimationFrame(loop)
    }

    if (reducedMotion) {
      renderFrame(startTime)
    } else {
      rafId = window.requestAnimationFrame(loop)
    }

    const handleVisibility = () => {
      if (reducedMotion) return
      if (document.hidden) {
        window.cancelAnimationFrame(rafId)
        pausedAt = performance.now()
      } else {
        if (pausedAt > 0) {
          startTime += performance.now() - pausedAt
        }
        rafId = window.requestAnimationFrame(loop)
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibility)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full bg-subtle"
    />
  )
}

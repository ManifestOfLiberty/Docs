<template>
  <canvas ref="canvasRef" aria-hidden="true" class="shader-backdrop" />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps<{
  mode?: 'home' | 'doc'
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
let dispose: (() => void) | null = null
let targetDim = props.mode === 'doc' ? 1 : 0

watch(
  () => props.mode,
  (m) => {
    targetDim = m === 'doc' ? 1 : 0
  }
)

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`

const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;

uniform float u_time;
uniform vec2 u_res;
uniform float u_dim;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

float silkField(vec2 p, float t) {
  vec2 q = vec2(
    fbm(p + vec2(t * 0.14, -t * 0.10)),
    fbm(p + vec2(-t * 0.11, t * 0.13) + vec2(4.3, 1.9))
  );
  vec2 w = p + 1.55 * q;
  float foldA = sin(w.x * 2.15 + w.y * 1.35 + t * 0.34);
  float foldB = cos(w.x * 1.45 - w.y * 2.25 - q.x * 2.1 - t * 0.24);
  return 0.5 + 0.3 * foldA + 0.2 * foldB;
}

void main() {
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 uv = v_uv;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float t = u_time * 0.045;

  float h0 = silkField(p * 1.12, t);
  float hx = silkField(p * 1.12 + vec2(0.012, 0.0), t);
  float hy = silkField(p * 1.12 + vec2(0.0, 0.012), t);

  vec3 normal = normalize(vec3((h0 - hx) * 14.0, (h0 - hy) * 14.0, 1.0));
  vec3 lightDir = normalize(vec3(0.32, 0.58, 0.74));
  vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));

  float diff = clamp(dot(normal, lightDir), 0.0, 1.0);
  float spec = pow(clamp(dot(normal, halfVec), 0.0, 1.0), 18.0);
  float crest = pow(smoothstep(0.32, 0.92, h0), 2.2);

  vec3 baseDark = vec3(0.028, 0.028, 0.032);
  vec3 obsidian = vec3(0.058, 0.060, 0.068);
  vec3 graphite = vec3(0.115, 0.118, 0.132);
  vec3 silver   = vec3(0.245, 0.250, 0.275);

  float strength = mix(1.0, 0.32, u_dim);
  vec3 col = mix(baseDark, obsidian, smoothstep(0.12, 0.88, h0) * strength);
  col += graphite * diff * crest * 0.62 * strength;
  col += silver * spec * (0.28 + 0.55 * crest) * strength;

  vec2 d = (uv - vec2(0.5, 0.34)) * vec2(0.95, 1.1);
  float vignette = exp(-dot(d, d) * 1.15);
  col = mix(baseDark, col, 0.42 + 0.58 * vignette);

  float dither = (hash(gl_FragCoord.xy + fract(u_time * 7.3)) - 0.5) * (1.4 / 255.0);
  gl_FragColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
}
`

const QUAD = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1])

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return

  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  })
  if (!gl) return

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reduced = motionQuery.matches
  let disposed = false
  let lost = false
  let raf = 0
  let dimBlend = targetDim

  let prog: WebGLProgram | null = null
  let vs: WebGLShader | null = null
  let fs: WebGLShader | null = null
  let buf: WebGLBuffer | null = null
  let aPos = -1
  let uTime: WebGLUniformLocation | null = null
  let uRes: WebGLUniformLocation | null = null
  let uDim: WebGLUniformLocation | null = null

  const release = () => {
    if (prog) gl.deleteProgram(prog)
    if (vs) gl.deleteShader(vs)
    if (fs) gl.deleteShader(fs)
    if (buf) gl.deleteBuffer(buf)
    prog = null
    vs = null
    fs = null
    buf = null
  }

  const init = () => {
    release()
    vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC)
    fs = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vs || !fs) {
      release()
      return false
    }
    const next = gl.createProgram()
    if (!next) {
      release()
      return false
    }
    prog = next
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      release()
      return false
    }
    buf = gl.createBuffer()
    if (!buf) {
      release()
      return false
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, QUAD, gl.STATIC_DRAW)

    aPos = gl.getAttribLocation(prog, 'a_pos')
    uTime = gl.getUniformLocation(prog, 'u_time')
    uRes = gl.getUniformLocation(prog, 'u_res')
    uDim = gl.getUniformLocation(prog, 'u_dim')
    return true
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
    const w = Math.max(1, Math.floor(window.innerWidth * dpr))
    const h = Math.max(1, Math.floor(window.innerHeight * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    gl.viewport(0, 0, canvas.width, canvas.height)
  }

  const start = performance.now()
  const draw = (now: number) => {
    if (disposed || lost || !prog || !buf) return
    dimBlend += (targetDim - dimBlend) * 0.1
    const elapsed = reduced ? 4.2 : (now - start) * 0.001
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
    gl.uniform1f(uTime, elapsed)
    gl.uniform2f(uRes, canvas.width, canvas.height)
    gl.uniform1f(uDim, dimBlend)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }

  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }

  const loop = () => {
    stop()
    if (disposed || lost || reduced || document.hidden) return
    const tick = (now: number) => {
      if (disposed || lost || reduced || document.hidden) {
        raf = 0
        return
      }
      draw(now)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
  }

  if (!init()) return
  resize()
  draw(performance.now())
  loop()

  const onResize = () => {
    resize()
    if (reduced || document.hidden) draw(performance.now())
  }
  const onVisibility = () => {
    if (document.hidden) stop()
    else {
      draw(performance.now())
      loop()
    }
  }
  const onMotion = (e: MediaQueryListEvent) => {
    reduced = e.matches
    draw(performance.now())
    loop()
  }
  const onLost = (e: Event) => {
    e.preventDefault()
    lost = true
    stop()
  }
  const onRestored = () => {
    lost = false
    if (!init()) return
    resize()
    draw(performance.now())
    loop()
  }

  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  motionQuery.addEventListener('change', onMotion)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)

  dispose = () => {
    disposed = true
    stop()
    window.removeEventListener('resize', onResize)
    document.removeEventListener('visibilitychange', onVisibility)
    motionQuery.removeEventListener('change', onMotion)
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('webglcontextrestored', onRestored)
    release()
  }
})

onUnmounted(() => {
  dispose?.()
})
</script>

<style scoped>
.shader-backdrop {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}
</style>

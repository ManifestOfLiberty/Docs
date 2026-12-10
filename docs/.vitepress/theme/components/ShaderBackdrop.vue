<template>
  <canvas ref="canvasRef" aria-hidden="true" class="shader-backdrop" />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps<{
  mode?: 'home' | 'doc'
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
let cleanup: (() => void) | null = null
let activeMode = props.mode === 'doc' ? 1 : 0

watch(
  () => props.mode,
  (m) => {
    activeMode = m === 'doc' ? 1 : 0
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
uniform float u_doc;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  vec2 p = (uv - 0.5) * vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  float t = u_time * 0.14;

  float silk = fbm(p * 1.1 + vec2(t * 0.22, -t * 0.15));
  float sheen = 0.5 + 0.5 * sin(p.x * 1.6 - p.y * 1.1 + silk * 2.4 + t * 0.4);
  sheen = pow(clamp(sheen, 0.0, 1.0), 2.2);

  float topHalo = exp(-dot((uv - vec2(0.56, 0.88)) * vec2(0.72, 1.35), (uv - vec2(0.56, 0.88)) * vec2(0.72, 1.35)) * 1.9);
  float sideGlow = exp(-dot((uv - vec2(0.82, 0.68)) * vec2(1.1, 1.1), (uv - vec2(0.82, 0.68)) * vec2(1.1, 1.1)) * 2.6);

  vec3 bgPage   = vec3(8.0 / 255.0, 8.0 / 255.0, 9.0 / 255.0);
  vec3 charcoal = vec3(0.052, 0.054, 0.060);
  vec3 slate    = vec3(0.115, 0.118, 0.130);

  float homeStrength = mix(1.0, 0.18, u_doc);
  float glowMask = clamp((topHalo * 0.72 + sideGlow * 0.45) * (0.45 + 0.55 * silk), 0.0, 1.0);
  vec3 col = mix(bgPage, charcoal, glowMask * homeStrength);
  col += slate * sheen * glowMask * 0.42 * homeStrength;

  float grain = (hash(gl_FragCoord.xy + fract(u_time * 7.3)) - 0.5) * (1.2 / 255.0);
  col += grain;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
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
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  })
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!gl) {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const drawFallback = () => {
      canvas.width = Math.max(1, window.innerWidth)
      canvas.height = Math.max(1, window.innerHeight)
      const g = ctx.createRadialGradient(
        canvas.width * 0.55,
        canvas.height * 0.14,
        10,
        canvas.width * 0.55,
        canvas.height * 0.25,
        Math.max(canvas.width, canvas.height) * 0.65
      )
      g.addColorStop(0, 'rgba(42, 42, 50, 0.26)')
      g.addColorStop(1, '#080809')
      ctx.fillStyle = '#080809'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = g
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
    drawFallback()
    window.addEventListener('resize', drawFallback)
    cleanup = () => window.removeEventListener('resize', drawFallback)
    return
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
  if (!vs || !fs) return

  const prog = gl.createProgram()
  if (!prog) return
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  )

  const aPos = gl.getAttribLocation(prog, 'a_pos')
  const uTime = gl.getUniformLocation(prog, 'u_time')
  const uRes = gl.getUniformLocation(prog, 'u_res')
  const uDoc = gl.getUniformLocation(prog, 'u_doc')

  const resize = () => {
    const w = Math.max(1, Math.floor(window.innerWidth))
    const h = Math.max(1, Math.floor(window.innerHeight))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    gl.viewport(0, 0, canvas.width, canvas.height)
  }
  resize()
  window.addEventListener('resize', resize)

  let raf = 0
  let docBlend = activeMode
  const start = performance.now()

  const drawFrame = (now: number) => {
    docBlend += (activeMode - docBlend) * 0.1
    const elapsed = prefersReduced ? 3.2 : (now - start) * 0.001
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
    gl.uniform1f(uTime, elapsed)
    gl.uniform2f(uRes, canvas.width, canvas.height)
    gl.uniform1f(uDoc, docBlend)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }

  const render = (now: number) => {
    drawFrame(now)
    if (!prefersReduced) {
      raf = requestAnimationFrame(render)
    }
  }

  drawFrame(performance.now())
  if (!prefersReduced) {
    raf = requestAnimationFrame(render)
  }

  cleanup = () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
    gl.deleteProgram(prog)
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    gl.deleteBuffer(buf)
  }
})

onUnmounted(() => {
  cleanup?.()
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

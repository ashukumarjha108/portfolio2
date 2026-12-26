// Interactive dot field for the hero, in raw WebGL2 (no library).
// Every pixel finds the nearest dots of a jittered grid, displaced by a slow
// noise flow, pushed away from the pointer (a lens) and lit by click ripples.

export type FieldHandle = {
  destroy(): void
  setTheme(theme: 'dark' | 'light'): void
}

type Options = { reducedMotion: boolean; theme: 'dark' | 'light' }

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`

const FRAG = `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uDpr;
uniform vec2 uMouse;
uniform float uHover;
uniform vec3 uDot;
uniform vec3 uAccent;
uniform vec4 uRip[4];

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float s = 26.0 * uDpr;
  vec2 cell = floor(frag / s);
  float t = uTime * 0.05;
  float bestA = 0.0;
  vec3 bestC = uDot;

  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 id = cell + vec2(float(i), float(j));
      vec2 c = (id + 0.5) * s;
      vec2 q = c / (uDpr * 380.0);
      vec2 flow = vec2(noise(q + vec2(t, 0.0)), noise(q + vec2(4.7, t))) - 0.5;
      vec2 pos = c + flow * s * 0.62;

      vec2 d = pos - uMouse;
      float r = length(d);
      float R = 170.0 * uDpr;
      float lens = exp(-(r * r) / (2.0 * R * R)) * uHover;
      pos += (r > 0.001 ? d / r : vec2(0.0)) * lens * s * 0.85;

      float rip = 0.0;
      for (int k = 0; k < 4; k++) {
        vec4 rp = uRip[k];
        if (rp.w < 0.5) continue;
        float age = uTime - rp.z;
        float front = age * 560.0 * uDpr;
        float dist = length(c - rp.xy);
        float w = 30.0 * uDpr;
        rip += exp(-pow((dist - front) / w, 2.0)) * exp(-age * 1.4);
      }

      float h = hash(id);
      float twinkle = step(0.986, h) * (0.5 + 0.5 * sin(uTime * 1.1 + h * 40.0));
      float heat = clamp(lens * 1.25 + rip * 1.6 + twinkle * 0.55, 0.0, 1.0);

      float radius = (1.25 + 1.3 * lens + 1.7 * min(rip, 1.0)) * uDpr;
      float dd = length(frag - pos);
      float a = 1.0 - smoothstep(radius - 0.9 * uDpr, radius + 0.35 * uDpr, dd);
      a *= 0.62 + 0.38 * heat;
      if (a > bestA) {
        bestA = a;
        bestC = mix(uDot, uAccent, heat);
      }
    }
  }

  vec2 uv = frag / uRes;
  float fade = smoothstep(0.02, 0.6, uv.y) * (0.45 + 0.55 * smoothstep(0.05, 0.95, uv.x));
  float alpha = bestA * mix(0.22, 1.0, fade);
  outColor = vec4(bestC * alpha, alpha);
}`

const COLORS = {
  dark: { dot: [0.42, 0.42, 0.46], accent: [1.0, 0.353, 0.122] },
  light: { dot: [0.58, 0.56, 0.52], accent: [0.77, 0.243, 0.043] },
} as const

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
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

export function createField(canvas: HTMLCanvasElement, opts: Options): FieldHandle | null {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: true,
    premultipliedAlpha: true,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  })
  if (!gl) return null

  const vs = compile(gl, gl.VERTEX_SHADER, VERT)
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null
  const prog = gl.createProgram()
  if (!prog) return null
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)

  // one triangle that covers the screen
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'aPos')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const u = (name: string) => gl.getUniformLocation(prog, name)
  const uRes = u('uRes')
  const uTime = u('uTime')
  const uDpr = u('uDpr')
  const uMouse = u('uMouse')
  const uHover = u('uHover')
  const uDot = u('uDot')
  const uAccent = u('uAccent')
  const uRip = u('uRip')

  const coarse = window.matchMedia('(pointer: coarse)').matches
  const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 1.6)
  let w = 1
  let h = 1
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 }
  let hover = 0
  let hoverTarget = 0
  let lastPointer = -1e9
  const ripples = new Float32Array(16)
  let nextRipple = 0
  let raf = 0
  let visible = true
  let running = false
  const t0 = performance.now()
  const now = () => (performance.now() - t0) / 1000

  const setColors = (theme: 'dark' | 'light') => {
    const c = COLORS[theme]
    gl.uniform3f(uDot, c.dot[0], c.dot[1], c.dot[2])
    gl.uniform3f(uAccent, c.accent[0], c.accent[1], c.accent[2])
  }
  setColors(opts.theme)

  const resize = () => {
    const r = canvas.getBoundingClientRect()
    w = Math.max(1, Math.round(r.width * dpr))
    h = Math.max(1, Math.round(r.height * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
    gl.uniform2f(uRes, w, h)
    gl.uniform1f(uDpr, dpr)
    if (opts.reducedMotion) {
      // one still frame with the accent focal point in place
      idleTarget(0)
      mouse.x = mouse.tx
      mouse.y = mouse.ty
      hover = hoverTarget
    }
    if (!running) draw(opts.reducedMotion ? 0 : now())
  }

  const draw = (time: number) => {
    gl.uniform1f(uTime, time)
    gl.uniform2f(uMouse, mouse.x, mouse.y)
    gl.uniform1f(uHover, hover)
    gl.uniform4fv(uRip, ripples)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  let last = 0
  const frame = (ms: number) => {
    raf = 0
    if (!visible || document.hidden) {
      running = false
      return
    }
    // ~60fps on desktop, ~30fps on touch devices
    if (coarse && ms - last < 32) {
      raf = requestAnimationFrame(frame)
      return
    }
    last = ms
    if (ms - lastPointer > 2500) idleTarget(now())
    mouse.x += (mouse.tx - mouse.x) * 0.12
    mouse.y += (mouse.ty - mouse.y) * 0.12
    hover += (hoverTarget - hover) * 0.06
    const t = now()
    for (let k = 0; k < 4; k++) if (ripples[k * 4 + 3] > 0 && t - ripples[k * 4 + 2] > 3) ripples[k * 4 + 3] = 0
    draw(t)
    raf = requestAnimationFrame(frame)
  }

  function idleTarget(t: number) {
    mouse.tx = w * (0.74 + 0.1 * Math.sin(t * 0.31))
    mouse.ty = h * (0.6 + 0.12 * Math.sin(t * 0.23 + 1.0))
    hoverTarget = 0.6
  }

  const start = () => {
    if (opts.reducedMotion || running) return
    running = true
    raf = requestAnimationFrame(frame)
  }

  // the canvas wrapper ignores pointer events, so listen on the whole hero section
  const host: HTMLElement = canvas.closest('section') ?? canvas
  const toLocal = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    return { x: (e.clientX - r.left) * dpr, y: (r.bottom - e.clientY) * dpr }
  }
  const onMove = (e: PointerEvent) => {
    const p = toLocal(e)
    if (mouse.tx < -9000) {
      mouse.x = p.x
      mouse.y = p.y
    }
    mouse.tx = p.x
    mouse.ty = p.y
    hoverTarget = 1
    lastPointer = performance.now()
  }
  const onLeave = () => {
    hoverTarget = 0
    lastPointer = performance.now()
  }
  const onDown = (e: PointerEvent) => {
    const target = e.target as HTMLElement | null
    if (target?.closest('a, button, input, [role="dialog"]')) return
    const p = toLocal(e)
    const k = nextRipple++ % 4
    ripples.set([p.x, p.y, now(), 1], k * 4)
    start()
  }

  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true
    if (visible) start()
  })
  io.observe(canvas)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const onVis = () => {
    if (!document.hidden) start()
  }
  document.addEventListener('visibilitychange', onVis)
  if (!opts.reducedMotion) {
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    host.addEventListener('pointerdown', onDown)
  }

  resize()
  draw(0)
  start()

  return {
    destroy() {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      host.removeEventListener('pointerdown', onDown)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
    setTheme(theme) {
      setColors(theme)
      if (!running) draw(opts.reducedMotion ? 0 : now())
    },
  }
}

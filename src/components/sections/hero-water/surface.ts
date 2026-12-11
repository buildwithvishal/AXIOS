import { waterVertex, waterStep, waterComposite } from "./shaders";

const SIZE = 192;
const STEP = 1000 / 60;
type Drop = [number, number, number];
type Uniforms = Record<string, WebGLUniformLocation | null>;

export function createWaterSurface(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return null;

  const resources: (() => void)[] = [];
  const fail = () => resources.splice(0).reverse().forEach((release) => release());
  function program(fragment: string, keys: string[]) {
    const g = gl!;
    const p = g.createProgram();
    if (!p) throw new Error("Cannot allocate Water program");
    resources.push(() => g.deleteProgram(p));
    for (const [type, source] of [[g.VERTEX_SHADER, waterVertex], [g.FRAGMENT_SHADER, fragment]] as const) {
      const shader = g.createShader(type);
      if (!shader) throw new Error("Cannot allocate Water shader");
      resources.push(() => g.deleteShader(shader));
      g.shaderSource(shader, source);
      g.compileShader(shader);
      if (!g.getShaderParameter(shader, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(shader) ?? "Water compile failed");
      g.attachShader(p, shader);
    }
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) ?? "Water link failed");
    return { p, u: Object.fromEntries(keys.map((key) => [key, g.getUniformLocation(p, key)])) as Uniforms };
  }

  try {
    const sim = program(waterStep, ["uState", "uTexel", "uDrop"]);
    const surface = program(waterComposite, ["uState", "uSimTexel", "uAspect", "uImage", "uTime", "uActivity", "uPointer"]);
    const vao = gl.createVertexArray();
    if (!vao) throw new Error("Cannot allocate Water triangle");
    resources.push(() => gl.deleteVertexArray(vao));
    gl.bindVertexArray(vao);

    function texture(filter: number) {
      const g = gl!;
      const t = g.createTexture();
      if (!t) throw new Error("Cannot allocate Water texture");
      resources.push(() => g.deleteTexture(t));
      g.bindTexture(g.TEXTURE_2D, t);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, filter);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, filter);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      return t;
    }

    const state = [0, 1].map(() => {
      const tex = texture(gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, SIZE, SIZE, 0, gl.RG, gl.HALF_FLOAT, null);
      const frame = gl.createFramebuffer();
      if (!frame) throw new Error("Cannot allocate Water framebuffer");
      resources.push(() => gl.deleteFramebuffer(frame));
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("Floating-point Water framebuffer is unavailable");
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, frame };
    });

    const mark = texture(gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

    let read = 0;
    let aspect = 1;
    let raf = 0;
    let last = 0;
    let debt = 0;
    let expires = 0;
    let visible = true;
    let focus: [number, number] = [.5, .66];
    const queue: Drop[] = [];

    function draw(t: number, activity: number) {
      const g = gl!;
      g.bindFramebuffer(g.FRAMEBUFFER, null);
      g.viewport(0, 0, canvas.width, canvas.height);
      g.useProgram(surface.p);
      g.activeTexture(g.TEXTURE0);
      g.bindTexture(g.TEXTURE_2D, state[read].tex);
      g.uniform1i(surface.u.uState, 0);
      g.activeTexture(g.TEXTURE1);
      g.bindTexture(g.TEXTURE_2D, mark);
      g.uniform1i(surface.u.uImage, 1);
      g.uniform2f(surface.u.uSimTexel, 1 / SIZE, 1 / SIZE);
      g.uniform1f(surface.u.uAspect, aspect);
      g.uniform1f(surface.u.uTime, t);
      g.uniform1f(surface.u.uActivity, activity);
      g.uniform2f(surface.u.uPointer, ...focus);
      g.drawArrays(g.TRIANGLES, 0, 3);
    }

    function step() {
      const g = gl!;
      const write = 1 - read;
      g.bindFramebuffer(g.FRAMEBUFFER, state[write].frame);
      g.viewport(0, 0, SIZE, SIZE);
      g.useProgram(sim.p);
      g.activeTexture(g.TEXTURE0);
      g.bindTexture(g.TEXTURE_2D, state[read].tex);
      g.uniform1i(sim.u.uState, 0);
      g.uniform2f(sim.u.uTexel, 1 / SIZE, 1 / SIZE);
      const [x, y, strength] = queue.shift() ?? [.5, .5, 0];
      const divisor = Math.max(aspect, 1);
      g.uniform3f(sim.u.uDrop, .5 +(x-.5)*aspect/divisor, .5 +(y-.5)/divisor, strength);
      g.drawArrays(g.TRIANGLES, 0, 3);
      read = write;
    }

    function tick(now: number) {
      raf = 0;
      if (!visible || document.hidden || gl!.isContextLost()) return;
      debt += last ? Math.min(now - last, STEP * 3) : STEP;
      last = now;
      while (debt >= STEP) { step(); debt -= STEP; }
      draw(now / 1000, Math.max(0, Math.min(1, (expires - now) / 550)));
      if (now < expires) raf = requestAnimationFrame(tick);
      else { last = 0; debt = 0; }
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height || gl!.isContextLost()) return;
      const scale = Math.min(window.devicePixelRatio || 1, 1.2, 1160 / Math.max(rect.width, rect.height));
      const width = Math.max(1, Math.round(rect.width * scale));
      const height = Math.max(1, Math.round(rect.height * scale));
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      aspect = width / height;
      draw(performance.now() / 1000, 0);
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; last = 0; debt = 0; queue.length = 0; }
    resize();
    return {
      resize,
      setVisible(next: boolean) { visible = next; if (!next) { stop(); if (!gl!.isContextLost()) draw(performance.now() / 1000, 0); } },
      drop(x: number, y: number, strength: number) {
        if (!visible || document.hidden || gl!.isContextLost()) return;
        focus = [x, y];
        if (queue.length < 4) queue.push([x, y, strength]);
        expires = performance.now() + 2250;
        if (!raf) raf = requestAnimationFrame(tick);
      },
      destroy() { stop(); fail(); },
    };
  } catch {
    fail();
    return null;
  }
}

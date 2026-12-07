// `view: construction` The sheet's CSS draws the
// construction (0–3.3s); this script runs the night sequence (n1 → n3 on the view root) and
// the WebGL god-rays that search counter-clockwise, then lock onto the cursor.
// Wired per page on `nav`; everything it starts is torn down through window.addCleanup.

// Timeline (seconds), after the construction animation ends at 3.3s.
const T = { night: 4.0, logo: 4.8, rays: 5.9 };
const SEARCH_SPEED = 0.55; // rad/s, counter-clockwise on screen

const MARK_PATHS = [
  "M26.03 20.36A22 22 0 0 0 24.53 63.31",
  "M33.97 63.64A22 22 0 0 0 52 42H30",
  "M44 9C40 2.5 32 4 31 14L29 70C28 80 20 81.5 16 75",
];
const MARK_DOTS: [number, number, number][] = [
  [44, 9, 4.4],
  [16, 75, 4.4],
  [30, 42, 5.2],
];

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FRAG = `
  precision highp float;
  uniform sampler2D uMask;
  uniform vec2  uRes;
  uniform vec2  uLight;      // light position, uv (y up)
  uniform float uTime;
  uniform float uGain;
  uniform vec2  uCenter;     // logo centre, canvas px
  uniform float uSpan;       // logo size, canvas px
  const int N = 72;

  float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

  void main(){
    vec2 uv = gl_FragCoord.xy / uRes;
    float frame = floor(uTime * 24.0);
    // per-pixel jitter: removes banding and gives the sand-grain texture
    float j = hash(gl_FragCoord.xy + frame * 17.31);
    vec2 delta = (uv - uLight) / float(N);
    vec2 c = uv - delta * j;
    float illum = 1.0, acc = 0.0;
    for (int i = 0; i < N; i++) {
      acc += texture2D(uMask, c).r * illum;
      illum *= 0.986;
      c -= delta;
    }
    float v = acc / float(N);
    // inverse-square-ish bloom close to the source silhouette
    float near = texture2D(uMask, uv).g;
    float d = distance(gl_FragCoord.xy, uCenter) / uSpan;
    float fall = 0.18 + 0.82 * exp(-d * 0.5);   // shafts thin out with distance
    v = v * 3.9 * fall + near * 0.5;
    v = 1.0 - exp(-v * 1.35);                 // soft tone map
    float grain = hash(gl_FragCoord.yx * 1.37 + frame * 3.1);
    v *= 0.72 + 0.56 * grain;                 // film grain inside the beams
    v *= uGain;
    gl_FragColor = vec4(vec3(v * 0.96, v * 0.955, v * 0.94), 1.0);
  }`;

type Rays = {
  gl: WebGLRenderingContext;
  prog: WebGLProgram;
  tex: WebGLTexture;
  u: Record<"res" | "light" | "time" | "gain" | "center" | "span", WebGLUniformLocation | null>;
};

function initRays(canvas: HTMLCanvasElement): Rays | null {
  const gl = canvas.getContext("webgl", {
    premultipliedAlpha: false,
    antialias: false,
    alpha: false,
  });
  if (!gl) return null;
  try {
    const shader = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    const at = (name: string) => gl.getUniformLocation(prog, name);
    return {
      gl,
      prog,
      tex,
      u: {
        res: at("uRes"),
        light: at("uLight"),
        time: at("uTime"),
        gain: at("uGain"),
        center: at("uCenter"),
        span: at("uSpan"),
      },
    };
  } catch (e) {
    console.warn(e);
    return null;
  }
}

const shortest = (a: number, b: number) => {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
};

document.addEventListener("nav", () => {
  const root = document.querySelector<HTMLElement>("[data-gs-construction]");
  const slot = root?.querySelector<HTMLElement>(".gs-lum-sheet-slot");
  const canvas = root?.querySelector<HTMLCanvasElement>(".gs-lum-rays");
  if (!root || !slot || !canvas) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sheetSource = slot.innerHTML;
  const rays = initRays(canvas);
  const mask = document.createElement("canvas");
  const mctx = mask.getContext("2d")!;
  const marks = MARK_PATHS.map((d) => new Path2D(d));

  let timers: number[] = [];
  let raf = 0;

  // Logo geometry on screen (CSS px), relative to the view.
  let W = 0;
  let H = 0;
  let center = { x: 0, y: 0 };
  let logoPx = 100;

  function layout() {
    const rect = root!.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas!.width = Math.round(W * scale);
    canvas!.height = Math.round(H * scale);
    const fill = root!.querySelector<SVGGraphicsElement>("#gs-lum-fill");
    const m = fill?.getScreenCTM();
    if (!m) return;
    center = {
      x: m.a * 30 + m.c * 42 + m.e - rect.left,
      y: m.b * 30 + m.d * 42 + m.f - rect.top,
    };
    logoPx = 72 * Math.hypot(m.a, m.b);
    if (!rays) return;

    // Mask texture: red = sharp silhouette (ray source), green = soft halo.
    const ms = 0.5;
    mask.width = Math.round(W * ms);
    mask.height = Math.round(H * ms);
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    mctx.fillStyle = "#000";
    mctx.fillRect(0, 0, mask.width, mask.height);
    const drawMark = (color: string) => {
      mctx.setTransform(
        m.a * ms,
        m.b * ms,
        m.c * ms,
        m.d * ms,
        (m.e - rect.left) * ms,
        (m.f - rect.top) * ms,
      );
      mctx.strokeStyle = color;
      mctx.fillStyle = color;
      mctx.lineWidth = 3.1;
      mctx.lineCap = "butt";
      mctx.lineJoin = "miter";
      marks.forEach((p) => mctx.stroke(p));
      for (const [x, y, r] of MARK_DOTS) {
        mctx.beginPath();
        mctx.arc(x, y, r, 0, Math.PI * 2);
        mctx.fill();
      }
      mctx.setTransform(1, 0, 0, 1, 0, 0);
    };
    mctx.globalCompositeOperation = "lighter";
    mctx.filter = `blur(${Math.max(4, logoPx * ms * 0.09)}px)`;
    drawMark("#00ff00");
    mctx.filter = "none";
    drawMark("#ff0000");
    mctx.globalCompositeOperation = "source-over";
    const { gl, tex } = rays;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
    gl.viewport(0, 0, canvas!.width, canvas!.height);
  }

  // Aim: search counter-clockwise, then lock onto the cursor once the rays are live.
  const aim = {
    ang: Math.PI * 0.25,
    rad: 0.32,
    locked: false,
    cursor: null as { x: number; y: number } | null,
  };

  const onMove = (e: PointerEvent) => {
    if (!root.classList.contains("n3")) return;
    const rect = root.getBoundingClientRect();
    aim.cursor = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    aim.locked = true;
  };
  const onLeave = () => {
    aim.locked = false;
  };

  let gain = 0;
  let last = performance.now();
  let t0 = performance.now();
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const target = root!.classList.contains("n3") ? 1 : 0;
    gain += (target - gain) * (1 - Math.exp(-dt * (target ? 1.3 : 6)));

    if (rays && gain > 0.002) {
      const minDim = Math.min(W, H);
      if (aim.locked && aim.cursor) {
        // Angle measured y-up, so counter-clockwise on screen is positive.
        const dx = aim.cursor.x - center.x;
        const dy = center.y - aim.cursor.y;
        const ta = Math.atan2(dy, dx);
        const tr = Math.min(1, Math.hypot(dx, dy) / (0.6 * minDim));
        const k = 1 - Math.exp(-dt * (reduced ? 20 : 5.5));
        aim.ang += shortest(aim.ang, ta) * k;
        aim.rad += (tr - aim.rad) * k;
      } else if (!reduced) {
        // Searching: a slow counter-clockwise sweep that hesitates, like a lamp scanning.
        const t = (now - t0) / 1000;
        aim.ang += SEARCH_SPEED * (0.75 + 0.45 * Math.sin(t * 1.3)) * dt;
        aim.rad += (0.45 + 0.2 * Math.sin(t * 0.7) - aim.rad) * (1 - Math.exp(-dt * 1.5));
      }
      // The light sits behind the mark, opposite the aim point, so the shafts are
      // thrown through the silhouette toward the aim (and toward the viewer).
      const D = logoPx * (0.32 + 1.15 * aim.rad);
      const lx = center.x - Math.cos(aim.ang) * D;
      const ly = center.y + Math.sin(aim.ang) * D;
      const { gl, prog, u } = rays;
      const px = canvas!.width / W;
      gl.useProgram(prog);
      gl.uniform2f(u.res, canvas!.width, canvas!.height);
      gl.uniform2f(u.light, lx / W, 1 - ly / H);
      gl.uniform1f(u.time, (now - t0) / 1000);
      gl.uniform1f(u.gain, gain);
      gl.uniform2f(u.center, center.x * px, (H - center.y) * px);
      gl.uniform1f(u.span, logoPx * px);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    raf = requestAnimationFrame(frame);
  }

  function run() {
    timers.forEach(clearTimeout);
    timers = [];
    root!.classList.remove("n1", "n2", "n3");
    aim.locked = false;
    aim.cursor = null;
    aim.ang = Math.PI * 0.25;
    aim.rad = 0.32;
    // Re-insert the sheet so its CSS animations restart.
    slot!.innerHTML = sheetSource;
    requestAnimationFrame(layout);
    const at = (s: number, fn: () => void) =>
      timers.push(window.setTimeout(fn, (reduced ? 0.2 : s) * 1000));
    at(T.night, () => root!.classList.add("n1"));
    at(T.logo, () => root!.classList.add("n2"));
    at(T.rays, () => {
      layout();
      root!.classList.add("n3");
      t0 = performance.now();
    });
  }

  // Back goes to the last visited page; with no history to return to, its href goes home.
  const back = root.querySelector<HTMLAnchorElement>(".gs-lum-back");
  const goBack = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (window.history.length <= 1) return;
    // The SPA router routes any local link click on window and ignores defaultPrevented,
    // so stop the click here or it navigates to the href right after going back.
    e.preventDefault();
    e.stopPropagation();
    window.history.back();
  };
  const replay = root.querySelector<HTMLButtonElement>(".gs-lum-replay");
  window.addEventListener("resize", layout);
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  replay?.addEventListener("click", run);
  back?.addEventListener("click", goBack);

  layout();
  run();
  raf = requestAnimationFrame(frame);

  window.addCleanup?.(() => {
    timers.forEach(clearTimeout);
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", layout);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onMove);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    replay?.removeEventListener("click", run);
    back?.removeEventListener("click", goBack);
    rays?.gl.getExtension("WEBGL_lose_context")?.loseContext();
  });
});

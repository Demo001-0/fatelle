/* js/features/ribbon3d.js — a silk ribbon tied in a knot, in real 3D, under "New arrivals" (home page).
   Raw WebGL, no library (same approach as silk3d.js). The ribbon follows a trefoil-knot path; its frame is parallel-transported along
   the path (so it never flips), twisted twice so the two faces show: pink outside, sand inside. It sways a little, catches light like satin,
   and can be dragged / flicked / turned with the arrow keys. Rotates slowly on its own.
   It is also a colour picker: one dot per colour that really has products in the shop (SHELF / COLORS from js/core/config.js + catalog.js);
   tapping a dot turns the ribbon that colour and shows a pill that opens shop.html?color=<key>. Tap the same dot again to go back to the brand pink + sand.
   - renders only while on screen and while the tab is visible
   - reduced motion: no self-movement, it only redraws when the visitor turns it
   - no WebGL: the whole section removes itself
   Markup: section#ribbon in pages/home.html · styles: css/components/ribbon.css */
(function () {
  const sec = document.getElementById("ribbon");
  if (!sec) return;
  const stage = sec.querySelector(".rb-stage"), cv = sec.querySelector(".rb-cv");
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width:820px)").matches;
  const N = small ? 220 : 340, M = 12;           /* samples along the path, across the width */
  const TWIST = 2;                               /* full turns of the ribbon around its own path (an integer, so the loop closes) */
  const SC = .31, CAM = 3.35;

  /* ---------- tiny vector / matrix helpers ---------- */
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const rotX = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const rotY = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; };
  const trans = z => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, z, 1]);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- shaders ---------- */
  const VS = `
  attribute vec3 aP; attribute vec3 aN; attribute vec2 aUV;
  uniform mat4 uMVP, uRot; uniform vec3 uEye;
  varying vec3 vN, vV; varying vec2 vUV;
  void main(){
    vec4 w = uRot * vec4(aP, 1.);
    vN = (uRot * vec4(aN, 0.)).xyz; vV = uEye - w.xyz; vUV = aUV;
    gl_Position = uMVP * vec4(aP, 1.);
  }`;
  const FS = `
  precision mediump float;
  varying vec3 vN, vV; varying vec2 vUV;
  uniform vec3 uFront, uFrontDeep, uBack, uBackDeep, uSheen;
  uniform float uAmb, uT;
  void main(){
    vec3 N = normalize(vN), V = normalize(vV);
    float facing = dot(N, V);
    bool front = facing >= 0.;
    if (!front) N = -N;
    float along = .5 + .5 * sin(vUV.x * 6.28318 * 3. + uT * .35);              /* slow colour drift along the ribbon */
    vec3 base = front ? mix(uFront, uFrontDeep, along * .75) : mix(uBack, uBackDeep, along * .6);
    vec3 L1 = normalize(vec3(-.45, .75, .62)), L2 = normalize(vec3(.7, -.25, .4));
    float d1 = dot(N, L1) * .5 + .5, d2 = max(dot(N, L2), 0.);
    vec3 col = base * (uAmb + (1. - uAmb) * (.62 * d1 * d1 + .22 * d2));
    vec3 H = normalize(L1 + V);
    float sp = pow(max(dot(N, H), 0.), 34.) * .55 + pow(max(dot(N, H), 0.), 6.) * .10;
    float rim = pow(1. - abs(facing), 2.6) * .30;
    col += uSheen * (sp + rim);
    float edge = smoothstep(1., .82, abs(vUV.y * 2. - 1.));                      /* the very edge of the ribbon is a touch darker */
    col *= .86 + .14 * edge;
    gl_FragColor = vec4(col, 1.);
  }`;

  /* ---------- geometry (rebuilt every frame on the CPU: a few thousand vertices) ---------- */
  const VN = (N + 1) * M, STRIDE = 8;
  const verts = new Float32Array(VN * STRIDE);
  const idx = new Uint16Array(N * (M - 1) * 6);
  { let k = 0; for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + M, c = a + 1, d = b + 1; idx[k++] = a; idx[k++] = b; idx[k++] = c; idx[k++] = c; idx[k++] = b; idx[k++] = d; } }
  const P = [], T = [], Nn = [];
  for (let i = 0; i < N; i++) { P.push([0, 0, 0]); T.push([0, 0, 0]); Nn.push([0, 0, 0]); }

  function build(t) {
    for (let i = 0; i < N; i++) {                                                  /* the path: a trefoil knot that breathes a little */
      const u = i / N * Math.PI * 2;
      P[i] = [(Math.sin(u) + 2 * Math.sin(2 * u) + .16 * Math.sin(3 * u + t * .7)) * SC,
              (Math.cos(u) - 2 * Math.cos(2 * u) + .16 * Math.cos(2 * u + t * .6)) * SC,
              (-Math.sin(3 * u) + .22 * Math.sin(2 * u + t * .5)) * SC * 1.15];
    }
    for (let i = 0; i < N; i++) { const a = P[(i + 1) % N], b = P[(i + N - 1) % N]; T[i] = nrm([a[0] - b[0], a[1] - b[1], a[2] - b[2]]); }
    /* parallel transport of a normal along the path … */
    let n = nrm(cross(T[0], Math.abs(T[0][1]) < .9 ? [0, 1, 0] : [1, 0, 0]));
    const n0 = n; Nn[0] = n;
    for (let i = 1; i <= N; i++) {
      const Ti = T[i % N], k = dot(n, Ti);
      n = nrm([n[0] - Ti[0] * k, n[1] - Ti[1] * k, n[2] - Ti[2] * k]);
      if (i < N) Nn[i] = n;
    }
    /* … then spread the leftover angle (holonomy) over the whole loop, so the ribbon closes without a kink */
    const hol = Math.atan2(dot(cross(n0, n), T[0]), dot(n0, n));
    for (let i = 0; i < N; i++) {
      const f = i / N, Ti = T[i], ni = Nn[i], bi = cross(Ti, ni);
      const phi = -hol * f + Math.PI * 2 * TWIST * f + t * .22;
      const c = Math.cos(phi), s = Math.sin(phi);
      const w = [ni[0] * c + bi[0] * s, ni[1] * c + bi[1] * s, ni[2] * c + bi[2] * s];    /* across the ribbon */
      const m = [-ni[0] * s + bi[0] * c, -ni[1] * s + bi[1] * c, -ni[2] * s + bi[2] * c]; /* face normal */
      const u = f * Math.PI * 2, wd = .2 * (1 + .16 * Math.sin(u * 3 + t * .5));
      for (let j = 0; j < M; j++) {
        const v = j / (M - 1) * 2 - 1;
        const rip = Math.sin(u * 17 + t * 1.5 + v * 1.7) * .018 * (.4 + .6 * Math.abs(v));  /* soft ripples in the cloth */
        const cup = (v * v - .33) * .045;                                                   /* slight cup across the width */
        const px = P[i][0] + w[0] * v * wd + m[0] * (rip + cup);
        const py = P[i][1] + w[1] * v * wd + m[1] * (rip + cup);
        const pz = P[i][2] + w[2] * v * wd + m[2] * (rip + cup);
        const tilt = v * .55 + Math.cos(u * 17 + t * 1.5 + v * 1.7) * .22;                  /* normal leans with the ripple + cup */
        const nx = m[0] - w[0] * tilt, ny = m[1] - w[1] * tilt, nz = m[2] - w[2] * tilt, nl = Math.hypot(nx, ny, nz) || 1;
        const o = (i * M + j) * STRIDE;
        verts[o] = px; verts[o + 1] = py; verts[o + 2] = pz; verts[o + 3] = nx / nl; verts[o + 4] = ny / nl; verts[o + 5] = nz / nl; verts[o + 6] = f; verts[o + 7] = (v + 1) / 2;
      }
    }
    verts.copyWithin(N * M * STRIDE, 0, M * STRIDE);                               /* last column = first column (closed loop) */
    for (let j = 0; j < M; j++) verts[(N * M + j) * STRIDE + 6] = 1;
  }

  /* ---------- WebGL setup ---------- */
  let gl, prog, buf, ibuf, U = {}, ok = false;
  const DARK = () => document.documentElement.dataset.theme === "dark";
  function init() {
    gl = cv.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
    if (!gl) return false;
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = mk(gl.VERTEX_SHADER, VS), fs = mk(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return false;
    prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW);
    ibuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    [["aP", 3, 0], ["aN", 3, 3], ["aUV", 2, 6]].forEach(([n, sz, off]) => { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, sz, gl.FLOAT, false, STRIDE * 4, off * 4); });
    ["uMVP", "uRot", "uEye", "uFront", "uFrontDeep", "uBack", "uBackDeep", "uSheen", "uAmb", "uT"].forEach(n => U[n] = gl.getUniformLocation(prog, n));
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
    gl.uniform3f(U.uEye, 0, 0, CAM);
    theme();
    return ok = true;
  }
  /* ---------- palette: brand pink + sand by default, or the colour picked below ---------- */
  const hex = h => { h = h.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const lum = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  const BRAND = [[.965, .675, .769], [.86, .46, .60], [.89, .765, .585], [.74, .60, .43]];   /* front, front deep, back, back deep */
  function paletteFor(key) {
    let c = hex(colorHex(key)); if (lum(c) < .12) c = mix(c, hex("#f1eee5"), .16);
    const light = lum(c) > .55; if (light) c = c.map(v => Math.min(1, v * 1.14));      /* pale colours need a little more light, or they read grey */
    const back = light ? mix(c, hex("#5a4a3a"), .38) : mix(c, hex("#f1eee5"), .5);
    return [c, mix(c, [0, 0, 0], .2), back, mix(back, [0, 0, 0], .18)];
  }
  let cur = BRAND.map(c => c.slice()), tgt = BRAND.map(c => c.slice());
  function sendColors() {
    if (!gl) return; gl.useProgram(prog);
    gl.uniform3fv(U.uFront, cur[0]); gl.uniform3fv(U.uFrontDeep, cur[1]); gl.uniform3fv(U.uBack, cur[2]); gl.uniform3fv(U.uBackDeep, cur[3]);
    dirty = true;
  }
  function fade(dt) {                                                               /* ease the colours towards the target */
    let moving = false; const k = RM ? 1 : Math.min(1, dt * 5);
    for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) { const d = tgt[a][b] - cur[a][b]; if (Math.abs(d) > .002) { cur[a][b] += d * k; moving = true; } else cur[a][b] = tgt[a][b]; }
    if (moving || RM) sendColors();
  }
  /* brand palette: pink outside, sand inside, cream sheen (a little calmer in the dark theme) */
  function theme() {
    if (!gl) return;
    gl.useProgram(prog);
    gl.uniform3f(U.uSheen, .99, .95, .90);
    gl.uniform1f(U.uAmb, DARK() ? .5 : .62);
    sendColors();
  }

  /* ---------- state + interaction ---------- */
  let yaw = .5, pitch = .38, vy = 0, vp = 0, drag = null, hoverY = 0, tt = 0, vis = false, dirty = true, last = performance.now(), W = 0, H = 0;
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2), w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    W = Math.round(w * dpr); H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    dirty = true;
  }
  function draw() {
    if (!ok || !W) return;
    gl.viewport(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    build(tt);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts);
    const R = mul(rotX(pitch), rotY(yaw)), MVP = mul(persp(.66, W / H, .1, 20), mul(trans(-CAM), R));
    gl.uniformMatrix4fv(U.uMVP, false, MVP); gl.uniformMatrix4fv(U.uRot, false, R); gl.uniform1f(U.uT, tt);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    dirty = false;
  }
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (vis && !document.hidden) {
      if (!RM) tt += dt;
      fade(dt);
      if (!drag) {
        yaw += vy * dt; pitch = clamp(pitch + vp * dt, -.9, 1.1);
        const k = Math.pow(.04, dt); vy *= k; vp *= k;
        if (!RM && Math.abs(vy) < .25) yaw += .2 * dt;                               /* slow self-rotation */
        if (!RM && hoverY !== 0) pitch += (.38 + hoverY * .22 - pitch) * Math.min(1, dt * 2);
        if (Math.abs(vy) > .01 || Math.abs(vp) > .01) dirty = true;
      }
      if (!RM || dirty) draw();
    }
    requestAnimationFrame(frame);
  }

  stage.addEventListener("pointerdown", e => {
    drag = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
    vy = vp = 0; stage.classList.add("drag");
    try { stage.setPointerCapture(e.pointerId); } catch (_) {}
  });
  stage.addEventListener("pointermove", e => {
    if (drag) {
      const now = performance.now(), dx = e.clientX - drag.x, dy = e.clientY - drag.y, dts = Math.max(.008, (now - drag.t) / 1000);
      yaw += dx * .0075; pitch = clamp(pitch + dy * .005, -.9, 1.1);
      vy = .55 * vy + .45 * (dx * .0075 / dts); vp = .55 * vp + .45 * (dy * .005 / dts);
      vy = clamp(vy, -9, 9); vp = clamp(vp, -4, 4);
      drag.x = e.clientX; drag.y = e.clientY; drag.t = now; dirty = true;
    } else if (e.pointerType === "mouse") {
      const r = stage.getBoundingClientRect(); hoverY = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1) || .001;
    }
  });
  const end = () => { if (!drag) return; if (performance.now() - drag.t > 90) vy = vp = 0; drag = null; stage.classList.remove("drag"); };
  stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
  stage.addEventListener("pointerleave", () => { hoverY = 0; });
  stage.addEventListener("keydown", e => {
    const k = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -1.6], ArrowDown: [0, 1.6] }[e.key];
    if (k) { e.preventDefault(); vy += k[0]; vp += k[1]; dirty = true; }
  });


  /* ---------- colour picker ---------- */
  (function picker() {
    if (typeof SHELF === "undefined" || typeof COLORS === "undefined") return;
    const count = {}; SHELF.forEach(p => new Set(p.colors || []).forEach(k => { if (COLORS[k]) count[k] = (count[k] || 0) + 1; }));
    const keys = Object.keys(COLORS).filter(k => count[k]);                          /* palette order from config.js, only colours with products */
    const box = sec.querySelector(".rb-dots"), go = sec.querySelector(".rb-go");
    if (!keys.length) { sec.querySelector(".rb-pick").remove(); return; }
    box.innerHTML = keys.map(k => `<button type="button" class="rb-dot" style="--c:${colorHex(k)}" data-k="${k}" aria-label="${colorName(k)}" aria-pressed="false"></button>`).join("");
    const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>';
    const pieces = n => n === 1 ? "قطعة واحدة" : n === 2 ? "قطعتان" : n <= 10 ? n + " قطع" : n + " قطعة";
    let on = null;
    box.addEventListener("click", e => {
      const b = e.target.closest(".rb-dot"); if (!b) return;
      const k = b.dataset.k; on = on === k ? null : k;
      box.querySelectorAll(".rb-dot").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.k === on)));
      tgt = (on ? paletteFor(on) : BRAND).map(c => c.slice());
      if (on) { go.hidden = false; go.href = "shop.html?color=" + on; go.innerHTML = `<b>${colorName(on)}</b><i></i><span>${pieces(count[on])}</span>${arrow}`; }
      else go.hidden = true;
      dirty = true;
    });
  })();

  /* ---------- go ---------- */
  if (!init()) { sec.remove(); return; }
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); ok = false; sec.classList.remove("on"); });
  cv.addEventListener("webglcontextrestored", () => { U = {}; if (init()) { resize(); sec.classList.add("on"); } });
  new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  new ResizeObserver(resize).observe(stage); resize();
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { last = performance.now(); dirty = true; } }, { rootMargin: "80px" }).observe(stage);
  draw(); sec.classList.add("on");
  requestAnimationFrame(frame);
})();

/* js/features/silk3d.js — real-time 3D silk cloth behind the hero rail (home page).
   Raw WebGL, no library: a displaced grid mesh, lit in the vertex/fragment shaders, in the brand pinks.
   - drifts slowly on its own, ripples under the mouse / finger, and rolls a little as the page scrolls
   - renders only while the hero is on screen and the tab is visible
   - skipped (the plain pink gradient stays) when WebGL is missing or the visitor asked for reduced motion
   Styles: .rh-silk in css/motion/depth3d.css */
(function () {
  const rh = document.getElementById("rh");
  if (!rh || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const cv = document.createElement("canvas");
  cv.className = "rh-silk"; cv.setAttribute("aria-hidden", "true");
  const gl = cv.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!gl) return;

  const small = matchMedia("(max-width:820px)").matches;
  const COLS = small ? 70 : 120, ROWS = small ? 44 : 72;

  const VS = `
  attribute vec2 aUV;
  uniform float uT, uScroll, uTilt, uDist, uSize;
  uniform vec2 uMouse, uAspect;
  uniform mat4 uProj;
  varying vec3 vN; varying vec2 vUV; varying float vH;
  float height(vec2 p){
    float t = uT;
    float h = sin(p.x*1.55 + t*.42 + sin(p.y*1.2 + t*.28 + uScroll*1.6)*1.25)*.24;
    h += sin(p.y*2.2 - t*.36 + p.x*.75 + uScroll*2.2)*.13;
    h += sin((p.x + p.y)*3.3 + t*.66)*.042;
    vec2 d = p - uMouse;
    h += .26*exp(-dot(d,d)*1.7)*(.7 + .3*sin(t*1.3));
    return h;
  }
  void main(){
    vec2 p = (aUV*2. - 1.) * uAspect * uSize;
    float e = .02;
    float h = height(p), hx = height(p + vec2(e,0.)), hy = height(p + vec2(0.,e));
    vec3 n = normalize(vec3(-(hx-h)/e, -(hy-h)/e, 1.));
    float c = cos(uTilt), s = sin(uTilt);
    vec3 q = vec3(p, h);
    vec3 r = vec3(q.x, q.y*c - q.z*s, q.y*s + q.z*c);
    vN = vec3(n.x, n.y*c - n.z*s, n.y*s + n.z*c);
    vUV = aUV; vH = h;
    gl_Position = uProj * vec4(r.x, r.y, r.z - uDist, 1.);
  }`;

  const FS = `
  precision mediump float;
  varying vec3 vN; varying vec2 vUV; varying float vH;
  void main(){
    vec3 N = normalize(vN);
    if (!gl_FrontFacing) N = -N;
    vec3 L = normalize(vec3(-.45, .55, .72));
    vec3 V = vec3(0., 0., 1.);
    float diff = dot(N, L)*.5 + .5;                      /* half-lambert: soft, never black */
    vec3 deep  = vec3(.90, .60, .71);
    vec3 mid   = vec3(.96, .78, .85);
    vec3 light = vec3(.975, .82, .88);
    vec3 col = mix(deep, mid, smoothstep(.25, .62, diff));
    col = mix(col, light, smoothstep(.65, 1., diff)*.6);
    vec3 H = normalize(L + V);
    float sheen = pow(max(dot(N, H), 0.), 30.)*.07 + pow(max(dot(N, H), 0.), 7.)*.012;
    col += vec3(1., .86, .84)*sheen;                     /* warm champagne highlight */
    col *= .93 + .07*smoothstep(-.35, .35, vH);          /* valleys a touch darker */
    col = min(col, vec3(.97, .84, .89));                     /* never white: the cloth stays pink */
    float a = .9*smoothstep(0., .06, vUV.x)*smoothstep(0., .06, 1.-vUV.x)*smoothstep(0., .06, vUV.y)*smoothstep(0., .06, 1.-vUV.y);
    gl_FragColor = vec4(col*a, a);
  }`;

  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : (console.warn("silk3d:", gl.getShaderInfoLog(s)), null); }
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);

  /* grid: (COLS+1) x (ROWS+1) vertices, two triangles per cell */
  const uv = new Float32Array((COLS + 1) * (ROWS + 1) * 2), idx = new Uint16Array(COLS * ROWS * 6);
  let k = 0; for (let y = 0; y <= ROWS; y++) for (let x = 0; x <= COLS; x++) { uv[k++] = x / COLS; uv[k++] = y / ROWS; }
  k = 0; for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const a = y * (COLS + 1) + x, b = a + 1, c = a + COLS + 1, d = c + 1; idx.set([a, b, c, b, d, c], k); k += 6; }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "aUV"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

  const U = n => gl.getUniformLocation(pr, n), u = { T: U("uT"), S: U("uScroll"), Tilt: U("uTilt"), Dist: U("uDist"), Size: U("uSize"), M: U("uMouse"), A: U("uAspect"), P: U("uProj") };
  gl.uniform1f(u.Tilt, -0.95); gl.uniform1f(u.Dist, 3.4); gl.uniform1f(u.Size, 2.9);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);

  function persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); }

  let w = 0, h = 0;
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5), cw = rh.clientWidth, ch = rh.clientHeight;
    if (!cw || !ch) return;
    w = Math.round(cw * dpr * .9); h = Math.round(ch * dpr * .9);   /* the cloth is soft: slightly under native resolution is invisible and cheaper */
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniformMatrix4fv(u.P, false, persp(0.9, w / h, .1, 40));
    gl.uniform2f(u.A, w / h, 1);
  }

  /* input: smoothed pointer position in cloth coordinates, scroll progress through the hero */
  let mx = 0, my = 0, tx = 0, ty = 0, sc = 0, scT = 0;
  rh.addEventListener("pointermove", e => { const r = rh.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width * 2 - 1) * 2.4 * (w / h); ty = -((e.clientY - r.top) / r.height * 2 - 1) * 2.1; }, { passive: true });
  addEventListener("scroll", () => { scT = Math.min(1, Math.max(0, scrollY / Math.max(1, rh.offsetHeight))); }, { passive: true });

  let on = false, vis = true, raf = 0, last = performance.now(), T = 0;
  function frame(now) {
    raf = 0; if (!on || !vis || document.hidden) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt;
    const F = window.FT_TILT; if (F && F.on) { tx = F.x * 2.4 * (w / h); ty = -F.y * 2.1; }   /* phone: gyroscope / swipe steer the ripple instead of a mouse */
    mx += (tx - mx) * .06; my += (ty - my) * .06; sc += (scT - sc) * .08;
    gl.uniform1f(u.T, T); gl.uniform1f(u.S, sc); gl.uniform2f(u.M, mx, my);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && on && vis && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  rh.insertBefore(cv, rh.firstChild);
  resize();
  if (!w) { addEventListener("load", resize, { once: true }); }
  on = true;
  if ("ResizeObserver" in window) new ResizeObserver(() => { resize(); wake(); }).observe(rh); else addEventListener("resize", resize);
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; wake(); }, { rootMargin: "60px 0px" }).observe(rh);
  document.addEventListener("visibilitychange", wake);
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); on = false; cv.remove(); rh.classList.remove("silk-on"); });
  /* first frame, then fade the canvas in */
  frame(performance.now()); requestAnimationFrame(() => rh.classList.add("silk-on"));
})();

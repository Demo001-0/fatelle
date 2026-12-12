/* js/features/cloth3d.js — "hanging fabric" on the product photo (product page).
   The cut-out photo of a piece is drawn by WebGL on a grid mesh that is pinned at the top (like a garment on a hanger):
   - the hem sways gently on its own, the fabric folds catch light (soft shading + a little sheen)
   - the mouse / a finger blows a gust across the cloth and sends a ripple through it
   Raw WebGL, no library. Only products with `cloth: true` in js/data/products.js, and only for their first photo.
   Safe fallbacks: no WebGL, reduced motion, or a texture the browser refuses (opening the files straight from disk instead of
   from a server) → nothing changes, the normal <img> stays.
   Styles: .wv-canvas / .zoom.wv-on in css/components/product-page.css.
   API: FtCloth.attach(zoomEl, product, viewIndex) — called by js/pages/product.js whenever the main photo changes. */
(function () {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NX = 26, NY = 40;                 /* mesh resolution */
  const PX = .07, PY = .05;               /* room around the piece (fraction of the canvas) so the swaying hem never gets clipped */

  /* shared by both shaders: t = time, en = ripple energy, wind = gust, ms = pointer in piece coordinates (x, y from the top) */
  const COMMON = `uniform float t, en, wind; uniform vec2 ms;
    float pin(vec2 p){ return smoothstep(.0, .3, p.y); }
    float hang(vec2 p){ return p.y * p.y * (1.6 - .6 * p.y); }
    float ht(vec2 p){                                   /* height of the cloth: long folds + the pointer ripple */
      float w = hang(p) * pin(p);
      float f = sin(p.x * 11. + sin(p.y * 2.6 + t * .8) * 1.5 + t * .75) + .45 * sin(p.x * 25. - p.y * 5. + t * 1.15);
      vec2 d = (p - ms) * vec2(1., .8); float r = length(d);
      float rip = sin(r * 32. - t * 8.) * exp(-r * 4.) * en;
      return (f * .03 + rip * .07) * (.15 + w) * pin(p);
    }
    vec2 off(vec2 p){                                   /* sideways sway of the whole sheet: zero at the top, most at the hem */
      float w = hang(p) * pin(p);
      float s = sin(t * 1.15 + p.y * 2.2) * .6 + sin(t * .67 - p.y * 1.1 + 1.3) * .4;
      vec2 d = (p - ms) * vec2(1., .8); float g = exp(-dot(d, d) * 4.);
      return vec2(s * .014 * w + wind * .085 * g * w, -abs(s) * .004 * w);
    }`;
  const VS = "precision highp float;\n" + COMMON + `
    attribute vec2 a; varying vec2 p; uniform vec4 box;
    void main(){ p = a; vec2 q = a + off(a); vec2 c = box.xy + q * box.zw; gl_Position = vec4(c.x * 2. - 1., 1. - c.y * 2., 0., 1.); }`;
  const FS = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n" + COMMON + `
    varying vec2 p; uniform sampler2D tex;
    void main(){
      vec4 c = texture2D(tex, p);
      if (c.a < .003) { gl_FragColor = vec4(0.); return; }
      float e = .004, h = ht(p), hx = ht(p + vec2(e, 0.)), hy = ht(p + vec2(0., e));
      vec3 n = normalize(vec3(-(hx - h) / e * .6, -(hy - h) / e * .6, 1.));
      vec3 L = normalize(vec3(-.5, -.55, .67)), H = normalize(L + vec3(0., 0., 1.));
      float shade = 1. + (dot(n, L) - .67) * 1.7;
      float sheen = pow(max(dot(n, H), 0.), 26.) * .22;
      vec3 rgb = c.rgb * clamp(shade, .72, 1.28) + vec3(sheen) * c.a;
      gl_FragColor = vec4(min(rgb, vec3(c.a)), c.a);
    }`;

  function compile(gl, type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function mount(zoom, img) {
    const cv = document.createElement("canvas"); cv.className = "wv-canvas"; cv.setAttribute("aria-hidden", "true");
    const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) return null;
    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) { return null; }
    gl.useProgram(prog);

    /* texture: the product photo. A browser that treats the page as cross-origin (file://) refuses it → bail out and keep the <img> */
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); } catch (e) { return null; }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    /* grid mesh */
    const pos = new Float32Array((NX + 1) * (NY + 1) * 2), idx = new Uint16Array(NX * NY * 6);
    for (let y = 0, k = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) { pos[k++] = x / NX; pos[k++] = y / NY; }
    for (let y = 0, k = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const i = y * (NX + 1) + x; idx.set([i, i + 1, i + NX + 1, i + 1, i + NX + 2, i + NX + 1], k); k += 6;
    }
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(prog, n);
    const uT = U("t"), uEn = U("en"), uWind = U("wind"), uMs = U("ms"), uBox = U("box");
    gl.uniform4f(uBox, PX, PY, 1 - 2 * PX, 1 - 2 * PY);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);

    /* place the canvas over the photo (a little bigger on every side) */
    let cw = 1, ch = 1;
    function place() {
      const z = zoom.getBoundingClientRect(), r = img.getBoundingClientRect(); if (!r.width) return;
      const W = r.width / (1 - 2 * PX), H = r.height / (1 - 2 * PY), L = r.left - z.left - PX * W, T = r.top - z.top - PY * H;
      cv.style.cssText = `left:${L.toFixed(1)}px;top:${T.toFixed(1)}px;width:${W.toFixed(1)}px;height:${H.toFixed(1)}px`;
      const d = Math.min(devicePixelRatio || 1, 2); cw = Math.round(W * d); ch = Math.round(H * d);
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      gl.viewport(0, 0, cw, ch);
    }

    /* pointer → gust + ripple */
    let en = .9, wind = .5, tw = 0, mx = .5, my = .8, lx = 0, ly = 0, lt = 0, vis = true, alive = true, raf = 0, last = performance.now();
    const gal = zoom.parentElement;
    function toP(e) {
      const r = cv.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width - PX) / (1 - 2 * PX), ((e.clientY - r.top) / r.height - PY) / (1 - 2 * PY)];
    }
    function move(e) {
      const now = performance.now(), dt = Math.max(8, now - lt); const [x, y] = toP(e);
      if (lt && now - lt < 200) {
        const vx = (e.clientX - lx) / dt, vy = (e.clientY - ly) / dt;               /* px per ms */
        tw = Math.max(-1.2, Math.min(1.2, tw + vx * .35));
        en = Math.min(1, en + Math.hypot(vx, vy) * .05);
      }
      lx = e.clientX; ly = e.clientY; lt = now; mx = x; my = y; wake();
    }
    gal.addEventListener("pointermove", move);
    gal.addEventListener("pointerdown", move);

    function frame(now) {
      raf = 0; if (!alive) return;
      if (!cv.isConnected) { destroy(); return; }
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      en *= Math.exp(-dt * 1.7); wind += (tw - wind) * Math.min(1, dt * 7); tw *= Math.exp(-dt * 3.2);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uT, now / 1000 % 3600); gl.uniform1f(uEn, en); gl.uniform1f(uWind, wind); gl.uniform2f(uMs, mx, my);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      if (vis && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf && alive && vis && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    const io = "IntersectionObserver" in window ? new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; if (vis) wake(); }) : null;
    if (io) io.observe(cv);
    const onVis = () => wake(); document.addEventListener("visibilitychange", onVis);
    const ro = "ResizeObserver" in window ? new ResizeObserver(place) : null; if (ro) { ro.observe(zoom); ro.observe(img); }
    addEventListener("resize", place);
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); destroy(); });

    function destroy() {
      if (!alive) return; alive = false; cancelAnimationFrame(raf);
      gal.removeEventListener("pointermove", move); gal.removeEventListener("pointerdown", move);
      document.removeEventListener("visibilitychange", onVis); removeEventListener("resize", place);
      if (io) io.disconnect(); if (ro) ro.disconnect();
      zoom.classList.remove("wv-on"); cv.remove();
    }

    zoom.append(cv); place(); zoom.classList.add("wv-on"); wake();
    return { destroy };
  }

  window.FtCloth = {
    attach(zoom, p, view) {
      if (zoom._cloth) { zoom._cloth.destroy(); zoom._cloth = null; }
      if (RM || !p || !p.cloth || view !== 0) return;
      const img = zoom.querySelector("img.cut"); if (!img) return;
      const go = () => { if (!img.isConnected) return; try { zoom._cloth = mount(zoom, img); } catch (e) { zoom._cloth = null; } };
      if (img.complete && img.naturalWidth) go(); else img.addEventListener("load", go, { once: true });
    }
  };
})();

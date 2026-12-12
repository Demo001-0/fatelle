/* js/features/runway3d.js — "the room": Fatelle Show as a real 3D stage (raw WebGL, no library).
   The camera walks inside a theatre (dark in the dark theme, a bright blush studio in the light theme — uniform uTh): a glossy floor with a lit runway strip, a draped back wall, and a spotlight
   hanging above every look. Each look is a photo standing in real 3D space — it comes closer / moves away with true
   perspective, casts a soft shadow on the floor (projected from its own spotlight), has a contact shadow under each shoe
   and a blurred mirror image in the floor. Pieces far away fall out of focus and into the haze.
   js/pages/runway.js stays the controller (drag, wheel, keys, rail): it only tells this file the current position `p`.
   Safe fallbacks: no WebGL, a texture the browser refuses (opening the files from disk instead of a server), a lost
   GPU context → mount() resolves null / onLost() fires and the flat DOM runway in runway.js keeps working.
   Styles: .rw3d / .rw-gl in css/components/runway.css.
   API: FtRunway3D.mount({ stage, imgs, looks, rtl, onLost }) → Promise<{ set(p), resize(), hit(x, y), destroy() } | null> */
(function () {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HM = 1.75, SZ = 1.45, LAMP_Y = 3.9, MAXS = innerWidth <= 820 ? 3 : 7, STRIPW = 1.05, TH = Math.tan(19 * Math.PI / 180);   /* figure height (m), spacing between looks, lamp height, lamps drawn at once, runway half-width, tan(fov/2) */
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, wrap = (x, n) => ((x % n) + n) % n;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const pot = (n, up) => 2 ** (up ? Math.ceil(Math.log2(n)) : Math.round(Math.log2(n)));

  /* ───────────── shaders ───────────── */
  const PREC = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n";
  const NOISE = `float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }`;

  /* the room: ray-cast floor + back wall, one full-screen quad */
  const BG_VS = `attribute vec2 a; void main(){ gl_Position = vec4(a * 2. - 1., 0., 1.); }`;
  const BG_FS = PREC + NOISE + `
    uniform vec3 uCam; uniform vec4 uPr, uLine; uniform vec2 uRes, uGlow; uniform float uT, uZW, uTh;
    uniform vec4 uSpot[${MAXS}], uLamp[${MAXS}];
    vec3 wall(vec2 xy){                                      /* the draped backdrop, lit from behind the far end of the runway */
      float x = xy.x;
      float fold = .5 + .5 * sin(x * 2.6 + sin(x * .7 + uT * .05) * 1.4), fine = .5 + .5 * sin(x * 9.1 + sin(x * 2.3) * .9 + 1.7);
      float f = fold * .65 + fine * .35;
      vec2 g = (xy - uGlow) * vec2(.12, .24); float glow = exp(-dot(g, g));
      float up = smoothstep(8., 1.2, xy.y);
      vec3 deep = vec3(.052, .031, .042), plum = vec3(.21, .10, .14), pink = vec3(.96, .64, .76);
      vec3 c = mix(deep, plum, f * .75) * (.34 + .85 * glow);
      c += pink * glow * glow * (.10 + .16 * f);
      c *= up;
      float sh = (1. - f) * .5 * (1. - .4 * glow);                 /* light theme: cream-blush drapes (same cream + pink as the page), folds a little deeper */
      vec3 cl = mix(vec3(.962, .905, .895), vec3(.905, .79, .80), sh);
      cl *= .975 + .05 * glow;
      cl = mix(vec3(.93, .86, .865), cl, up);
      return mix(c, cl, uTh);
    }
    vec3 floorCol(vec3 P, vec3 rd, float t){
      vec2 q = P.xz;
      float n = vnoise(q * 1.7) * .5 + vnoise(q * 5.3) * .25;
      vec3 col = mix(vec3(.038, .026, .033) + n * .012, vec3(.925, .885, .875) + n * .012, uTh);
      vec2 tg = abs(fract(q / 1.2 - .5) - .5) * 1.2;           /* faint tile seams */
      col -= smoothstep(.014, .0, min(tg.x, tg.y)) * mix(.012, .04, uTh);
      vec2 rel = q - uLine.xy; float s = dot(rel, uLine.zw), e = dot(rel, vec2(-uLine.w, uLine.z));
      float inS = 1. - smoothstep(STRIPW - .06, STRIPW + .06, abs(e));
      col = mix(col, mix(vec3(.082, .058, .068) + n * .015, vec3(.965, .935, .925) + n * .008, uTh), inS);
      float edge = abs(abs(e) - STRIPW), dash = mix(.4, 1., smoothstep(.1, .5, fract(s / .725)));
      float ln = exp(-edge * 60.) * .75 * dash + exp(-edge * 7.) * .07;
      col = mix(col + vec3(1., .6, .77) * ln, mix(col, vec3(.90, .50, .66), clamp(ln * 1.05, 0., .9)), uTh);
      for (int i = 0; i < ${MAXS}; i++) {                       /* pools of light under every spotlight */
        float dd = length(q - uSpot[i].xy), pl = smoothstep(uSpot[i].w, 0., dd); pl *= pl;
        col += vec3(1., .82, .79) * pl * uSpot[i].z * mix(.5, .05, uTh) * (.75 + .5 * n);
      }
      vec3 rr = vec3(rd.x, -rd.y, rd.z);                        /* mirror: the backdrop and the lamps, reflected */
      float tw = (uZW - P.z) / rr.z; vec3 W = P + rr * tw;
      float fres = .05 + .95 * pow(1. - clamp(-rd.y, 0., 1.), 5.);
      vec3 wc = wall(W.xy);
      col = mix(col + wc * fres * mix(.55, 1.25, inS), mix(col, wc * .985, clamp(fres * mix(.4, .65, inS), 0., 1.)), uTh);
      rr.x += (vnoise(P.xz * vec2(3., .7)) - .5) * .03;
      for (int i = 0; i < ${MAXS}; i++) {
        vec3 tl = normalize(uLamp[i].xyz - P);
        col += vec3(1., .8, .78) * pow(max(dot(rr, tl), 0.), 80.) * uLamp[i].w * .55 * (.5 + inS) * (1. - .8 * uTh);
      }
      float fog = 1. - exp(-t * .06);
      return mix(col, wall(vec2(W.x, .5)) * mix(.9, 1., uTh), fog * .85);
    }
    void main(){
      vec2 ndc = gl_FragCoord.xy / uRes * 2. - 1.;
      vec3 rd = normalize(vec3((ndc.x - uPr.z) / uPr.x, (ndc.y - uPr.w) / uPr.y, -1.)), ro = uCam;
      float tw = (uZW - ro.z) / rd.z, tf = rd.y < -.0005 ? -ro.y / rd.y : 1e5;
      vec3 col = tf < tw ? floorCol(ro + rd * tf, rd, tf) : wall((ro + rd * tw).xy);
      gl_FragColor = vec4(col, 1.);
    }`.replace(/STRIPW/g, STRIPW.toFixed(3));

  /* a quad standing (or lying) in the room: bottom-centre C, edge vector Up, right vector R, width at the bottom / top */
  const Q_VS = `precision highp float;
    attribute vec2 a; uniform mat4 uVP; uniform vec3 uC, uUp, uR, uLamp; uniform vec2 uW; uniform float uMode;
    varying vec2 vA; varying vec3 vP;
    void main(){
      vec3 P = uC + uUp * a.y + uR * ((a.x - .5) * mix(uW.x, uW.y, a.y));
      if (uMode > 1.5) { P.y = max(P.y, 0.); float k = uLamp.y / max(uLamp.y - P.y, .05); P = vec3(uLamp.x + (P.x - uLamp.x) * k, .004, uLamp.z + (P.z - uLamp.z) * k); }
      else if (uMode > .5) P.y = -P.y;
      vA = a; vP = P; gl_Position = uVP * vec4(P, 1.);
    }`;
  /* a look: body / mirror image / shadow, with depth-of-field blur */
  const M_FS = PREC + `
    uniform sampler2D uTex; uniform float uMode, uBias, uAlpha, uLight, uFog, uRefl, uShadow; uniform vec2 uBlur, uPad; uniform vec3 uHaze;
    varying vec2 vA; varying vec3 vP;
    vec4 tap(vec2 uv, float b){ return texture2D(uTex, uv, b) * (step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.)); }   /* outside the photo = clear, so a blurred look fades out instead of being cut */
    void main(){
      /* the quad is a little bigger than the photo so a blurred look can spread past its own edges */
      vec2 vv = vec2((vA.x - .5) * (1. + 2. * uPad.x) + .5, vA.y * (1. + 2. * uPad.y) - uPad.y), uv = vec2(vv.x, 1. - vv.y), br = uBlur;
      float h = clamp(vv.y, 0., 1.), bias = uBias;
      if (uMode > 1.5) { bias += 2. + 3. * h; br *= 1. + h * 7.; }
      else if (uMode > .5) { bias += .8 + 2.4 * h; br *= 1. + h * 2.; }
      vec4 c = tap(uv, bias);
      if (br.x > 1e-4 || uMode > .5) {
        c *= .2;
        c += tap(uv + vec2( 1.   ,  0.   ) * br, bias) * .1; c += tap(uv + vec2( .707,  .707) * br, bias) * .1;
        c += tap(uv + vec2( 0.   ,  1.   ) * br, bias) * .1; c += tap(uv + vec2(-.707,  .707) * br, bias) * .1;
        c += tap(uv + vec2(-1.   ,  0.   ) * br, bias) * .1; c += tap(uv + vec2(-.707, -.707) * br, bias) * .1;
        c += tap(uv + vec2( 0.   , -1.   ) * br, bias) * .1; c += tap(uv + vec2( .707, -.707) * br, bias) * .1;
      }
      if (uMode > 1.5) { gl_FragColor = vec4(0., 0., 0., c.a * uShadow * pow(1. - h, 1.4)); return; }
      float lit = uLight * (.9 + .1 * smoothstep(0., 1., h));
      vec3 rgb = mix(c.rgb * lit * vec3(1., .985, .965), uHaze * c.a, uFog);
      if (uMode > .5) {
        float up = clamp(-vP.y / ${HM.toFixed(2)}, 0., 1.);
        gl_FragColor = vec4(rgb, c.a) * (uRefl * pow(1. - up, 1.5) * uAlpha);
      } else gl_FragColor = vec4(rgb, c.a) * uAlpha;
    }`;
  /* light and dark that is not a photo: shafts, glows, contact shadows, lamp housings */
  const F_FS = PREC + NOISE + `
    uniform float uFx, uI, uT, uTh; uniform vec3 uCol; varying vec2 vA; varying vec3 vP;
    void main(){
      vec2 q = vA * 2. - 1.;
      if (uFx < .5) {                                       /* shaft of light: wide at the floor, tight at the lamp */
        float prof = pow(clamp(1. - abs(q.x), 0., 1.), 1.7), vert = mix(.5, 1., vA.y) * smoothstep(0., .08, vA.y) * (1. - .35 * smoothstep(.85, 1., vA.y));
        float n = .78 + .22 * vnoise(vec2(vA.x * 7. + uT * .12, vA.y * 4. - uT * .09));
        gl_FragColor = vec4(uCol * prof * vert * n * uI, 0.);
      } else if (uFx < 1.5) {                               /* soft glow */
        float r = length(q); gl_FragColor = vec4(uCol * pow(clamp(1. - r, 0., 1.), 2.2) * uI, 0.);
      } else if (uFx < 2.5) {                               /* contact shadow */
        float r = length(q); gl_FragColor = vec4(0., 0., 0., pow(clamp(1. - r, 0., 1.), 1.4) * uI);
      } else {                                              /* lamp housing */
        vec2 b = abs(q) - vec2(.76, .7); float sd = length(max(b, vec2(0.))) + min(max(b.x, b.y), 0.) - .22, m = 1. - smoothstep(-.02, .03, sd);
        vec3 c = mix(mix(vec3(.03, .022, .028), vec3(.2, .15, .16), (1. - vA.y) * (1. - vA.y)), mix(vec3(.66, .6, .63), vec3(.97, .94, .95), (1. - vA.y) * (1. - vA.y)), uTh);
        gl_FragColor = vec4(c * m, m) * (1. - uTh);
      }
    }`;

  function compile(gl, type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(gl, vs, fs, names) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; names.split(" ").forEach(n => { u[n] = gl.getUniformLocation(p, n); }); u.p = p; return u;
  }

  async function mount(o) {
    const { stage, imgs, looks, rtl } = o, N = imgs.length, sg = rtl ? -1 : 1;
    await Promise.all(imgs.map(im => im.complete ? 0 : new Promise(r => { im.addEventListener("load", r, { once: true }); im.addEventListener("error", r, { once: true }); })));
    if (!stage.isConnected || imgs.some(im => !im.naturalWidth)) return null;

    const cv = document.createElement("canvas"); cv.className = "rw-gl"; cv.setAttribute("aria-hidden", "true");
    const gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!gl) return null;
    let BG, MD, FX;
    try {
      BG = program(gl, BG_VS, BG_FS, "uCam uPr uLine uRes uGlow uT uZW uTh uSpot uLamp");
      MD = program(gl, Q_VS, M_FS, "uVP uC uUp uR uLamp uW uMode uTex uBias uAlpha uLight uFog uRefl uShadow uBlur uPad uHaze");
      FX = program(gl, Q_VS, F_FS, "uVP uC uUp uR uLamp uW uMode uFx uI uT uTh uCol");
    } catch (e) { return null; }

    /* textures: power-of-two copies of the photos so they can be mip-mapped (that is what makes the far looks blur smoothly) */
    const maxH = innerWidth <= 820 ? 1024 : 2048, tex = [], aspect = [];
    try {
      const c2 = document.createElement("canvas"), x2 = c2.getContext("2d");
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
      imgs.forEach((im, i) => {
        c2.width = pot(Math.min(im.naturalWidth, maxH * .6), true); c2.height = pot(Math.min(im.naturalHeight, maxH));
        x2.clearRect(0, 0, c2.width, c2.height); x2.drawImage(im, 0, 0, c2.width, c2.height);
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2);      /* throws on file:// → fallback */
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        tex.push(t); aspect.push(im.naturalWidth / im.naturalHeight);
      });
    } catch (e) { return null; }

    const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);

    /* the feet of every look → contact shadows. `fl` = where the soles meet the floor, as a fraction of the photo height */
    const feet = looks.map(l => (l.feet || []).map(([x0, x1, yb]) => ({ u: (x0 + x1) / 2, w: x1 - x0, yb })));
    const floorV = looks.map(l => { const f = l.feet || []; return f.length ? f.reduce((s, x) => s + x[2], 0) / f.length : .985; });

    /* ───────────── layout: derived from the size of the stage so the composition always fits ───────────── */
    let W = 1, H = 1, scale = 1, phone = false, L = {};
    function layout() {
      W = Math.max(1, stage.clientWidth); H = Math.max(1, stage.clientHeight); phone = innerWidth <= 820;
      const asp = W / H, Py = 1 / TH, Px = Py / asp;
      const hFrac = phone ? .7 : .74, feetY = phone ? clamp(1 - 156 / H, .6, .8) : .8, hy = .46, fx0 = phone ? .68 : .744, vx = .085;   /* phone: bigger model, room left under its feet for the title */
      const dist0 = HM / (2 * TH * hFrac), oy = 1 - 2 * hy, camH = (1 - 2 * feetY - oy) * -1 * dist0 / Py;
      const X0 = sg * (2 * fx0 - 1) * dist0 / Px, SX = sg * (2 * vx - 1) * SZ / Px;
      const zw = -(dist0 + SZ * 5 + 4.5), Xw = X0 + SX * (-zw - dist0) / SZ, ld = Math.hypot(SX, SZ);
      L = { asp, Px, Py, oy, hFrac, dist0, camH, X0, SX, zw, glow: [Xw, 1.5], line: [X0, -dist0, SX / ld, -SZ / ld] };
      const d = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75) * scale;
      const cw = Math.round(W * d), ch = Math.round(H * d);
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      gl.viewport(0, 0, cw, ch);
    }
    /* where look at depth d stands: d = 0 is the one in front of the camera, d = -1 has just walked past it */
    function slot(d) {
      if (d >= 0) return { X: L.X0 + d * L.SX, D: L.dist0 + d * SZ };
      const e = clamp(-d, 0, 1.2), D = L.dist0 - e * SZ * .82, Xex = sg * 1.5 * D / L.Px;
      return { X: mix(L.X0, Xex, Math.pow(e, 1.15)), D };
    }
    const alphaOf = d => sstep(-.85, -.2, d) * (1 - (phone ? sstep(2.6, 3.8, d) : sstep(4.3, 5.6, d)));
    const lightOf = d => d < 0 ? sstep(-.9, -.05, d) : Math.exp(-d * .55) * (1 - sstep(4, 5.4, d));
    const BLUR = [0, 1.5, 4, 8, 12, 17];
    const blurOf = d => { const k = clamp(d, 0, 5), a = Math.floor(k), b = Math.min(5, a + 1); return mix(BLUR[a], BLUR[b], k - a) * (phone ? 0 : 1); };   /* phone: the other looks stay almost sharp (they fade into the haze instead) */

    /* ───────────── state ───────────── */
    let P = 0, Pprev = 0, vel = 0, ptx = 0, pty = 0, px = 0, py = 0, t0 = performance.now(), raf = 0, vis = true, alive = true, lastT = performance.now(), fn = 0, slow = 0, nowT = 0;
    const lite = () => RM || phone;                                  /* no idle animation on phones: it only draws while you swipe (cooler, lighter) */
    const themeT = () => document.documentElement.dataset.theme === "dark" ? 0 : 1;   /* 1 = light studio, 0 = dark theatre; th eases between them */
    let th = themeT();
    const rects = new Array(N).fill(null), mat = new Float32Array(16), lampPos = [[0, 0, 0]];
    const spots = new Float32Array(MAXS * 4), lamps = new Float32Array(MAXS * 4);

    function render(now) {
      const t = lite() ? 0 : (now - t0) / 1000 % 900, speed = clamp(Math.abs(vel), 0, 2.5);
      const zoom = 1 + speed * .012, Px = L.Px * zoom, Py = L.Py * zoom;
      const cx = px * .3, cy = L.camH - py * .06 + Math.sin(t * .6) * .006, cz = -clamp(speed * .22, 0, .4) + Math.sin(t * .45) * .035;
      /* view-projection (off-axis: verticals stay vertical) */
      const f = 60, n = .1, A = -(f + n) / (f - n), B = -2 * f * n / (f - n), ox = 0, oy = L.oy, tx = -cx, ty = -cy, tz = -cz;
      mat.set([Px, 0, 0, 0, 0, Py, 0, 0, -ox, -oy, A, -1, Px * tx - ox * tz, Py * ty - oy * tz, A * tz + B, -tz]);
      const sx = (x, y, z) => { const w = -(z - cz); return [(Px * (x - cx) / w + ox) * .5 * W + W / 2, (1 - (Py * (y - cy) / w + oy)) * .5 * H]; };

      /* one entry per visible look, far → near */
      const items = [];
      for (let i = 0; i < N; i++) {
        let d = wrap(i - P, N); if (d > N - 1) d -= N;
        const a = alphaOf(d); if (a < .004) { rects[i] = null; continue; }
        const s = slot(d); items.push({ i, d, a, X: s.X, D: s.D });
      }
      items.sort((p, q) => q.d - p.d);
      const near = items.filter(it => lightOf(it.d) > .01).sort((p, q) => p.d - q.d).slice(0, MAXS);
      const settle = 1 - Math.min(1, speed * 2.2);
      spots.fill(0); lamps.fill(0);
      near.forEach((it, k) => {
        const I = lightOf(it.d) * (.82 + .18 * settle), lx = it.X + Math.sin(t * .7 + it.i) * .04, lz = -it.D + .85;
        it.I = I; it.L = [lx, LAMP_Y, lz];
        spots.set([it.X, -it.D + .3, I, 1.55], k * 4); lamps.set([lx, LAMP_Y, lz, I], k * 4);
      });

      gl.disable(gl.BLEND); gl.useProgram(BG.p);
      gl.uniform3f(BG.uCam, cx, cy, cz); gl.uniform4f(BG.uPr, Px, Py, ox, oy); gl.uniform4f(BG.uLine, L.line[0], L.line[1], L.line[2], L.line[3]);
      gl.uniform2f(BG.uRes, cv.width, cv.height); gl.uniform2f(BG.uGlow, L.glow[0], L.glow[1]); gl.uniform1f(BG.uT, t); gl.uniform1f(BG.uZW, L.zw); gl.uniform1f(BG.uTh, th);
      gl.uniform4fv(BG.uSpot, spots); gl.uniform4fv(BG.uLamp, lamps);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND);

      const quad = (u, C, Up, Rr, w0, w1, lamp, mode) => {
        gl.uniformMatrix4fv(u.uVP, false, mat); gl.uniform3f(u.uC, C[0], C[1], C[2]); gl.uniform3f(u.uUp, Up[0], Up[1], Up[2]); gl.uniform3f(u.uR, Rr[0], Rr[1], Rr[2]);
        gl.uniform2f(u.uW, w0, w1); gl.uniform3f(u.uLamp, lamp[0], lamp[1], lamp[2]); gl.uniform1f(u.uMode, mode); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      const RIGHT = [1, 0, 0], NOL = [0, 0, 0];
      const fx = (kind, C, Up, w0, w1, I, col, mode = 0) => { const k = kind < 1.5 ? 1 - th : kind < 2.5 ? 1 - .25 * th : 1; if ((kind < 2.5 && I * k < .01) || (kind > 2.5 && th > .995)) return; gl.useProgram(FX.p); gl.uniform1f(FX.uFx, kind); gl.uniform1f(FX.uTh, th); gl.uniform1f(FX.uI, I * k); gl.uniform1f(FX.uT, t); gl.uniform3f(FX.uCol, col[0], col[1], col[2]); quad(FX, C, Up, RIGHT, w0, w1, NOL, mode); };
      const WARM = [1, .86, .83];

      for (const it of items) {
        const { i, d, a, X, D } = it, w = HM * aspect[i], fl = floorV[i], bob = Math.abs(Math.sin(P * Math.PI * 2 + i)) * .012 * Math.min(1, speed * 1.6);
        const I = it.I !== undefined ? it.I : lightOf(d), Lp = it.L || [X, LAMP_Y, -D + .85];
        const C = [X, -(1 - fl) * HM + bob, -D], Up = [0, HM, 0];
        const hpx = Py * HM / D * .5 * H, wpx = Py * w / D * .5 * H, bl = blurOf(d);
        const fog = sstep(.8, 5.2, d) * mix(.85, .35, th), light = mix(mix(.5, .93, th), mix(1.12, 1.02, th), clamp(I, 0, 1)), haze = [mix(.24, .95, th), mix(.15, .88, th), mix(.2, .88, th)];
        const padX = clamp(bl / wpx * 1.4, 0, .7), padY = clamp(bl / hpx * 1.4, 0, .3), wp = w * (1 + 2 * padX);
        gl.useProgram(MD.p); gl.uniform1i(MD.uTex, 0); gl.bindTexture(gl.TEXTURE_2D, tex[i]);
        gl.uniform2f(MD.uBlur, bl / wpx, bl / hpx); gl.uniform1f(MD.uBias, clamp(Math.log2(1 + bl) * .9 - .3, 0, 4.5)); gl.uniform1f(MD.uAlpha, a);
        gl.uniform1f(MD.uLight, light); gl.uniform1f(MD.uFog, fog); gl.uniform3f(MD.uHaze, haze[0], haze[1], haze[2]);
        gl.uniform1f(MD.uShadow, .5 * mix(1, .5, th) * clamp(.35 + I, 0, 1) * a * (1 - fog * .6)); gl.uniform1f(MD.uRefl, mix(.3, .5, clamp(d / 4, 0, 1)) * mix(1, .75, th));
        /* shadow of the look on the floor, projected from its own spotlight */
        if (!phone) { gl.uniform2f(MD.uPad, padX, 0); quad(MD, [X, 0, -D], Up, RIGHT, wp, wp, Lp, 2); }
        /* contact shadow under every shoe */
        feet[i].forEach(ft => fx(2, [X + (ft.u - .5) * w, .004, -D + .16], [0, 0, -.34], ft.w * w * 1.35 + .1, ft.w * w * 1.35 + .1, .72 * a * (1 - fog * .5), [0, 0, 0], 0));
        /* mirror image */
        if (!phone) { gl.useProgram(MD.p); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.uniform2f(MD.uPad, padX, 0); quad(MD, C, Up, RIGHT, wp, wp, NOL, 1); }
        /* light behind and around the look: shaft from the lamp + a glow where it hangs */
        if (I > .01) {
          fx(0, [X, 0, -D - .1], [Lp[0] - X, LAMP_Y, 0], 2.6, .26, .95 * I * a, WARM);
          fx(1, [Lp[0], LAMP_Y - .5, Lp[2]], [0, 1, 0], .9, .9, .9 * I * a, [1, .9, .86]);
          fx(3, [Lp[0], LAMP_Y - .02, Lp[2]], [0, .3, 0], .4, .4, a, WARM);
        }
        /* the look itself */
        gl.useProgram(MD.p); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.uniform2f(MD.uPad, padX, padY);
        quad(MD, [C[0], C[1] - padY * HM, C[2]], [0, HM * (1 + 2 * padY), 0], RIGHT, wp, wp, NOL, 0);
        const [x0, y0] = sx(X, C[1] + HM, -D), [, y1] = sx(X, 0, -D);
        rects[i] = { x0: x0 - wpx * .3, x1: x0 + wpx * .3, y0, y1, D, ok: a > .5 && d > -.5 };
      }
    }

    /* ───────────── loop ───────────── */
    function frame(now) {
      raf = 0; if (!alive) return;
      const dt = Math.min(.05, (now - lastT) / 1000) || .016; lastT = now; nowT = now;
      vel += ((P - Pprev) / dt - vel) * Math.min(1, dt * 8); Pprev = P;
      px += (ptx - px) * Math.min(1, dt * 3.2); py += (pty - py) * Math.min(1, dt * 3.2);
      const tt = themeT(); th = RM ? tt : th + (tt - th) * Math.min(1, dt * 5); if (Math.abs(tt - th) < .003) th = tt;
      const moving = Math.abs(vel) > .01 || Math.abs(ptx - px) > .004 || Math.abs(pty - py) > .004 || th !== tt;
      if (moving || lite() || !(fn++ & 1)) {                      /* resting: 30 fps is plenty for the slow ambient motion */
        render(now);
        if (moving) { slow = dt > .026 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && scale > .75) { scale *= .85; slow = 0; layout(); } }
      }
      if (vis && !document.hidden && (!lite() || moving)) raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf && alive && vis && !document.hidden) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }

    const onMove = e => {
      if (e.pointerType !== "mouse" || RM) return;
      const r = stage.getBoundingClientRect(); ptx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); pty = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); wake();
    };
    const onLeave = () => { ptx = pty = 0; wake(); };
    stage.addEventListener("pointermove", onMove); stage.addEventListener("pointerleave", onLeave);
    const io = "IntersectionObserver" in window ? new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; if (vis) wake(); }) : null; if (io) io.observe(stage);
    const onVis = () => wake(); document.addEventListener("visibilitychange", onVis);
    const mo = new MutationObserver(() => wake()); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const ro = "ResizeObserver" in window ? new ResizeObserver(() => { layout(); wake(); render(performance.now()); }) : null; if (ro) ro.observe(stage);
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); destroy(); if (o.onLost) o.onLost(); });

    function destroy() {
      if (!alive) return; alive = false; cancelAnimationFrame(raf);
      stage.removeEventListener("pointermove", onMove); stage.removeEventListener("pointerleave", onLeave); document.removeEventListener("visibilitychange", onVis);
      if (io) io.disconnect(); if (ro) ro.disconnect(); mo.disconnect(); cv.remove();
    }

    stage.insertBefore(cv, stage.firstChild); layout(); render(performance.now()); wake();
    return {
      canvas: cv,
      set(p) { P = p; wake(); },
      resize() { layout(); wake(); render(performance.now()); },
      /* which look is under this screen point? nearest one wins */
      hit(cx, cy) {
        const r = stage.getBoundingClientRect(), x = cx - r.left, y = cy - r.top; let best = -1, bd = 1e9;
        rects.forEach((q, i) => { if (q && q.ok && x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1 && q.D < bd) { bd = q.D; best = i; } });
        return best;
      },
      destroy
    };
  }

  window.FtRunway3D = { mount };
})();

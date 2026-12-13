/* js/features/butterfly3d.js — a butterfly in real 3D, under "New arrivals" (home page).
   Raw WebGL, no library (same approach as silk3d.js). Four thin wings (two fore, two hind, with a pointed tip, a scalloped margin and a short
   tail) around a furry body with eyes, two club-tipped antennae and six legs. The wings really flap: quicker downstroke, tips lagging behind
   the roots, hind wings a beat later, a slight twist; the body rises and tilts with every stroke, and the floor shadow follows the wings.
   The wing surface is painted in the shader (powdery overlapping scales, branching veins, dark border with dots, pale tip patches, light
   shining through the membrane, a faint shimmer). Dorsal side = pink (brand), underside = sand. It sways on its own, and can be dragged /
   flicked / turned with the arrow keys.
   It is also a colour picker: one dot per colour that really has products in the shop (SHELF / COLORS from js/core/config.js + catalog.js);
   tapping a dot turns the butterfly that colour and shows a pill that opens shop.html?color=<key>. Tap the same dot again to go back to the brand pink + sand.
   - renders only while on screen and while the tab is visible
   - reduced motion: no self-movement (wings rest half open), it only redraws when the visitor turns it
   - no WebGL: the whole section removes itself
   Wing size = `L`, flap speed = `FLAP` · Markup: section#butterfly in pages/home.html · styles: css/components/butterfly.css */
(function () {
  const sec = document.getElementById("butterfly");
  if (!sec) return;
  const stage = sec.querySelector(".rb-stage"), cv = sec.querySelector(".rb-cv");
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width:820px)").matches;
  const NA = small ? 26 : 40, NS = small ? 16 : 24;   /* wing grid: around the root fan · root to margin */
  const NY = small ? 34 : 52, NJ = small ? 14 : 20;   /* body grid: along · around */
  const NT = small ? 12 : 18, NR = 7;                 /* antenna: along · around */
  const L = 1.06, CAM = 3.45, FLAP = 4.2;              /* wing length · camera distance · flaps per second × 2π */
  const D = Math.PI / 180, TAU = Math.PI * 2, S0 = .03;

  /* ---------- tiny vector / matrix helpers ---------- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const rotX = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const rotY = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; };
  const trans = z => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, z, 1]);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrap = x => x - TAU * Math.round(x / TAU);
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- shaders ---------- */
  const VS = `
  attribute vec3 aP; attribute vec3 aN; attribute vec2 aUV; attribute float aM;
  uniform mat4 uMVP, uRot; uniform vec3 uEye;
  varying vec3 vN, vV; varying vec2 vUV; varying float vM;
  void main(){
    vec4 w = uRot * vec4(aP, 1.);
    vN = (uRot * vec4(aN, 0.)).xyz; vV = uEye - w.xyz; vUV = aUV; vM = aM;
    gl_Position = uMVP * vec4(aP, 1.);
  }`;
  /* vM: 0 fore wing · 1 hind wing · 2 body · 3 antennae + legs · 4 eyes.
     Wings: vUV.x = angle across the wing fan, vUV.y = 0 at the root … 1 at the margin. Everything on the wings is painted here:
     overlapping powdery scales, branching veins, a dark border with two rows of dots, pale patches near the fore-wing tip, a hairy root,
     light shining through the thin membrane, a faint iridescent shift. The underside swaps the two colours. */
  const FS = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  varying vec3 vN, vV; varying vec2 vUV; varying float vM;
  uniform vec3 uFront, uFrontDeep, uBack, uBackDeep, uSheen, uBody;
  uniform float uAmb, uT;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vline(float a, float K, float s, float w){ return 1. - smoothstep(w * .5, w, abs(fract(a * K + .5) - .5) * s); }
  float blob(vec2 g, float r){ return 1. - smoothstep(r * .55, r, length(g)); }
  void main(){
    vec3 N = normalize(vN), V = normalize(vV);
    float facing = dot(N, V);
    bool front = facing >= 0.;
    if (!front) N = -N;
    vec3 L1 = normalize(vec3(-.45, .75, .62)), L2 = normalize(vec3(.7, -.25, .4));
    vec3 H = normalize(L1 + V);
    float nh = max(dot(N, H), 0.), shin = 24., spk = .20, fuzz = 0., wing = 0.;
    vec3 base;
    if (vM > 3.5) { base = vec3(.025, .02, .025); shin = 120.; spk = 1.5; }
    else if (vM > 2.5) { base = uBody * .75; shin = 40.; spk = .5; }
    else if (vM > 1.5) {
      float fur = hash(floor(vec2(vUV.x * 40., vUV.y * 140.)));
      float th = smoothstep(.50, .62, vUV.y) * (1. - smoothstep(.90, .97, vUV.y));
      base = mix(uBody, uFrontDeep * .66, th * .7) * (.74 + .5 * fur);
      shin = 12.; spk = .18; fuzz = 1.;
    } else {
      wing = 1.;
      float a = vUV.x, s = vUV.y; bool fw = vM < .5;
      vec3 c1 = front ? uFront : uBack, c2 = front ? uFrontDeep : uBackDeep, c3 = front ? uBack : uFront;
      float K = fw ? 6. : 5.;
      float cell = .5 + .5 * cos(a * K * 6.28318);                                   /* 1 in the middle of each cell between veins */
      base = mix(c2 * .78, c1, smoothstep(.0, .55, s));
      base = mix(base, c1 * 1.07, smoothstep(.35, .6, s) * (1. - smoothstep(.72, .9, s)) * (.30 + .40 * cell));
      float v = max(vline(a, K, s, .020 * (1.35 - .6 * s)), vline(a + .5 / K, K, s, .011) * smoothstep(.5, .62, s));
      base = mix(base, c2 * .5, v * .55 * smoothstep(.04, .18, s));                  /* main veins, branching near the margin */
      if (fw) {                                                                      /* pale patches near the wing tip */
        float ap = blob(vec2((a - .56) * 1.45 * s, (s - .70) * .9) * vec2(1., 1.), .05) + blob(vec2((a - .69) * 1.45 * s, (s - .66) * .9), .05) + blob(vec2((a - .82) * 1.45 * s, (s - .62) * .9), .045);
        base = mix(base, mix(c3, vec3(1.), .25), smoothstep(.15, .6, clamp(ap, 0., 1.)) * .9 * (1. - smoothstep(.80, .86, s)));
      }
      float band = smoothstep(.835, .895, s);
      base = mix(base, c2 * .46, band);                                              /* dark border … */
      base = mix(base, c3, blob(vec2((fract(a * 9.) - .5) * .16, (s - .925) * .9), .034) * .95);                 /* … with two rows of dots */
      base = mix(base, c3, blob(vec2((fract(a * 9. + .5) - .5) * .16, (s - .968) * .9), .019) * .9);
      vec2 cl = vec2(a * 96. + .5 * mod(floor(s * 44.), 2.), s * 44.);              /* overlapping scales */
      float sc = .965 + .07 * hash(floor(cl)) - .04 * smoothstep(.6, 1., fract(cl.y));
      base *= mix(1., sc, smoothstep(.05, .3, s));
      base = mix(base, c2 * .52, (1. - smoothstep(.0, .22, s)) * (.45 + .45 * hash(vec2(floor(a * 90.), 3.))));   /* hairy root */
    }
    float d1 = dot(N, L1) * .5 + .5, d2 = max(dot(N, L2), 0.);
    vec3 col = base * (uAmb + (1. - uAmb) * (.62 * d1 * d1 + .22 * d2));
    if (wing > .5) {
      col += base * vec3(1., .78, .62) * .30 * smoothstep(.0, .7, -dot(N, L1));      /* light shining through the membrane */
      vec3 iri = .5 + .5 * cos(6.28318 * (facing * .9 + vec3(0., .33, .67)));
      col *= 1. + (iri - .5) * .08;                                                  /* faint shimmer */
    }
    float sp = pow(nh, shin) * spk + pow(nh, 6.) * (.06 + .05 * (1. - wing));
    float rim = pow(1. - abs(facing), 2.6) * (.20 + .08 * (1. - wing));
    col += uSheen * (sp + rim);
    col += base * 1.3 * fuzz * pow(1. - abs(facing), 1.6) * .55;                     /* soft fur halo */
    gl_FragColor = vec4(col, 1.);
  }`;

  /* ---------- geometry (rebuilt every frame on the CPU: about six thousand vertices) ---------- */
  const STRIDE = 9;
  const parts = []; let VN = 0, IN = 0;
  const part = (kind, nu, nv, side, extra) => { const p = Object.assign({ kind, nu, nv, side, w: nv + 1, off: VN }, extra); VN += (nu + 1) * (nv + 1); IN += nu * nv * 6; parts.push(p); return p; };
  const fore = [part("fore", NA, NS, 1), part("fore", NA, NS, -1)];
  const hind = [part("hind", NA, NS, 1), part("hind", NA, NS, -1)];
  const body = part("body", NY, NJ, 1);
  const ants = [part("ant", NT, NR, 1), part("ant", NT, NR, -1)];
  const legs = []; for (let k = 0; k < 3; k++) for (const sd of [1, -1]) legs.push(part("leg", 10, 5, sd, { k }));
  const eyes = [part("eye", 8, 12, 1), part("eye", 8, 12, -1)];
  const verts = new Float32Array(VN * STRIDE);
  const idx = new Uint16Array(IN);
  { let k = 0; parts.forEach(p => { for (let i = 0; i < p.nu; i++) for (let j = 0; j < p.nv; j++) { const a = p.off + i * p.w + j, b = a + p.w, c = a + 1, d = b + 1; idx[k++] = a; idx[k++] = b; idx[k++] = c; idx[k++] = c; idx[k++] = b; idx[k++] = d; } }); }

  /* the wing outline, as a radius for every angle (degrees) around the wing root.
     Fore wing: long, with a pointed tip, a straight front edge and a gently convex outer margin.
     Hind wing: rounder, a scalloped margin and a short tail. */
  const Rfore = th => { const u = (th - 46) / (th < 46 ? 60 : 30); return L * (1 - (th < 46 ? .30 : .14) * Math.pow(Math.abs(u), 1.8) + .05 * Math.exp(-Math.pow((th - 50) / 6, 2))); };
  const Rhind = th => { const u = (th + 48) / 58; return L * (.80 * (1 - .34 * Math.pow(Math.abs(u), 1.8)) + .17 * Math.exp(-Math.pow((th + 92) / 5.5, 2)) + .014 * Math.cos(th * D * 9)); };

  /* flap: the downstroke is a bit quicker than the upstroke, now and then a bigger beat; the tips follow the roots */
  const env = t => .62 + .38 * Math.sin(t * .55);
  const flap = t => .42 + .86 * env(t) * Math.sin(FLAP * t) + .12 * Math.sin(2 * FLAP * t + 1.1);

  function fillWing(p, t) {
    const isHind = p.kind === "hind", sd = p.side, w = p.w;
    const rootX = .015, rootY = isHind ? .07 : .09, K = isHind ? 5 : 6;
    const tw = Math.cos(FLAP * t - .4) * .06;                                              /* the wing twists a little with the stroke */
    for (let i = 0; i <= p.nu; i++) {
      const a = i / p.nu, th = (isHind ? -112 + 124 * a : -14 + 86 * a), R = isHind ? Rhind(th) : Rfore(th);
      const c = Math.cos(th * D), sn = Math.sin(th * D);
      for (let j = 0; j <= p.nv; j++) {
        const s = S0 + (1 - S0) * j / p.nv, r = s * R, rn = r / L;
        const X = rootX + r * c, Y = rootY + r * sn;
        const Z = -.08 * rn * rn                                                            /* a light dome that droops at the margin */
              + .006 * Math.cos(a * TAU * K) * s * s                                         /* cells puff slightly between the veins */
              + .02 * rn * rn * Math.sin(FLAP * t - rn * 2.4 + (isHind ? .5 : 0))             /* a ripple running to the tip */
              + tw * rn * (a - .5) * (isHind ? .6 : 1)                                       /* twist */
              - (isHind ? .018 : 0);                                                         /* hind wing sits a hair below the fore wing */
        const psi = flap(t - .15 * (X / L) - (isHind ? .2 : 0)), cp = Math.cos(psi), sp = Math.sin(psi);
        const o = (p.off + i * w + j) * STRIDE;
        verts[o] = sd * (X * cp - Z * sp); verts[o + 1] = Y; verts[o + 2] = X * sp + Z * cp;
        verts[o + 6] = a; verts[o + 7] = s; verts[o + 8] = isHind ? 1 : 0;
      }
    }
    for (let i = 0; i <= p.nu; i++) for (let j = 0; j <= p.nv; j++) {                       /* normals from the neighbouring points */
      const i0 = Math.max(i - 1, 0), i1 = Math.min(i + 1, p.nu), j0 = Math.max(j - 1, 0), j1 = Math.min(j + 1, p.nv);
      const A = (p.off + i1 * w + j) * STRIDE, B = (p.off + i0 * w + j) * STRIDE, C = (p.off + i * w + j1) * STRIDE, E = (p.off + i * w + j0) * STRIDE;
      const ax = verts[A] - verts[B], ay = verts[A + 1] - verts[B + 1], az = verts[A + 2] - verts[B + 2];   /* d/dangle */
      const sx = verts[C] - verts[E], sy = verts[C + 1] - verts[E + 1], sz = verts[C + 2] - verts[E + 2];   /* d/dradius */
      let nx = sy * az - sz * ay, ny = sz * ax - sx * az, nz = sx * ay - sy * ax;
      const nl = (Math.hypot(nx, ny, nz) || 1) * sd;
      const o = (p.off + i * w + j) * STRIDE;
      verts[o + 3] = nx / nl; verts[o + 4] = ny / nl; verts[o + 5] = nz / nl;
    }
  }

  /* body: a head, a furry thorax and a long segmented abdomen — a surface of revolution around the vertical axis (profile is tabulated once) */
  const ell = (y, c, ry, rx) => { const q = (y - c) / ry; return Math.abs(q) < 1 ? rx * Math.sqrt(1 - q * q) : 0; };
  const prof = y => {
    let r = Math.max(ell(y, .285, .062, .054), ell(y, .125, .165, .074), ell(y, -.30, .42, .046));
    if (y < -.04) r *= 1 - .06 * Math.pow(Math.abs(Math.sin(y * 38)), 3);                  /* abdomen segments */
    return r;
  };
  const bodyY = [], bodyR = [], bodyNy = [], cJ = [], sJ = [];
  for (let i = 0; i <= NY; i++) {
    const y = -.72 + 1.08 * (1 - Math.cos(Math.PI * i / NY)) / 2, h = .003;
    bodyY.push(y); bodyR.push(prof(y));
    bodyNy.push(clamp(-(prof(Math.min(y + h, .355)) - prof(Math.max(y - h, -.72))) / (2 * h), -9, 9));
  }
  for (let j = 0; j <= NJ; j++) { cJ.push(Math.cos(j / NJ * TAU)); sJ.push(Math.sin(j / NJ * TAU)); }
  function fillBody(p) {
    for (let i = 0; i <= p.nu; i++) for (let j = 0; j <= p.nv; j++) {
      const o = (p.off + i * p.w + j) * STRIDE, nl = Math.hypot(1, bodyNy[i]);
      verts[o] = bodyR[i] * cJ[j]; verts[o + 1] = bodyY[i]; verts[o + 2] = bodyR[i] * sJ[j];
      verts[o + 3] = cJ[j] / nl; verts[o + 4] = bodyNy[i] / nl; verts[o + 5] = sJ[j] / nl;
      verts[o + 6] = j / p.nv; verts[o + 7] = i / p.nu; verts[o + 8] = 2;
    }
  }

  /* thin tubes: antennae (with a little club) and six legs, a path + a radius for each */
  const tube = (p, ptf, radf) => {
    const A = [0, 0, 0], B = [0, 0, 0], C = [0, 0, 0];
    for (let i = 0; i <= p.nu; i++) {
      const u = i / p.nu, h = .01; ptf(Math.max(u - h, 0), A); ptf(Math.min(u + h, 1), B); ptf(u, C);
      let tx = B[0] - A[0], ty = B[1] - A[1], tz = B[2] - A[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      let rx = ty, ry = -tx, rz = 0; const rl = Math.hypot(rx, ry) || 1; rx /= rl; ry /= rl;                /* ⟂ tangent */
      const qx = ty * rz - tz * ry, qy = tz * rx - tx * rz, qz = tx * ry - ty * rx, rad = radf(u);          /* tangent × r */
      for (let j = 0; j <= p.nv; j++) {
        const ph = j / p.nv * TAU, cx = Math.cos(ph), sx = Math.sin(ph), o = (p.off + i * p.w + j) * STRIDE;
        const dx = rx * cx + qx * sx, dy = ry * cx + qy * sx, dz = rz * cx + qz * sx;
        verts[o] = C[0] + dx * rad; verts[o + 1] = C[1] + dy * rad; verts[o + 2] = C[2] + dz * rad;
        verts[o + 3] = dx; verts[o + 4] = dy; verts[o + 5] = dz; verts[o + 6] = j / p.nv; verts[o + 7] = u; verts[o + 8] = 3;
      }
    }
  };
  function fillAnt(p, t) {
    const sd = p.side;
    tube(p, (u, o) => {
      const sw = Math.sin(t * 1.7 + (sd > 0 ? 0 : 1.3)) * .02 * u * u;
      o[0] = sd * (.02 + .20 * Math.pow(u, 1.3) + sw); o[1] = .335 + .36 * u - .12 * u * u; o[2] = .05 * u + sw * .5;
    }, u => (.0065 + .016 * smooth(.84, .96, u)) * (1 - smooth(.985, 1, u)));
  }
  function fillLeg(p, t) {
    const sd = p.side, k = p.k, y0 = .19 - .06 * k, tw = Math.sin(t * 2.1 + k * 1.7 + (sd > 0 ? 0 : 1)) * .012 * (k + 1);
    tube(p, (u, o) => {                                                                                    /* thigh, knee, foot — hanging below, slightly forward */
      o[0] = sd * (.035 + (.06 + .045 * k) * u + .03 * Math.sin(u * Math.PI) + tw * u);
      o[1] = y0 - (.08 + .07 * k) * u * (1 + .4 * u); o[2] = -.04 - .05 * u + .02 * Math.sin(u * Math.PI);
    }, u => .0048 * (1 - .45 * u) * (1 - smooth(.97, 1, u)));
  }
  function fillEye(p) {
    const sd = p.side, cx = sd * .036, cy = .305, cz = .03, r = .03;
    for (let i = 0; i <= p.nu; i++) for (let j = 0; j <= p.nv; j++) {
      const la = i / p.nu * Math.PI, lo = j / p.nv * TAU, nx = Math.sin(la) * Math.cos(lo), ny = Math.cos(la), nz = Math.sin(la) * Math.sin(lo), o = (p.off + i * p.w + j) * STRIDE;
      verts[o] = cx + nx * r; verts[o + 1] = cy + ny * r * 1.1; verts[o + 2] = cz + nz * r;
      verts[o + 3] = nx; verts[o + 4] = ny; verts[o + 5] = nz; verts[o + 6] = j / p.nv; verts[o + 7] = i / p.nu; verts[o + 8] = 4;
    }
  }

  let bobNow = 0, openNow = 1;
  function build(t) {
    fore.forEach(p => fillWing(p, t)); hind.forEach(p => fillWing(p, t));
    fillBody(body); ants.forEach(p => fillAnt(p, t)); legs.forEach(p => fillLeg(p, t)); eyes.forEach(fillEye);
    /* the whole butterfly rises on the downstroke, tilts with each stroke and drifts a little (pivot: the thorax) */
    const bob = (RM ? 0 : .06 * env(t) * Math.sin(FLAP * t - 1.2) + .03 * Math.sin(t * .9)) - .10, beta = RM ? 0 : .10 * Math.cos(FLAP * t - .6), cb = Math.cos(beta), sb = Math.sin(beta);
    bobNow = bob; openNow = Math.cos(flap(t));
    for (let v = 0; v < VN; v++) {
      const o = v * STRIDE, y = verts[o + 1] - .12, z = verts[o + 2], ny = verts[o + 4], nz = verts[o + 5];
      verts[o + 1] = y * cb - z * sb + .12 + bob; verts[o + 2] = y * sb + z * cb;
      verts[o + 4] = ny * cb - nz * sb; verts[o + 5] = ny * sb + nz * cb;
    }
  }

  /* ---------- WebGL setup ---------- */
  const gnd = sec.querySelector(".rb-ground");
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
    [["aP", 3, 0], ["aN", 3, 3], ["aUV", 2, 6], ["aM", 1, 8]].forEach(([n, sz, off]) => { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, sz, gl.FLOAT, false, STRIDE * 4, off * 4); });
    ["uMVP", "uRot", "uEye", "uFront", "uFrontDeep", "uBack", "uBackDeep", "uSheen", "uBody", "uAmb", "uT"].forEach(n => U[n] = gl.getUniformLocation(prog, n));
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
    gl.uniform3f(U.uEye, 0, 0, CAM);
    theme();
    return ok = true;
  }
  /* ---------- palette: brand pink + sand by default, or the colour picked below ---------- */
  const hex = h => { h = h.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const lum = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  const BRAND = [[.965, .675, .769], [.86, .46, .60], [.89, .765, .585], [.74, .60, .43]];   /* top, top deep, underside, underside deep */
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
    gl.uniform3fv(U.uBody, cur[1].map(v => v * .42));                                   /* body + antennae: a deep shade of the picked colour */
    dirty = true;
  }
  function fade(dt) {                                                               /* ease the colours towards the target */
    let moving = false; const k = RM ? 1 : Math.min(1, dt * 5);
    for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) { const d = tgt[a][b] - cur[a][b]; if (Math.abs(d) > .002) { cur[a][b] += d * k; moving = true; } else cur[a][b] = tgt[a][b]; }
    if (moving || RM) sendColors();
  }
  /* brand palette: pink on top, sand underneath, cream sheen (a little calmer in the dark theme) */
  function theme() {
    if (!gl) return;
    gl.useProgram(prog);
    gl.uniform3f(U.uSheen, .99, .95, .90);
    gl.uniform1f(U.uAmb, DARK() ? .5 : .62);
    sendColors();
  }

  /* ---------- state + interaction ---------- */
  let yaw = .35, pitch = .26, vy = 0, vp = 0, drag = null, hoverY = 0, tt = 0, vis = false, dirty = true, last = performance.now(), W = 0, H = 0;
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
    if (gnd) { const lift = (bobNow + .1) * 2; gnd.style.transform = `translateX(-50%) scale(${(.72 + .28 * Math.max(openNow, 0) - lift * .25).toFixed(3)}, ${(1 - lift * .3).toFixed(3)})`; gnd.style.opacity = (.85 - lift * .5).toFixed(3); }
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
        if (!RM && Math.abs(vy) < .25) yaw += wrap(.1 + .55 * Math.sin(tt * .42) - yaw) * Math.min(1, dt * .9);   /* drifts back to facing you and sways */
        if (!RM && Math.abs(vp) < .25) pitch += (.26 + hoverY * .2 - pitch) * Math.min(1, dt * .8);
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

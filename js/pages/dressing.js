(() => {
  const root = document.getElementById("dressup"); if (!root) return;
  const $ = s => root.querySelector(s), look = {}, sizes = ["S","M","L","XL"];
  const src = s => s && "../" + s;
  const Z = { shoes: 1, dress: 2, abaya: 3, bag: 4, hijab: 5 };
  let step = DRESS_STEPS[0][0], size = "M", timer, three = null;
  const btn = (cls, html, on, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = html; b.setAttribute("aria-pressed", !!on); b.onclick = fn; return b; };
  const stage = $(".du-stage");
  let turnBy = () => {};   /* set by whichever view is on the stage */
  if (DRESSING_BASE) { const i = new Image(); i.src = src(DRESSING_BASE); i.alt = "المانيكان"; i.dataset.base = ""; stage.append(i); $(".du-wait").hidden = true; }
  else if (DRESSING_TURN.length) {
    const views = [...DRESSING_TURN, DRESSING_TURN[1]].map((s, j) => { const i = new Image(); i.src = src(s); i.alt = j ? "" : "المانيكان"; i.className = "du-view"; i.hidden = !!j; if (j === 3) i.style.transform = "scaleX(-1)"; return i; });
    let at = 0, sum = 0;
    turnBy = px => { sum += px; while (Math.abs(sum) >= 60) { views[at].hidden = true; at = (at + Math.sign(sum) + 4) % 4; views[at].hidden = false; sum -= Math.sign(sum) * 60; } };
    stage.append(...views); $(".du-wait").hidden = true;
  }

  /* drag or arrow keys turn the model; vertical swipes still scroll the page (touch-action: pan-y) */
  let x = null;
  const canTurn = () => { stage.tabIndex = 0; stage.style.cursor = "grab"; stage.setAttribute("aria-label", "اسحبي أو استخدمي الأسهم علشان تلفّي الموديل"); };
  if (!DRESSING_BASE) canTurn();
  stage.onpointerdown = e => { x = e.clientX; stage.setPointerCapture(e.pointerId); };
  stage.onpointermove = e => { if (x !== null) { turnBy(e.clientX - x); x = e.clientX; } };
  stage.onpointerup = stage.onpointercancel = () => x = null;
  stage.onkeydown = e => { const d = { ArrowLeft: -60, ArrowRight: 60 }[e.key]; if (d) { turnBy(d); e.preventDefault(); } };

  /* 3D: replaces the photos when mannequin.glb is there (needs a server, not file://) */
  async function start3d() {
    if (!(await fetch(src(DRESSING_MODEL), { method: "HEAD" })).ok) return;
    const [T, { GLTFLoader }, { DRACOLoader }, { MeshoptDecoder }] = await Promise.all([
      import("three"), import("three/addons/loaders/GLTFLoader.js"), import("three/addons/loaders/DRACOLoader.js"), import("three/addons/libs/meshopt_decoder.module.js")]);
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
      .setDRACOLoader(new DRACOLoader().setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/"));
    const body = (await loader.loadAsync(src(DRESSING_MODEL))).scene;

    const scene = new T.Scene(), group = new T.Group(), turn = new T.Group();
    const camera = new T.PerspectiveCamera(30, 2 / 3, .1, 20), gl = new T.WebGLRenderer({ antialias: true, alpha: true });
    const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(2, 3, 4);
    scene.add(new T.HemisphereLight(0xffffff, 0xb8a89a, 2), sun, turn); turn.add(group); group.add(body);
    /* fit by the mannequin only (1.7 high, feet at the floor); the pieces share the same transform */
    const box = new T.Box3().setFromObject(body), c = box.getCenter(new T.Vector3()), k = 1.7 / (box.max.y - box.min.y);
    group.scale.setScalar(k); group.position.set(-c.x * k, -box.min.y * k, -c.z * k);
    camera.position.set(0, .9, 3.7); camera.lookAt(0, .88, 0);

    const render = () => gl.render(scene, camera);
    gl.setPixelRatio(Math.min(devicePixelRatio, 2));
    stage.replaceChildren(gl.domElement); canTurn();
    new ResizeObserver(() => { const { clientWidth: w, clientHeight: h } = gl.domElement; gl.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); render(); }).observe(stage);
    turnBy = px => { turn.rotation.y += px * .012; render(); };

    const models = new Map();   /* piece id → model, or null while loading / if the file is missing */
    three = {
      ready: p => !!models.get(p.id),
      sync() {
        Object.values(look).forEach(p => {
          if (models.has(p.id)) return;
          models.set(p.id, null);
          loader.loadAsync(src(p.glb)).then(g => { models.set(p.id, g.scene); group.add(g.scene); this.sync(); draw(); }).catch(() => {});
        });
        models.forEach((m, id) => { if (m) m.visible = Object.values(look).some(p => p.id === id); });
        render();
      }
    };
    three.sync(); draw();
  }
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); start3d().catch(() => {}); } }, { rootMargin: "400px" }).observe(root);

  /* the whole set on → the turning photos replace the layers */
  const spin = new Image(), hint = document.createElement("span");
  spin.className = "du-spin"; spin.alt = "الطقم كامل على المانيكان"; hint.className = "du-hint"; hint.textContent = "↔ اسحبي";
  let frames = null, at = 0, spinWait;
  const full = () => !three && DRESSING_SHOW.every(k => Object.values(look).some(p => p.id === "dr-" + k));
  function spinSync() {
    clearTimeout(spinWait);
    if (!full()) {
      if (!spin.isConnected) return;
      spin.remove(); hint.remove(); stage.classList.remove("spinning"); turnBy = () => {};
      stage.removeAttribute("tabindex"); stage.removeAttribute("aria-label"); stage.style.cursor = "";
      return;
    }
    if (spin.isConnected) return;
    frames = frames || DRESSING_SPIN.frames.map(f => { const i = new Image(); i.src = src(f); return i; });
    spinWait = setTimeout(() => frames[0].decode().then(() => {   /* after the last piece has wiped in */
      if (!full()) return;
      at = 0; spin.src = frames[0].src; stage.append(spin, hint); stage.classList.add("spinning"); canTurn();
      /* drag moves the model and a flick keeps it going; left alone for 3 s it turns by itself.
         pos and vel are in frames; without a full turn it goes back and forth */
      const n = frames.length, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let pos = 0, vel = 0, dir = 1, idle = 0, touched = 0, last = performance.now();
      const keep = p => DRESSING_SPIN.loop ? ((p % n) + n) % n : Math.max(0, Math.min(n - 1, p));
      turnBy = px => {
        const now = performance.now(), d = -px / 8;
        pos = keep(pos + d); vel = calm ? 0 : d / Math.max(8, now - touched) * 600 + vel * .4; touched = now; idle = 0;
      };
      const tick = now => {
        if (!spin.isConnected) return;
        const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
        if (x === null) {
          if (now - touched > 100) idle += dt;
          const auto = !calm && idle > 3 ? 8 * dir : 0;
          vel = Math.max(-120, Math.min(120, vel)); vel += (auto - vel) * Math.min(1, dt * (auto ? .8 : 2.2));
          pos = keep(pos + vel * dt);
          if (!DRESSING_SPIN.loop && (pos === 0 || pos === n - 1) && auto) { dir = pos ? -1 : 1; vel = 0; idle = 2; }
        } else idle = 0;
        const to = Math.round(pos) % n;
        if (to !== at && frames[to].complete) { at = to; spin.src = frames[at].src; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }).catch(() => {}), 800);
  }

  function layer(s) {
    if (three) return three.sync();
    stage.querySelectorAll(`[data-s="${s}"]`).forEach(e => e.remove());
    const p = look[s], base = stage.querySelector("[data-base]");
    if (s === "shoes" && base) base.src = src((p && p.swap) || DRESSING_BASE);
    if (!p || !p.layer || p.swap) return;
    [[p.back, 0], [p.layer, Z[s]]].forEach(([art, z]) => {
      if (!art) return;
      const i = new Image(); i.src = src(art); i.alt = z ? p.name : ""; i.dataset.s = s; i.className = "du-in"; i.style.zIndex = z; stage.append(i);
    });
    const line = document.createElement("span"); line.className = "du-glint"; stage.append(line); setTimeout(() => line.remove(), 800);
  }
  function wear(p) {
    const s = p.step; clearTimeout(timer);
    if (look[s] === p) delete look[s];
    else { look[s] = p; const next = DRESS_STEPS.find(([k]) => !look[k]); if (next) timer = setTimeout(() => { step = next[0]; draw(); }, 900); }
    layer(s); draw();
  }
  const inStage = p => three ? three.ready(p) : !!p.layer;   /* only pieces you can see go to the cart */
  function draw() {
    $(".du-steps").replaceChildren(...DRESS_STEPS.map(([k, t]) => btn(look[k] ? "done" : "", t, k === step, () => { clearTimeout(timer); step = k; draw(); })));
    $(".du-pieces").replaceChildren(...DRESSING.filter(p => p.step === step && DRESSING_SHOW.includes(p.id.slice(3))).map(p => {
      const el = btn("du-piece", "", look[step] === p, () => wear(p));
      el.style.setProperty("--sw", p.swatch); el.title = p.name; el.setAttribute("aria-label", p.name); return el;
    }));
    const on = look[step];
    $(".du-name").innerHTML = on ? `<b>${on.name}</b> ${fmt(on.price)}` : "اختاري اللون";
    const worn = DRESS_STEPS.map(([k]) => look[k]).filter(Boolean);
    $(".du-list").replaceChildren(...worn.map(p => { const li = document.createElement("li"); li.innerHTML = `<span>${p.name}</span>${fmt(p.price)}`; li.append(btn("", "×", false, () => wear(p))); li.lastChild.setAttribute("aria-label", "شيلي " + p.name); return li; }));
    if (!worn.length) $(".du-list").innerHTML = "<li>لم يتم اختيار أي قطعة، ابدئي بالحجاب.</li>";
    $(".du-total").innerHTML = fmt(worn.reduce((t, p) => t + p.price, 0));
    $(".du-sizes").replaceChildren(...sizes.map(v => btn("", v, v === size, () => { size = v; draw(); })));
    $(".du-add").disabled = !worn.some(inStage);
    spinSync();
  }
  $(".du-add").onclick = () => {
    DRESS_STEPS.map(([k]) => look[k]).filter(p => p && inStage(p)).forEach(p => addToCart(p.id, 1, /^(dress|abaya)$/.test(p.step) ? size : undefined, { open: false }));
    openCart();
  };
  $(".du-reset").onclick = () => { clearTimeout(timer); DRESS_STEPS.forEach(([k]) => { delete look[k]; layer(k); }); step = DRESS_STEPS[0][0]; draw(); };
  draw();
})();

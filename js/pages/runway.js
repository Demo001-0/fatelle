/* js/pages/runway.js — Fatelle Show: the looks stand in one line that recedes into a blurred distance.
   One number drives everything: `p` = current look (float). Depth of look i is d = wrap(i - p, N).
   Arabic (RTL): front piece on the left, line recedes to the right. English: mirrored.
   Drag / click a piece / arrow keys / horizontal wheel. Vertical wheel is left alone so the page keeps scrolling.
   With WebGL, js/features/runway3d.js turns the line into a real 3D room (floor mirror, spotlights, shadows, true depth): this file
   stays the controller and only tells it the position `p`. Without WebGL (or if the GPU context is lost) the flat DOM line below is used. */
(() => {
  const sec = document.getElementById("runway"); if (!sec || typeof SHOW_LOOKS === "undefined") return;
  const looks = SHOW_LOOKS.map(l => ({ ...l, p: SHELF.find(p => p.id === l.id) })).filter(l => l.p);
  const N = looks.length; if (N < 3) { sec.hidden = true; return; }

  const $ = s => sec.querySelector(s), stage = $(".rw-stage"), line = $(".rw-line"), rail = $(".rw-rail"),
    ring = $(".rw-ring"), roll = $(".rw-roll"), shop = $(".rw-shop");
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, RTL = document.documentElement.dir === "rtl";
  const wrap = (x, n) => ((x % n) + n) % n, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* depth stops from d = -1 (leaving past the rail) to d = 5 (arriving out of the haze), as fractions of the stage */
  const KX = [1.2, .744, .496, .346, .235, .15, .085], KF = [1.14, .89, .777, .704, .651, .616, .59],
    KH = [1.18, .832, .574, .436, .334, .258, .19], KB = [0, 0, 1.5, 4, 8, 12, 17], KO = [1, 1, 1, 1, .86, .5, 0];
  /* phone: the light version — only two soft, barely-blurred ghosts behind the front piece (cheaper to draw, calmer colours) */
  const KBP = [0, 0, 1, 2.5, 4, 5, 6], KOP = [1, 1, .62, .34, .12, 0, 0];
  const GL_ON_PHONE = false;                       /* true = also build the WebGL room on phones (heavier) */

  const models = looks.map((l, i) => {
    const e = document.createElement("div"); e.className = "rw-m"; e.dataset.i = i;
    (l.feet || []).forEach(([x0, x1, yb, deg = 0]) => {   /* contact shadow under each shoe: centred on the sole line, tilted to match the shoe */
      const sh = document.createElement("i"), pad = .025; sh.className = "rw-sh";
      sh.style.cssText = `left:${(((x0 + x1) / 2) * 100).toFixed(2)}%;width:${((x1 - x0 + pad * 2) * 100).toFixed(2)}%;top:${(yb * 100).toFixed(2)}%;--r:${deg}deg`; e.append(sh);
    });
    const img = new Image(); img.alt = ""; img.draggable = false; img.src = "../" + l.img;
    e.append(img); line.append(e);
    const m = { e, img, r: .42, f: "", o: "" };
    img.addEventListener("load", () => { m.r = img.naturalWidth / img.naturalHeight; size(); });
    return m;
  });

  const cards = looks.map(({ p }, i) => {
    const e = document.createElement("article"); e.className = "rw-card" + (i % 2 ? " alt" : "");
    const w = isWish(p.id);
    e.innerHTML = `<button type="button" class="rw-fav${w ? " on" : ""}" data-wish="${p.id}" aria-pressed="${w}" aria-label="أضيفي إلى المفضلة">${icons.heart}</button>
      <a class="rw-shot" href="product.html?id=${p.id}" aria-label="${esc(p.name)}"><img src="${p.img}" alt="" loading="lazy" draggable="false"></a>
      <div class="rw-meta"><div><h3><a href="product.html?id=${p.id}">${p.name}</a></h3><span class="rw-price">${fmt(p.price)}</span></div>
      <button type="button" class="rw-add" data-qadd="${p.id}" aria-label="إضافة سريعة"></button></div>`;
    rail.append(e); return e;
  });
  for (let i = 0; i <= N; i++) { const b = document.createElement("b"); b.textContent = i % N + 1; roll.append(b); }

  let W = 0, H = 0, base = 0, cardS = 0, phone = false, p = 0, target = 0, last = 0, raf = 0, vis = true, shown = -1;
  let mx = 0, my = 0, cx = 0, cy = 0, R3 = null;                 /* R3 = the 3D room, once it is up */

  function size() {
    W = stage.clientWidth; H = stage.clientHeight; base = H * 1.2; phone = innerWidth <= 820;
    models.forEach(m => { m.e.style.width = base * m.r + "px"; m.e.style.height = base + "px"; });
    cardS = phone ? 160 : rail.clientHeight / 3;
    cards.forEach(c => c.style.height = phone ? "100%" : cardS + "px");
    if (R3) R3.resize();
    paint();
  }

  function paint() {
    if (R3) R3.set(p);
    else models.forEach((m, i) => {
      let d = wrap(i - p, N); if (d > N - 1) d -= N;
      const k = clamp(d + 1, 0, 6), a = Math.floor(k), b = Math.min(6, a + 1), t = k - a, mix = A => A[a] + (A[b] - A[a]) * t;
      const ky = phone ? (H - 150) / (H * KF[1]) : 1;   /* phone: the front piece's feet stand 150px above the bottom (room for the title + shop pill) */
      const h = mix(KH) * H * (phone ? .8 : 1), s = h / base, w = h * m.r, fx = mix(KX), x = (RTL ? 1 - fx : fx) * W - w / 2, y = mix(KF) * H * ky - h;
      m.e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
      const bl = mix(phone ? KBP : KB) / s, f = bl < .2 ? "none" : `blur(${bl.toFixed(1)}px)`, o = mix(phone ? KOP : KO).toFixed(3);
      if (f !== m.f) m.e.style.filter = m.f = f;
      if (o !== m.o) m.e.style.opacity = m.o = o;
      m.e.style.zIndex = 100 - Math.round(d * 10);
    });
    const all = cardS * N;
    cards.forEach((c, i) => {
      let y = wrap(i * cardS - p * cardS, all); if (y > all - cardS) y -= all;
      c.style.transform = phone ? `translate3d(${(RTL ? -y : y).toFixed(1)}px,0,0)` : `translate3d(0,${y.toFixed(1)}px,0)`;
    });
    roll.style.transform = `translate3d(0,${(-wrap(p, N) * roll.firstChild.offsetHeight).toFixed(1)}px,0)`;
    const cur = wrap(Math.round(p), N);
    if (cur !== shown) { shown = cur; shop.href = `product.html?id=${looks[cur].p.id}`; }
  }

  /* the loop only runs while something is moving */
  function frame(now) {
    raf = 0;
    const dt = Math.min(50, now - last) || 16; last = now;
    const was = p;
    p = RM ? target : p + (target - p) * (1 - Math.exp(-dt * .0072));
    if (Math.abs(target - p) < .0004) p = target;
    if (p !== was) paint();
    cx += (mx - cx) * .32; cy += (my - cy) * .32;
    ring.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
    if (p !== target || Math.abs(mx - cx) > .3 || Math.abs(my - cy) > .3) wake();
  }
  function wake() { if (!raf && vis) { raf = requestAnimationFrame(frame); } }
  const go = t => { target = t; wake(); };

  /* drag: the line follows the pointer, release snaps to a whole look */
  let down = false, sx = 0, st = 0, moved = 0, wheelT = 0;
  const dir = RTL ? -1 : 1;                       /* drag toward the front piece's side = forward */
  stage.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") ring.classList.add("show"); });
  stage.addEventListener("pointerleave", () => ring.classList.remove("show"));
  stage.addEventListener("pointermove", e => {
    const r = stage.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; wake();
    if (!down) return;
    const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
    target = st + dir * dx / Math.max(150, W * .2);
  });
  stage.addEventListener("pointerdown", e => {
    if (e.button !== 0 || e.target.closest("a,button")) return;
    down = true; sx = e.clientX; st = target; moved = 0; stage.setPointerCapture(e.pointerId); ring.classList.add("drag");
  });
  const release = e => {
    if (!down) return; down = false; ring.classList.remove("drag");
    if (moved < 6 && e.type === "pointerup") {
      const hit = R3 ? R3.hit(e.clientX, e.clientY) : (document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList.contains("rw-m")) || {}).dataset?.i ?? -1;
      if (+hit >= 0) {
        const d = Math.round(wrap(+hit - target, N));
        if (d > 0 && d < N) go(Math.round(target) + d);
        else location.href = `product.html?id=${looks[+hit].p.id}`;   /* the front piece opens its page */
      }
    } else go(Math.round(target));
  };
  stage.addEventListener("pointerup", release); stage.addEventListener("pointercancel", release);
  stage.addEventListener("wheel", e => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (!delta) return;                           /* normal scrolling moves the page */
    e.preventDefault(); go(target + clamp(delta, -120, 120) / 420 * dir);
    clearTimeout(wheelT); wheelT = setTimeout(() => go(Math.round(target)), 150);
  }, { passive: false });
  stage.addEventListener("keydown", e => {
    const fwd = ["ArrowDown", RTL ? "ArrowLeft" : "ArrowRight"], back = ["ArrowUp", RTL ? "ArrowRight" : "ArrowLeft"];
    if (fwd.includes(e.key)) { e.preventDefault(); go(Math.round(target) + 1); }
    if (back.includes(e.key)) { e.preventDefault(); go(Math.round(target) - 1); }
  });
  /* tabbing to a card that is off the rail brings it into view */
  rail.addEventListener("focusin", e => {
    const i = cards.indexOf(e.target.closest(".rw-card")); if (i < 0) return;
    rail.scrollTop = rail.scrollLeft = 0;
    const d = wrap(i - Math.round(target), N); if (d > (phone ? 1 : 2)) go(Math.round(target) + d);
  });

  addEventListener("resize", size);
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; if (vis) wake(); }, { rootMargin: "80px 0px" }).observe(sec);
  size(); if (document.fonts) document.fonts.ready.then(size);

  /* the 3D room: built the first time the section comes near the screen; any failure leaves the flat runway as it is */
  if (window.FtRunway3D && "IntersectionObserver" in window && (GL_ON_PHONE || innerWidth > 820)) {
    const near = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return; near.disconnect();
      FtRunway3D.mount({ stage, imgs: models.map(m => m.img), looks, rtl: RTL, onLost: () => { R3 = null; sec.classList.remove("rw3d"); size(); } })
        .then(r => { if (!r) return; R3 = r; sec.classList.add("rw3d"); size(); }).catch(() => {});
    }, { rootMargin: "600px 0px" });
    near.observe(sec);
  }
})();

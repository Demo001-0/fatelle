/* js/features/flying-butterfly.js — a small butterfly that flies over the page and rests on product cards (.card).
   It never blocks clicks, flies away when the pointer comes close, and stays off for reduced motion.
   Settings: SPEED (px per second) · REST (seconds on a card) · size and colours in css/components/flying-butterfly.css */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (/checkout/.test(location.pathname)) return;   /* no distraction while paying */
  const SPEED = 230, REST = [3, 6];
  const rand = (a, b) => a + Math.random() * (b - a);

  const el = document.createElement("div");
  el.className = "fly-bf";
  el.setAttribute("aria-hidden", "true");
  /* right-hand wings (the left pair is mirrored); the body axis is x = 0 */
  const FORE = "M1 32C6 18 24 3 44 4C50 5 50 11 46 18C42 28 38 34 32 38C20 40 8 37 1 35Z";
  const HIND = "M1 35C14 33 34 37 39 48C42 58 36 66 28 68C26 75 22 77 21 72C19 69 16 68 11 62C5 54 2 44 1 38Z";
  const dots = list => list.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join("");
  const wing = (id, d, veins, spots) => `<svg class="wing ${id}" viewBox="0 0 50 80"><path d="${d}" fill="url(#bf-g)"/>
    <g clip-path="url(#bf-${id})"><path class="veins" d="${veins}"/><path class="edge" d="${d}"/></g><g class="spots">${dots(spots)}</g></svg>`;
  const hind = wing("hind", HIND, "M1 36Q18 39 38 49M1 37Q18 45 34 62M1 37Q12 50 23 71M1 38Q5 52 11 61M18 42Q26 50 29 66",
    [[36.5, 50, 1], [37, 56, 1.1], [33.5, 62, 1.1], [28, 65, 1], [16.5, 64, .9], [11, 58, .8]]);
  const fore = wing("fore", FORE, "M1 33Q18 12 44 6M1 33Q24 18 47 12M1 34Q24 24 44 21M1 34Q22 30 38 32M1 35Q16 36 30 38M22 20Q30 13 34 5",
    [[44, 7.5, 1.3], [45.5, 13, 1.1], [43, 20, 1], [39.5, 27, .9], [35, 33, .8], [37, 7, .9]]);
  el.innerHTML = `<svg width="0" height="0"><defs>
      <radialGradient id="bf-g" gradientUnits="userSpaceOnUse" cx="0" cy="35" r="50">
        <stop offset="0" stop-color="#4a1f33"/><stop offset=".3" style="stop-color:var(--pink)"/>
        <stop offset=".62" stop-color="#ffe4ee"/><stop offset=".9" stop-color="#d9628c"/></radialGradient>
      <clipPath id="bf-fore"><path d="${FORE}"/></clipPath><clipPath id="bf-hind"><path d="${HIND}"/></clipPath></defs></svg>
    ${hind}${hind}${fore}${fore}
    <svg class="body" viewBox="0 0 100 80">
      <path class="ant" d="M49 24Q46 12 38 7M51 24Q54 12 62 7M48 33L41 29M52 33L59 29M48 39L42 45M52 39L58 45"/>
      <ellipse cx="38" cy="7" rx="2.2" ry="1.4" transform="rotate(35 38 7)"/><ellipse cx="62" cy="7" rx="2.2" ry="1.4" transform="rotate(-35 62 7)"/>
      <ellipse cx="50" cy="51" rx="3" ry="13"/><ellipse cx="50" cy="35" rx="4" ry="7.5"/><circle cx="50" cy="26" r="3.6"/>
      <path class="rings" d="M47.5 46h5M47 51h6M47.5 56h5M48 60h4"/></svg>`;
  const wings = [...el.querySelectorAll(".wing")];
  document.body.appendChild(el);

  let x = -60, y = innerHeight * .4, vx = 0, vy = 0;
  let card = null, last = null, point = null, resting = false;
  let until = 0, prev = performance.now(), phase = 0, mx = -999, my = -999;
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  addEventListener("pointerdown", e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  addEventListener("pointerup", e => { if (e.pointerType !== "mouse") mx = my = -999; }, { passive: true });

  /* the spot on a card where the butterfly stands: its top edge */
  const perch = c => { const r = c.getBoundingClientRect(); return { x: r.left + r.width * .5, y: r.top - 10, w: r.width }; };
  const visible = c => { if (!c.isConnected) return false; const p = perch(c); return p.w > 0 && p.y > 70 && p.y < innerHeight - 50 && p.x > 20 && p.x < innerWidth - 20; };

  function takeOff(now, scared) {
    if (card) last = card;
    card = null; resting = false;
    point = { x: rand(40, innerWidth - 40), y: rand(90, innerHeight * .7) };
    until = now + rand(900, 2000);
    if (scared) { vx = (x < mx ? -1 : 1) * SPEED * 1.6; vy = -SPEED; }
  }
  function pickCard() {
    const list = [...document.querySelectorAll(".card")].filter(visible);
    const others = list.filter(c => c !== last);
    const from = others.length ? others : list;
    return from[Math.floor(Math.random() * from.length)] || null;
  }

  function frame(now) {
    const dt = Math.min((now - prev) / 1000, .05); prev = now;
    const near = Math.hypot(mx - x, my - y) < 60;

    if (near && (resting || card)) takeOff(now, true);
    else if (card && !visible(card)) takeOff(now);
    else if (resting && now > until) takeOff(now);
    else if (!card && now > until) {
      card = pickCard();
      if (!card) takeOff(now);            /* no card on screen: keep wandering */
    }

    if (resting) {
      const p = perch(card); x = p.x; y = p.y; vx = vy = 0;
    } else {
      const t = card ? perch(card) : point;
      const dx = t.x - x, dy = t.y - y, d = Math.hypot(dx, dy) || 1;
      const want = Math.min(SPEED, d * 3), k = Math.min(1, dt * 3.5);
      vx += (dx / d * want - vx) * k;
      vy += (dy / d * want - vy) * k;
      const wobble = Math.min(1, d / 120);  /* fluttery path that calms down near the landing spot */
      x += (vx + Math.sin(now / 170) * 45 * wobble) * dt;
      y += (vy + Math.cos(now / 115) * 80 * wobble) * dt;
      if (card && d < 5) { resting = true; until = now + rand(REST[0], REST[1]) * 1000; }
    }

    /* flying: deep fast strokes, hind wings a beat behind. Resting: slowly closes and opens */
    phase += dt * (resting ? 2.2 : 25);
    wings.forEach((w, i) => {
      const t = phase - (w.classList.contains("hind") ? .55 : 0);
      const angle = resting ? 8 + 72 * Math.pow(.5 - .5 * Math.cos(t), 2) : 24 + 54 * Math.sin(t);
      w.style.transform = `scaleX(${i % 2 ? -1 : 1}) rotateY(${-angle}deg)`;
    });
    const lift = resting ? 0 : Math.sin(phase) * 3;   /* the body bobs with every stroke */
    const tilt = resting ? 0 : Math.max(-30, Math.min(30, vx * .12));
    el.style.transform = `translate3d(${x - el.offsetWidth / 2}px, ${y - el.offsetHeight / 2 + lift}px, 0) rotate(${tilt}deg) rotateX(28deg)`;
    requestAnimationFrame(frame);
  }
  until = prev + 1200;
  point = { x: innerWidth * .5, y: innerHeight * .35 };
  requestAnimationFrame(frame);
})();

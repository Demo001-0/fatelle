/* js/pages/reels.js — Fatelle Reels: curved video carousel. Items come from js/data/reels.js (REELS).
   Geometry (frame units, 1440 wide; 400 on phones): cards sit on a 196 pitch, are pushed outward x = C + t(1 + .083(t/R)^2),
   width = 170 + 48 d^2, each vertical edge height = 280 + 92 q^2.6, centre y = mid - 12 d^2.
   Auto-scrolls right -> left, drag follows 1:1 with momentum. Tap a card with a video = fullscreen player with sound.
   Cards without a video yet (video: "") show their poster only. */
(() => {
const sec = document.getElementById("reels"); if (!sec || typeof REELS === "undefined" || !REELS.length) return;
const vp = sec.querySelector(".rl-vp"), tr = sec.querySelector(".rl-track"), RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const url = p => p ? "../" + p : "";
REELS.forEach(r => {
  const f = document.createElement("figure"), has = !!r.video; f.className = "rl" + (has ? "" : " rl-ph");
  f.innerHTML = has
    ? `<video src="${url(r.video)}" ${r.poster ? `poster="${url(r.poster)}"` : ""} muted loop playsinline preload="none" tabindex="-1"></video><i aria-hidden="true"></i>`
    : `<img src="${url(r.poster)}" alt="" draggable="false" loading="lazy">`;
  tr.append(f);
});
const cards = [...tr.children], N = cards.length, media = cards.map(c => c.querySelector("video,img")), vids = media.filter(m => m.tagName === "VIDEO"), pls = cards.map(c => c.querySelector("i"));
/* play only what is on screen (nothing under reduced motion: posters stay) */
if (!RM && vids.length) { const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: .25 }); vids.forEach(v => io.observe(v)); }
/* lightbox */
const lb = document.createElement("div"); lb.className = "rl-lb"; lb.innerHTML = '<video controls playsinline></video><button class="rl-x" type="button" aria-label="إغلاق">✕</button>'; document.body.appendChild(lb);
const lv = lb.querySelector("video"); let open = 0, moved = 0;
const show = src => { lv.src = src; lv.muted = false; lb.classList.add("on"); open = 1; lv.play().catch(() => {}); }, hide = () => { lb.classList.remove("on"); open = 0; lv.pause(); lv.removeAttribute("src"); lv.load(); };
lb.addEventListener("click", e => { if (e.target !== lv) hide(); }); addEventListener("keydown", e => { if (e.key === "Escape" && open) hide(); });
tr.addEventListener("click", e => { const c = e.target.closest(".rl"), v = c && c.querySelector("video"); if (v && !moved) show(v.src); });
/* geometry */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let PITCH = 196, L = N * PITCH, BH = 420, VW = 250, VH = 400, W0 = 170, WK = 48, H0 = 280, HK = 92, CYK = 12, KX = .083, RAD = 15, PI = 30, PM = 14, SPD = 50;
let u = 1, C = 720, R = 706, pos = 0, mv = 0, vel = 0, drag = null, last = performance.now(), vis = true;
const size = () => {
  const w = vp.clientWidth, ph = w <= 600, F = ph ? 400 : (w > 820 ? 1440 : 680);
  if (ph) { PITCH = 250; BH = 520; VW = 320; VH = 500; W0 = 236; WK = 30; H0 = 370; HK = 120; CYK = 12; KX = .083; RAD = 18; PI = 40; PM = 18; SPD = 56; }
  else { PITCH = 196; BH = 420; VW = 250; VH = 400; W0 = 170; WK = 48; H0 = 280; HK = 92; CYK = 12; KX = .083; RAD = 15; PI = 30; PM = 14; SPD = 50; }
  L = N * PITCH; u = w / F; C = F / 2; R = C - 14; vp.style.height = (BH * u).toFixed(1) + "px"; vp.style.setProperty("--pi", PI + "px");
  cards.forEach((c, i) => { c.style.width = (VW * u).toFixed(2) + "px"; media[i].style.top = ((BH - VH) / 2 * u).toFixed(2) + "px"; media[i].style.height = (VH * u).toFixed(2) + "px"; });
};
size(); addEventListener("resize", size);
const nrm = (a, p) => { const x = a[0] - p[0], y = a[1] - p[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const quad = (P, r) => { let s = ""; for (let k = 0; k < 4; k++) { const a = P[(k + 3) % 4], p = P[k], b = P[(k + 1) % 4], ua = nrm(a, p), ub = nrm(b, p); s += (k ? "L" : "M") + (p[0] + ua[0] * r).toFixed(1) + " " + (p[1] + ua[1] * r).toFixed(1) + "Q" + p[0].toFixed(1) + " " + p[1].toFixed(1) + " " + (p[0] + ub[0] * r).toFixed(1) + " " + (p[1] + ub[1] * r).toFixed(1); } return s + "Z"; };
const draw = () => { for (let i = 0; i < N; i++) {
  const t = (((i * PITCH - pos - C + L / 2) % L) + L) % L - L / 2, x = C + t * (1 + KX * (t / R) ** 2), d = Math.min(1.6, Math.abs(x - C) / R), w = W0 + WK * d * d, xl = x - w / 2, xr = x + w / 2;
  const ql = Math.min(1.6, Math.abs(xl - C) / R), qr = Math.min(1.6, Math.abs(xr - C) / R), hl = Math.min(BH, H0 + HK * ql ** 2.6), hr = Math.min(BH, H0 + HK * qr ** 2.6), cy = BH / 2 - CYK * d * d;
  const yl0 = cy - hl / 2, yl1 = cy + hl / 2, yr0 = cy - hr / 2, yr1 = cy + hr / 2, ox = (VW - w) / 2, c = cards[i];
  c.style.transform = `translate3d(${((x - VW / 2) * u).toFixed(2)}px,0,0)`;
  c.style.clipPath = `path('${quad([[ox * u, yl0 * u], [(ox + w) * u, yr0 * u], [(ox + w) * u, yr1 * u], [ox * u, yl1 * u]], RAD * u)}')`;
  if (pls[i]) pls[i].style.transform = `translate(${((ox + PM) * u).toFixed(1)}px,${(yl1 * u - PM * u - PI).toFixed(1)}px)`;
} };
/* drag + momentum */
vp.addEventListener("pointerdown", e => { drag = { sx: e.clientX, x: e.clientX, t: performance.now() }; moved = 0; mv = 0; vel = 0; });
addEventListener("pointermove", e => { if (!drag) return; if (!moved && Math.abs(e.clientX - drag.sx) > 6) { moved = 1; vp.classList.add("drag"); }
  if (moved) { const now = performance.now(), dp = -(e.clientX - drag.x) / u; vel = .6 * vel + .4 * (dp / Math.max(1, now - drag.t) * 1000); pos += dp; drag.x = e.clientX; drag.t = now; } });
const up = () => { if (!drag) return; if (moved) { mv = performance.now() - drag.t > 100 ? 0 : clamp(vel, -3000, 3000); } drag = null; vp.classList.remove("drag"); setTimeout(() => moved = 0, 60); };
addEventListener("pointerup", up); addEventListener("pointercancel", up);
new IntersectionObserver(([e]) => vis = e.isIntersecting).observe(vp);
const frame = t => { const dt = Math.min(.05, (t - last) / 1000); last = t;
  if (vis) { if (!drag) { pos += ((RM || open ? 0 : SPD) + mv) * dt; mv *= Math.pow(.05, dt); } draw(); }
  requestAnimationFrame(frame); };
draw(); requestAnimationFrame(frame);
})();

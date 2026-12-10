/* js/features/scroll3d.js — Phone-only 3D scroll effects (≤1024px, skipped for reduced motion).
   Every target gets CSS variables updated while you scroll:
     --e  entering (0 → 1 as it rises into view)   --l  leaving (0 → 1 as it exits at the top)
     --p  continuous position (-1 … 1)             --s  side of the screen (-1 left / 1 right)
   The look of each variant lives in css/motion/scroll3d.css. */
(function () {
  if (!matchMedia("(max-width:1024px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement, bnav = document.querySelector(".bnav"), rh = document.querySelector(".rh");
  root.classList.add("s3d");

  const MAP = [
    [".section-title", "title"],
    [".card,.ccard", "side"],
    [".sale", "tilt"],
    [".sale-art b", "spin"],
    [".features > div", "flip"],
    [".story .container > *,.section .center,.hero .container > *,.page-head .container > *,.info-page > *,.product > *,.crumbs", "rise"]
  ];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
  let items = [], docH = 0, ticking = false, lastY = scrollY;

  /* layout position without transforms (offsetTop ignores them, so the effect can't feed back into itself) */
  const pos = el => { let x = 0, y = 0, n = el; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y }; };
  function measure() {
    items.forEach(i => { const p = pos(i.el); i.top = p.y; i.h = i.el.offsetHeight; i.s = p.x + i.el.offsetWidth / 2 < innerWidth / 2 ? -1 : 1; i.el.style.setProperty("--s", i.s); });
    docH = root.scrollHeight;
  }
  function collect() {
    const seen = new Set(); items = [];
    MAP.forEach(([sel, v]) => document.querySelectorAll(sel).forEach(el => { if (seen.has(el)) return; seen.add(el); el.dataset.s3d = v; items.push({ el, e: "", l: "", p: "" }); }));
    measure(); frame();
  }

  function frame() {
    ticking = false;
    const vh = innerHeight, sy = scrollY, maxS = root.scrollHeight - vh, atBottom = sy >= maxS - 3;
    if (root.scrollHeight !== docH) measure();
    for (const i of items) {
      const tTop = (i.top - sy) / vh, tBot = (i.top + i.h - sy) / vh;
      let e = ease(clamp((tTop - 0.62) / 0.38, 0, 1));
      if (atBottom && tTop < 0.98) e = 0;                       /* nothing stays half-hidden at the very bottom */
      const l = clamp((0.25 - tBot) / 0.25, 0, 1);
      const p = clamp((i.top + i.h / 2 - sy - vh / 2) / (vh / 2 + i.h / 2), -1, 1);
      const E = e.toFixed(3), L = l.toFixed(3), P = p.toFixed(3);
      if (E !== i.e) { i.el.style.setProperty("--e", E); i.e = E; }
      if (L !== i.l) { i.el.style.setProperty("--l", L); i.l = L; }
      if (P !== i.p) { i.el.style.setProperty("--p", P); i.p = P; }
    }
    root.style.setProperty("--sp", maxS > 0 ? clamp(sy / maxS, 0, 1).toFixed(4) : 0);
    if (rh) rh.style.setProperty("--hs", clamp(sy / (rh.offsetHeight * 0.9), 0, 1).toFixed(3));
    /* bottom bar tips away on the way down, comes back on the way up */
    if (bnav) { const dy = sy - lastY; if (sy > 140 && dy > 6) bnav.classList.add("away"); else if (dy < -6 || sy <= 140 || atBottom) bnav.classList.remove("away"); }
    lastY = sy;
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", () => { measure(); req(); });
  addEventListener("load", () => { measure(); req(); });

  /* products added/removed by filters or search → pick up the new cards */
  let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(collect, 80); }).observe(document.querySelector("main"), { childList: true, subtree: true });

  /* touch-and-hold tilt on cards (finger position leans the photo towards you) */
  let held = null;
  const rest = () => { if (held) { ["--tx", "--ty", "--ts"].forEach(v => held.style.removeProperty(v)); held = null; } };
  document.addEventListener("pointerdown", ev => {
    if (ev.pointerType !== "touch") return;
    const c = ev.target.closest(".card,.ccard"), img = c && c.querySelector(".img,.cc-img"); if (!img) return;
    const r = img.getBoundingClientRect(), fx = (ev.clientX - r.left) / r.width - 0.5, fy = (ev.clientY - r.top) / r.height - 0.5;
    held = img; img.style.setProperty("--tx", (fx * 16).toFixed(1) + "deg"); img.style.setProperty("--ty", (-fy * 14).toFixed(1) + "deg"); img.style.setProperty("--ts", ".96");
  }, { passive: true });
  ["pointerup", "pointercancel", "pointerleave"].forEach(n => document.addEventListener(n, rest, { passive: true }));

  collect();
})();

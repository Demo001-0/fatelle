/* js/features/scroll3d.js — 3D scroll effects on every screen size (skipped for reduced motion).
   Phones/tablets (≤1024px) get the full-strength moves; desktop gets the same moves with gentler angles (html.wide, see css/motion/depth3d.css).
   Every target gets CSS variables updated while you scroll:
     --e  entering (0 → 1 as it rises into view)   --l  leaving (0 → 1 as it exits at the top)
     --p  continuous position (-1 … 1)             --s  side of the screen (-1 left / 1 right)
   The look of each variant lives in css/motion/scroll3d.css. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const wide = !matchMedia("(max-width:1024px)").matches;
  const root = document.documentElement, bnav = document.querySelector(".bnav"), rh = document.querySelector(".rh"), hd = document.getElementById("header");
  root.classList.add("s3d"); if (wide) root.classList.add("wide");
  /* the shop list can hold many cards and is re-filtered often: its cards stay flat (cheaper scrolling, instant filtering) */
  const flat = !!document.getElementById("grid");
  if (flat) root.classList.add("flat-cards");

  const MAP = [
    /* section titles (.section-title) no longer get a scroll effect: they stay still */
    [flat ? ".ccard" : ".card,.ccard", "side"],
    [".sale", "tilt"],
    [".sale-art b", "spin"],
    [".features > div", "flip"],
    [".story .container > *,.section .center,.hero .container > *,.page-head .container > *,.info-page > *,.product > *,.crumbs", "rise"]
  ];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
  let items = [], docH = 0, rhH = 0, ticking = false, lastY = scrollY, lastHs = "";

  /* layout position without transforms (offsetTop ignores them, so the effect can't feed back into itself) */
  const pos = el => { let x = 0, y = 0, n = el; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y }; };
  function measure() {
    items.forEach(i => { const p = pos(i.el); i.top = p.y; i.h = i.el.offsetHeight; i.s = p.x + i.el.offsetWidth / 2 < innerWidth / 2 ? -1 : 1; i.el.style.setProperty("--s", i.s); });
    docH = root.scrollHeight; rhH = rh ? rh.offsetHeight : 0;
  }
  function collect() {
    const seen = new Set(); items = [];
    MAP.forEach(([sel, v]) => document.querySelectorAll(sel).forEach(el => { if (seen.has(el) || (wide && el.matches(".gallery-wrap"))) return;   /* the product gallery is position:sticky on desktop */ seen.add(el); el.dataset.s3d = v; items.push({ el, e: "", l: "", p: "", n: false, usesP: v === "spin" || v === "flip" }); }));
    measure(); frame();
  }

  function frame() {
    ticking = false;
    const vh = innerHeight, sy = scrollY, maxS = docH - vh, atBottom = sy >= maxS - 3;   /* docH is cached (ResizeObserver) — reading scrollHeight here forced a layout every frame */
    for (const i of items) {
      const tTop = (i.top - sy) / vh, tBot = (i.top + i.h - sy) / vh;
      /* only elements within ~one screen of the viewport get a GPU layer and per-frame updates */
      const near = tTop < 1.5 && tBot > -0.5;
      if (near !== i.n) { i.n = near; i.el.classList.toggle("near", near); }
      if (!near && i.e !== "") continue;
      let e = ease(clamp((tTop - 0.62) / 0.38, 0, 1));
      if (atBottom && tTop < 0.98) e = 0;                       /* nothing stays half-hidden at the very bottom */
      const l = clamp((0.25 - tBot) / 0.25, 0, 1);
      const E = e.toFixed(3), L = l.toFixed(3);
      if (E !== i.e) { i.el.style.setProperty("--e", E); i.e = E; }
      if (L !== i.l) { i.el.style.setProperty("--l", L); i.l = L; }
      if (i.usesP) {   /* --p only matters for the spinning “30%” and the flipping icons */
        const P = clamp((i.top + i.h / 2 - sy - vh / 2) / (vh / 2 + i.h / 2), -1, 1).toFixed(3);
        if (P !== i.p) { i.el.style.setProperty("--p", P); i.p = P; }
      }
    }
    if (rh && rhH) { const hs = clamp(sy / (rhH * 0.9), 0, 1).toFixed(3); if (hs !== lastHs) { lastHs = hs; rh.style.setProperty("--hs", hs); } }
    /* bottom bar tips away on the way down, comes back on the way up */
    if (bnav) { const dy = sy - lastY; if (sy > 140 && dy > 6) bnav.classList.add("away"); else if (dy < -6 || sy <= 140 || atBottom) bnav.classList.remove("away"); }
    lastY = sy;
  }
  /* the hero's idle sway pauses while the page is moving (it competes with the scroll effects) and resumes ~180ms after you stop */
  let calm;
  const moving = () => { if (!rh) return; rh.classList.add("scrolling"); clearTimeout(calm); calm = setTimeout(() => rh.classList.remove("scrolling"), 180); };
  const req = () => { moving(); if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", () => { measure(); req(); });
  if ("ResizeObserver" in window) new ResizeObserver(() => { const h = root.scrollHeight; if (h !== docH) { measure(); req(); } }).observe(document.body);
  addEventListener("load", () => { measure(); req(); });

  /* products added/removed by filters or search → pick up the new cards */
  let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(collect, 80); }).observe(document.querySelector("main"), { childList: true, subtree: true });

  /* touch-and-hold tilt on cards (finger position leans the photo towards you) */
  let held = null;
  const rest = () => { if (held) { ["--tx", "--ty", "--ts"].forEach(v => held.style.removeProperty(v)); held = null; } };
  document.addEventListener("pointerdown", ev => {
    if (ev.pointerType !== "touch") return;
    const c = ev.target.closest(flat ? ".ccard" : ".card,.ccard"), img = c && c.querySelector(".img,.cc-img"); if (!img) return;
    const r = img.getBoundingClientRect(), fx = (ev.clientX - r.left) / r.width - 0.5, fy = (ev.clientY - r.top) / r.height - 0.5;
    held = img; img.style.setProperty("--tx", (fx * 16).toFixed(1) + "deg"); img.style.setProperty("--ty", (-fy * 14).toFixed(1) + "deg"); img.style.setProperty("--ts", ".96");
  }, { passive: true });
  ["pointerup", "pointercancel", "pointerleave"].forEach(n => document.addEventListener(n, rest, { passive: true }));

  collect();
})();

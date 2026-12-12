/* js/features/depth3d.js — extra real-depth effects (styles: css/motion/depth3d.css)
   1. the big “30%” on the sale banner becomes a solid extruded block that keeps swaying (all screens)
   2. mouse tilt + moving glare on product / category photos (desktop with a real mouse only; touch is handled in scroll3d.js) */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* ---- 1. extruded “30%” ---- */
  const b = document.querySelector(".sale-art b");
  if (b && !b.classList.contains("x3d")) {
    const label = b.textContent.trim(), face = b.innerHTML, LAYERS = 14;
    let layers = "";
    for (let i = LAYERS; i >= 1; i--) layers += `<span class="x3d-l" style="--z:${i}" aria-hidden="true">${face}</span>`;
    b.classList.add("x3d"); b.setAttribute("role", "img"); b.setAttribute("aria-label", label);
    b.innerHTML = `<span class="x3d-in">${layers}<span class="x3d-f" aria-hidden="true">${face}</span></span>`;
  }

  /* ---- 2. mouse tilt + glare ---- */
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  const SEL = ".card .img, .ccard .cc-img";
  let cur = null;
  const reset = el => { if (!el) return; ["--tx", "--ty", "--ts", "--gx", "--gy", "--go"].forEach(v => el.style.removeProperty(v)); el.classList.remove("tilting"); };
  document.addEventListener("pointermove", ev => {
    if (ev.pointerType !== "mouse") return;
    /* the shop grid stays flat (many cards, filtered often) */
    const el = ev.target.closest && ev.target.closest(SEL);
    if (el && document.documentElement.classList.contains("flat-cards") && el.closest(".card")) { reset(cur); cur = null; return; }
    if (el !== cur) { reset(cur); cur = el; }
    if (!el) return;
    const r = el.getBoundingClientRect(), fx = (ev.clientX - r.left) / r.width, fy = (ev.clientY - r.top) / r.height;
    el.classList.add("tilting");
    el.style.setProperty("--tx", ((fx - .5) * 14).toFixed(2) + "deg");
    el.style.setProperty("--ty", ((.5 - fy) * 12).toFixed(2) + "deg");
    el.style.setProperty("--ts", "1.025");
    el.style.setProperty("--gx", (fx * 100).toFixed(1) + "%");
    el.style.setProperty("--gy", (fy * 100).toFixed(1) + "%");
    el.style.setProperty("--go", "1");
  }, { passive: true });
  document.addEventListener("pointerleave", () => { reset(cur); cur = null; }, true);
  document.addEventListener("mouseout", ev => { if (cur && !ev.relatedTarget) { reset(cur); cur = null; } });
})();

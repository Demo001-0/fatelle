/* js/features/totop.js — floating "back to top" button on every page (loaded by js/core/bootstrap.js).
   Shows after about one screen of scrolling; smooth scroll, instant when the visitor prefers reduced motion. Styles: css/components/totop.css */
(function () {
  const b = document.createElement("button");
  b.type = "button"; b.className = "totop"; b.setAttribute("aria-label", "الرجوع للأعلى");
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
  document.body.appendChild(b);
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  let on = false, queued = false;
  const update = () => { queued = false; const v = scrollY > innerHeight * 0.9; if (v !== on) { on = v; b.classList.toggle("on", on); } };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  b.addEventListener("click", () => scrollTo({ top: 0, behavior: RM.matches ? "instant" : "smooth" }));
  update();
})();

/* js/features/shake.js — every 2 seconds all headings that are on screen (h1, h2, feature + footer titles) and the "عرض" link shake.
   The motion is the .shake class in css/motion/depth3d.css; this file only adds / removes the class. Skipped for reduced motion. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const SEL = "h1,h2,.features h4,.footer h4,.rw-shop", EVERY = 2000;
  const shown = el => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.bottom < 0 || r.top > innerHeight) return false;
    if (el.closest(".rh,.hero")) return false;                           /* no shake in the hero */
    if (el.closest(".pinfo")) return false;                              /* no shake on product names (product page title) */
    if (el.closest(".qv:not(.on)")) return false;                       /* hidden quick view */
    return el.checkVisibility ? el.checkVisibility({ checkVisibilityCSS: true }) : true;
  };
  function run() {
    document.querySelectorAll(SEL).forEach(el => {
      if (!shown(el)) return;
      el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
    });
  }
  document.addEventListener("animationend", e => { if (e.animationName === "ft-shake") e.target.classList.remove("shake"); });
  setInterval(() => { if (!document.hidden) run(); }, EVERY);
})();

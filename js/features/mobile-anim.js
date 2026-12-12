/* js/features/mobile-anim.js — extra phone animations that start when an element scrolls into view.
   Styles live in css/motion/mobile-anim.css. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const phone = matchMedia("(max-width:1024px)").matches;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("ma-in"); io.unobserve(e.target); }
  }), { threshold: 0.2 });
  document.querySelectorAll(phone ? ".dua-tag,.footer .cols > div,.footer .copy" : ".dua-tag").forEach(el => { el.classList.add("ma"); io.observe(el); });
})();

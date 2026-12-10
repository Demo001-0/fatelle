/* Fatelle — gentle fade-up as sections scroll into view (skipped for reduced motion). */
(function () {
  /* phones get the 3D scroll effects instead (js/features/scroll3d.js) */
  if (matchMedia("(max-width:1024px)").matches) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const targets = [...document.querySelectorAll(".hero .container > *,.page-head .container > *,.section-title,.ccard,.card,.story .container > *,.sale,.features > div,.info-page > *,.product > *,.crumbs")];
  document.documentElement.classList.add("js-reveal");
  const io = new IntersectionObserver(es => {
    let n = 0;
    es.filter(e => e.isIntersecting).forEach(e => {
      e.target.style.transitionDelay = Math.min(n++, 6) * 70 + "ms";
      e.target.classList.add("in"); io.unobserve(e.target);
      setTimeout(() => (e.target.style.transitionDelay = ""), 1200);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -4% 0px" });
  targets.forEach(el => { el.setAttribute("data-reveal", ""); io.observe(el); });
})();

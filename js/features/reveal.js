/* Fatelle — gentle fade-up as sections scroll into view (skipped for reduced motion). */
(function () {
  /* Retired: every screen size now gets the 3D scroll effects (js/features/scroll3d.js), which drive the same elements with
     transforms — running both would make them fight. Delete this line to bring the plain fade-up back (and give scroll3d.js a return). */
  return;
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

/* js/features/ink.js — marks the headings that take part in the black ⇄ pink "ink sweep" (css/motion/ink.css).
   The animation itself is pure CSS; this only adds .ft-h (and .ft-c when the heading is centred). */
(function () {
  const SEL = "h1:not(.rh-title),h2,.features h4,.footer h4";
  function mark() {
    document.querySelectorAll(SEL).forEach(el => {
      if (el.classList.contains("ft-h") || el.classList.contains("qv-name") || el.closest(".rh,.hero,.pinfo")) return;
      el.classList.add("ft-h");
      if (getComputedStyle(el).textAlign === "center") el.classList.add("ft-c");
    });
  }
  mark(); addEventListener("load", mark);
})();

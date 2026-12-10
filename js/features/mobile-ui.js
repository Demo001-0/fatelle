/* js/features/mobile-ui.js — phone helpers: back-to-top button and the swipe bar under "new in". */
(function () {
  if (!matchMedia("(max-width:760px)").matches) return;
  const top = document.createElement("button");
  top.type = "button"; top.className = "to-top"; top.textContent = "↑"; top.setAttribute("aria-label", "للأعلى");
  document.body.appendChild(top);
  top.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    top.style.setProperty("--p", (max > 0 ? scrollY / max * 100 : 0) + "%");
    top.classList.toggle("show", scrollY > 600);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const row = document.getElementById("featured");
  if (!row) return;
  const bar = document.createElement("div");
  bar.className = "swipe-bar"; bar.innerHTML = "<i></i>"; row.after(bar);
  row.addEventListener("scroll", () => {
    const max = row.scrollWidth - row.clientWidth;
    bar.style.setProperty("--x", max > 0 ? Math.min(1, Math.abs(row.scrollLeft) / max) : 0);
  }, { passive: true });
})();

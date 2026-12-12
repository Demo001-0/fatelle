/* js/features/theme.js — light / dark toggle (button #themeBtn is built in js/components/layout.js).
   The site always opens in light mode; a visitor's own choice (saved as "ft-theme-v2") is applied before first paint by the tiny inline script in each page's <head>. */
(function () {
  const root = document.documentElement, meta = document.querySelector('meta[name="theme-color"]');
  const apply = t => {
    root.dataset.theme = t;
    if (meta) meta.setAttribute("content", t === "dark" ? "#151413" : "#ede8dd");
    const b = document.getElementById("themeBtn"); if (b) b.setAttribute("aria-pressed", t === "dark");
  };
  apply(root.dataset.theme || "light");
  const btn = document.getElementById("themeBtn"); if (!btn) return;
  btn.addEventListener("click", () => {
    const t = root.dataset.theme === "dark" ? "light" : "dark";
    apply(t); try { localStorage.setItem("ft-theme-v2", t); } catch (e) {}
  });
  /* the same switch inside the side menu */
  const m = document.querySelector(".mnav-theme"); if (m) m.addEventListener("click", () => btn.click());
})();

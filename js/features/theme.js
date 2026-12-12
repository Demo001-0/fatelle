/* js/features/theme.js — light / dark toggle (button #themeBtn is built in js/components/layout.js).
   The saved choice is applied before first paint by the tiny inline script in each page's <head>. */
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
    apply(t); try { localStorage.setItem("ft-theme", t); } catch (e) {}
  });
  /* the same switch inside the side menu */
  const m = document.querySelector(".mnav-theme"); if (m) m.addEventListener("click", () => btn.click());
  /* follow the system only until the visitor picks one */
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", e => { try { if (localStorage.getItem("ft-theme")) return; } catch (x) {} apply(e.matches ? "dark" : "light"); });
})();

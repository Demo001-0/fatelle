/* js/features/tilt3d.js — phone-only 3D hero: tilt the phone (gyroscope) or swipe the rail and the whole scene turns in space.
   - the rail + hanging pieces rotate in 3D (CSS vars --rx / --ry on .rh, styles in css/motion/depth3d.css)
   - the WebGL silk behind them follows too (it reads window.FT_TILT, see silk3d.js)
   - iOS asks for motion permission on the first tap (browsers only allow that from a user gesture); without it, swiping still works
   Skipped on mouse devices and for reduced motion. */
(function () {
  const rh = document.getElementById("rh");
  if (!rh || !matchMedia("(hover:none)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const T = window.FT_TILT = { x: 0, y: 0, on: false };   /* smoothed, -1 … 1 */
  let gx = 0, gy = 0, sx = 0, hasGyro = false, down = false, lastX = 0, lastT = 0, vis = true, raf = 0;
  let cx = 0, cy = 0, rx = 0, ry = 0;                       /* current (smoothed) values */

  /* ---- gyroscope ---- */
  function onOrient(e) {
    if (e.gamma == null || e.beta == null) return;
    if (!matchMedia("(orientation:portrait)").matches) { gx = gy = 0; return; }
    hasGyro = true;
    gx = clamp(e.gamma / 22, -1, 1);                         /* left / right */
    gy = clamp((e.beta - 55) / 22, -1, 1);                   /* phone held ~55° from flat: that is "neutral" */
    wake();
  }
  let asked = false;
  function enableGyro() {
    if (asked) return; asked = true;
    const D = window.DeviceOrientationEvent;
    if (!D) return;
    if (typeof D.requestPermission === "function") {         /* iOS 13+ */
      D.requestPermission().then(s => { if (s === "granted") addEventListener("deviceorientation", onOrient, true); }).catch(() => {});
    } else addEventListener("deviceorientation", onOrient, true);
  }
  /* Android / desktop-Chrome-on-phone can listen straight away; iOS waits for the first tap on the hero */
  if (!window.DeviceOrientationEvent || typeof DeviceOrientationEvent.requestPermission !== "function") enableGyro();
  rh.addEventListener("pointerup", enableGyro, { once: true, passive: true });

  /* ---- swipe: the scene leans into the direction of the swipe, then springs back ---- */
  rh.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") return; down = true; lastX = e.clientX; lastT = performance.now(); }, { passive: true });
  rh.addEventListener("pointermove", e => {
    if (!down) return;
    const n = performance.now(), dt = Math.max(8, n - lastT), v = (e.clientX - lastX) / dt;   /* px per ms */
    sx = clamp(sx + (clamp(v / 1.4, -1, 1) - sx) * .35, -1, 1); lastX = e.clientX; lastT = n; wake();
  }, { passive: true });
  const up = () => { down = false; };
  ["pointerup", "pointercancel"].forEach(n => addEventListener(n, up, { passive: true }));

  /* ---- loop (runs only while the hero is on screen and something is moving) ---- */
  function frame() {
    raf = 0; if (!vis || document.hidden) return;
    if (!down) sx *= .9;                                       /* swipe lean decays */
    const tx = clamp(gx + sx * .8, -1, 1), ty = gy;
    cx += (tx - cx) * .08; cy += (ty - cy) * .08;
    T.x = cx; T.y = cy; T.on = hasGyro || Math.abs(sx) > .02;
    const nry = cx * 8, nrx = -cy * 4.5;
    if (Math.abs(nry - ry) > .01 || Math.abs(nrx - rx) > .01) { ry = nry; rx = nrx; rh.style.setProperty("--ry", ry.toFixed(2) + "deg"); rh.style.setProperty("--rx", rx.toFixed(2) + "deg"); }
    if (hasGyro || down || Math.abs(sx) > .01 || Math.abs(cx - tx) > .004 || Math.abs(cy - ty) > .004) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && vis && !document.hidden) raf = requestAnimationFrame(frame); }
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; wake(); }, { rootMargin: "60px 0px" }).observe(rh);
  document.addEventListener("visibilitychange", wake);
})();

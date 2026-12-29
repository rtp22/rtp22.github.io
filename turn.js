// What the ball (ball.js) and the way between two pages (site.js) both need to know.
const Turn = (() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, { max, min, hypot, tanh, acosh, cos, sin, PI } = Math;
  // Where the ball lies on the screen, and how large it is when the middle tile covers the whole screen. EDGE: how near the sides of that tile come to the middle, on the unit disc.
  const EDGE = tanh(acosh(cos(PI / 4) / sin(PI / 5)) / 2), seat = () => { const W = innerWidth, H = innerHeight, R = max(130, min(H / 2 - 14, W / 2 - 6)); return { W, H, R, X: W / 2, Y: W > 760 ? H / 2 : max(R + 70, H / 2) }; };
  const full = () => { const { W, H, X, Y } = seat(); return (hypot(max(X, W - X), max(Y, H - Y)) / EDGE) * 1.04; };
  // Draws a picture so that it covers a box.
  function cover(g, p, x, y, w, h) { const a = p.naturalWidth || p.videoWidth || p.width, b = p.naturalHeight || p.videoHeight || p.height; if (!a || !b) return; const k = max(w / a, h / b), u = w / k, v = h / k; g.drawImage(p, (a - u) / 2, (b - v) / 2, u, v, x, y, w, h); }
  // as: the picture that comes along to the page that is being built. { m: [drawing, time], c } or { src }.
  return { calm, seat, full, cover, as: null };
})();

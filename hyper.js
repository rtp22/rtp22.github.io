// The hyperbolic plane in the unit disc (Poincaré's picture), tiled by right-angled pentagons, four at each corner.
// The upper half-plane picture of the same geometry is the one in "The scaled relative graph of a linear operator".
const Hyper = (() => {
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], conj = (a) => [a[0], -a[1]], abs2 = (a) => a[0] * a[0] + a[1] * a[1];
  const div = (a, b) => { const d = abs2(b); return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  // A motion is z -> (a z + b) / (conj(b) z + conj(a)), kept as [a, b].
  const go = ([a, b], z) => { const p = mul(a, z), q = mul(conj(b), z); return div([p[0] + b[0], p[1] + b[1]], [q[0] + a[0], q[1] - a[1]]); };
  const then = ([a, b], [c, d]) => { // first [a, b], then [c, d]
    const p = mul(c, a), q = mul(d, conj(b)), r = mul(c, b), s = mul(d, conj(a)), A = [p[0] + q[0], p[1] + q[1]], B = [r[0] + s[0], r[1] + s[1]], n = Math.sqrt(abs2(A) - abs2(B)); return [[A[0] / n, A[1] / n], [B[0] / n, B[1] / n]]; };
  const toZero = (c) => { const n = 1 / Math.sqrt(1 - abs2(c)); return [[n, 0], [-c[0] * n, -c[1] * n]]; }, inverse = ([a, b]) => [conj(a), [-b[0], -b[1]]];
  const dist = (p, q) => 2 * Math.atanh(Math.min(0.999999999, Math.sqrt(abs2(go(toZero(p), q)))));
  const reflect = (a, b, z) => { const m = toZero(a), w = go(m, b), n = abs2(w), u = [(w[0] * w[0] - w[1] * w[1]) / n, (2 * w[0] * w[1]) / n]; return go(inverse(m), mul(u, conj(go(m, z)))); };
  // Every {p, 4} tile within reach of the centre, each a reflection of its parent; shade alternates like a chessboard.
  function tiles(p, reach) {
    const r = Math.tanh(Math.acosh(1 / Math.tan(Math.PI / p)) / 2), first = { c: [0, 0], v: Array.from({ length: p }, (_, i) => [r * Math.sin((2 * Math.PI * (i + 0.5)) / p), -r * Math.cos((2 * Math.PI * (i + 0.5)) / p)]), shade: 0 };
    const out = [first], seen = new Set(["0,0"]), k = (c) => { const d = 1 - abs2(c); return Math.round((c[0] / d) * 50) + "," + Math.round((c[1] / d) * 50); }; seen.clear(); seen.add(k([0, 0]));
    for (let i = 0; i < out.length; i++) for (let e = 0; e < p; e++) {
      const t = out[i], a = t.v[e], b = t.v[(e + 1) % p], c = reflect(a, b, t.c), q = k(c);
      if (dist([0, 0], c) > reach || seen.has(q)) continue; seen.add(q); out.push({ c, v: t.v.map((z) => reflect(a, b, z)), shade: 1 - t.shade });
    }
    return out;
  }
  // The same tiles without an end: only those that are asked for are made. next(t, i) is the tile on the other side of side i.
  function world(p, limit = 13) {
    const first = tiles(p, 0)[0], made = new Map(), k = (c) => { const d = 1 - abs2(c); return Math.round((c[0] / d) * 40) + "," + Math.round((c[1] / d) * 40); }, keep = (t) => { t.d = dist([0, 0], t.c); t.next = Array(p); t.seed = made.size + 1; const [a, b] = k(t.c).split(","); t.seed = ((Math.imul(+a, 73856093) ^ Math.imul(+b, 19349663)) >>> 0) % 9973; made.set(k(t.c), t); return t; }; keep(first);
    const next = (t, i) => { if (t.next[i] !== undefined) return t.next[i]; const a = t.v[i], b = t.v[(i + 1) % p], c = reflect(a, b, t.c); if (dist([0, 0], c) > limit) return (t.next[i] = null); const q = made.get(k(c)) || keep({ c, v: t.v.map((z) => reflect(a, b, z)), shade: 1 - t.shade }); t.next[i] = q; q.next[i] = t; return q; };
    // The tile that holds the point z, by walking there from the tile t.
    const find = (z, t = first) => { for (let d = dist(z, t.c), on = true; on; ) { on = false; for (let i = 0; i < p; i++) { const q = next(t, i), e = q ? dist(z, q.c) : 1e9; if (e < d - 1e-9) { d = e; t = q; on = true; } } } return t; };
    return { first, next, find, made }; }
  // The straight line from a to b, drawn as an arc of the circle that meets the rim at right angles. Continues the path.
  function line(x, a, b) {
    const d = 2 * (a[0] * b[1] - a[1] * b[0]); if (Math.abs(d) < 1e-6) return x.lineTo(b[0], b[1]);
    const A = abs2(a) + 1, B = abs2(b) + 1, c = [(b[1] * A - a[1] * B) / d, (a[0] * B - b[0] * A) / d], r = Math.sqrt(Math.max(0, abs2(c) - 1));
    if (r > 60) return x.lineTo(b[0], b[1]);
    const s = Math.atan2(a[1] - c[1], a[0] - c[0]), e = Math.atan2(b[1] - c[1], b[0] - c[0]); let w = e - s; while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI; x.arc(c[0], c[1], r, s, e, w < 0);
  }
  return { go, then, toZero, inverse, dist, tiles, world, line, abs2 };
})();
if (typeof module !== "undefined") module.exports = Hyper;

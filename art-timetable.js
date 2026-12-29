// Moving pictures. See guides/art.md and moves.js.
// Real-time systems: the timetable. Punched cards and departure boards, and one job in the spark colour that is late, moved or watched.
Moves.add(({ TAU, fr, mix, ease, hash, line, dot, pen, ink }) => {
  const { sin, cos, exp, hypot, abs, min, max, floor, atan2, PI } = Math;
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), memo = {};
  const blend = (a, b, f) => memo[a + b + f] || (memo[a + b + f] = (() => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], f)))})`; })());
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), box = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };

  // Rings of 24 jobs, 1 for a deadline met. In any six in a row at least `need` are met, all the way round.
  const N = 24, K = 6, kept = (s, need) => s.every((_, i) => { let c = 0; for (let q = 0; q < K; q++) c += s[(i + q) % N]; return c >= need; });
  const RULES = [[3, 9, 1], [4, 6, 2]].map(([need, miss, seed]) => { const s = many(N, () => 1); let c = 0; for (let i = 0; i < 400 && c < miss; i++) { const q = floor(hash(i, seed, 11) * N); if (!s[q]) continue; s[q] = 0; if (kept(s, need)) c++; else s[q] = 1; } return { need, s }; });

  // Six timetables of six slots for three tasks: 0 runs once in every two slots, 1 once in every three, 2 once in six. Every deadline is met in each.
  // Taken together, every slot holds 0 three times, 1 twice and 2 once: nothing can look more random, and no smaller set does it.
  const CARDS = ["102001", "010102", "201010", "100120", "021001", "010210"].map((s) => [...s].map(Number));

  return {
    // The area. A belt of slots runs on a steady beat, and a job comes down into each. By the bar it must be in place. One is late: its slot has gone by before it lands. A touch throws a job out of its slot.
    jobs(x, S, [l, m, d, k], t, p, hits = []) {
      const w = 0.31, v = 0.25, bar = 0.5 + 0.05 * p.x, y0 = 0.395, wide = [0.22, 0.16, 0.24, 0.18, 0.2], high = [0.17, 0.24, 0.15, 0.21, 0.13], five = (i) => ((i % 5) + 5) % 5, at = (i, T) => 0.4 + i * w - v * T, late = (i) => ((i % 3) + 3) % 3 === 0;
      const i0 = floor((v * t - 0.4) / w) - 1, all = many(7, (q) => q + i0), slot = blend(d, m, 0.26), H = hits.map((h) => ({ i: Math.round((h.x - at(0, h.t)) / w), T: t - h.t })).filter((h) => h.T > 0 && h.T < 6);
      for (const i of all) { const X = at(i, t); ink(x, slot); x.fillRect((X - w / 2 + 0.014) * S, 0, (w - 0.028) * S, y0 * S); }
      ink(x, d); x.fillRect((bar - 0.024) * S, 0, 0.048 * S, y0 * S); ink(x, l); x.fillRect((bar - 0.01) * S, 0, 0.02 * S, y0 * S);
      // The wheels that drive the belt.
      for (const X of [0.2, 0.8]) { const r = 0.262, Y = y0 + 0.077 + r; ink(x, m); dot(x, X * S, Y * S, r * S); ink(x, d); dot(x, X * S, Y * S, (r - 0.03) * S); ink(x, m); dot(x, X * S, Y * S, 0.075 * S); for (let j = 0; j < 5; j++) { const a = (j * TAU) / 5 - (v * t) / r; line(x, [[X * S, Y * S], [(X + (r - 0.01) * cos(a)) * S, (Y + (r - 0.01) * sin(a)) * S]]); pen(x, m, S * 0.055); x.stroke(); } ink(x, d); dot(x, X * S, Y * S, 0.032 * S); }
      ink(x, l); x.fillRect(0, y0 * S, S, 0.077 * S); x.fillRect(0, (y0 + 0.601) * S, S, 0.1 * S);
      for (const i of all) { const X = at(i, t), j = five(i * 2), a = wide[j], b = high[j]; let hot = late(i) ? 1 : 0, hop = 0; for (const h of H) if (h.i === i) { hot = max(hot, ease(h.T * 3) * (1 - ease((h.T - 4) / 2))); hop += 0.2 * sin(PI * min(1, h.T / 1.5)) ** 2; }
        ink(x, d); x.fillRect((X - a / 2 - 0.008) * S, (y0 - 0.002) * S, (a + 0.016) * S, 0.04 * S); if (late(i)) { ink(x, k); x.fillRect((X - a / 2) * S, (y0 + 0.022) * S, a * S, 0.016 * S); }
        const f = ease(((late(i) ? bar + 0.17 : bar + 0.5) - X) / v / 1.55), y = mix(-0.02, y0 + 0.032, f) - hop, col = hot > 0.01 ? (hot > 0.99 ? k : blend(X < bar ? l : m, k, hot)) : null;
        ink(x, d); box(x, (X - a / 2 - 0.012) * S, (y - b - 0.012) * S, (a + 0.024) * S, (b + 0.012) * S, 0.03 * S); const part = (c) => { ink(x, c); box(x, (X - a / 2) * S, (y - b) * S, a * S, b * S, 0.02 * S); }; if (col) part(col); else { part(m); if (X - a / 2 < bar) { x.save(); x.beginPath(); x.rect(0, 0, bar * S, S); x.clip(); part(l); x.restore(); } } ink(x, d); for (let q = 0; q <= j % 3; q++) dot(x, (X + (q - (j % 3) / 2) * 0.05) * S, (y - b / 2) * S, 0.016 * S); } },

    // Weakly hard: the jobs go round as on the disc of a music box, a hole for each deadline missed. Each ring keeps its own rule wherever the window of six stands. A touch tries for one more miss, and gets it only if the rule allows.
    misses(x, S, [l, m, d, k], t, p, hits = []) {
      const o = [0.5 * S, 0.495 * S], q = TAU / N, turn = (T) => { const u = T * 0.42, i = floor(u); return -(i + ease((u - i) * 1.5)) * q; }, now = turn(t) + 0.12 * p.x, RAD = [[0.31, 0.455], [0.135, 0.27]], sector = (a, b, r0, r1) => { x.beginPath(); x.arc(...o, r1 * S, a, b); x.arc(...o, r0 * S, b, a, true); x.closePath(); }, top = -PI / 2 - 3 * q;
      ink(x, m); dot(x, ...o, 0.497 * S); ink(x, blend(m, d, 0.45)); for (const [a, b] of RAD) { sector(0, TAU, a - 0.012, b + 0.012); x.fill("evenodd"); }
      const own = RULES.map(({ need, s }, r) => { const v = s.slice(), hot = []; for (const h of hits) { const T = t - h.t; if (T < 0 || T > 6) continue; const X = h.x * S - o[0], Y = h.y * S - o[1], D = hypot(X, Y) / S; if (D < RAD[r][0] - 0.012 || D > RAD[r][1] + 0.012) continue; const i = ((floor((atan2(Y, X) - turn(h.t)) / q) % N) + N) % N, w = s.slice(); w[i] = 0; const yes = s[i] && kept(w, need); hot[i] = [yes, min(1, T * 5) * (1 - ease((T - (yes ? 4.5 : 0.6)) / 1.2))]; } return { v, hot }; });
      RAD.forEach(([a, b], r) => { for (let i = 0; i < N; i++) { const u = now + i * q, g = own[r].hot[i], gap = 0.0075 / ((a + b) / 2); sector(u + gap, u + q - gap, a, b); ink(x, own[r].v[i] ? l : d); x.fill(); if (g) { sector(u + gap, u + q - gap, a, b); ink(x, g[0] ? d : k, g[1]); x.fill(); if (g[0]) { pen(x, k, S / 90, g[1]); x.stroke(); } } } });
      ink(x, d); dot(x, ...o, 0.055 * S); x.lineJoin = "round"; sector(top, top + K * q, 0.1, 0.476); pen(x, d, S / 22); x.stroke(); pen(x, k, S / 40); x.stroke(); },

    // The same jobs on four copies of the machine. The order is drawn again and again, and the watched job is never in one place on all of them.
    shuffle(x, S, [l, m, d, k], t, p, hits = []) {
      const R = 4, n = 5, h = S / R, w = S / n, L = 6.4, C = [l, m, k, l, m], HOLES = [1, 2, 3, 4, 6], order = (r, g) => { const c = (2 * r + g + floor(hash(g, 3) * 2)) % n, A = [0, 1, 3, 4].sort((a, b) => hash(a, r, g) - hash(b, r, g)); A.splice(((c % n) + n) % n, 0, 2); return A; };
      const paint = (i, X, Y, z, a) => { x.save(); x.globalAlpha = 1; x.translate(X, Y); x.rotate(a); x.scale(z, z); ink(x, d); box(x, -w * 0.49, -h * 0.47, w * 0.98, h * 0.94, w * 0.14); ink(x, C[i]); box(x, -w * 0.44, -h * 0.43, w * 0.88, h * 0.86, w * 0.1); ink(x, d); const q = HOLES[i]; for (let j = 0; j < q; j++) { const c = q > 3 ? 2 : 1, row = floor(j / c), rows = q / c; dot(x, (c > 1 ? (j % 2 ? 1 : -1) * w * 0.17 : 0), (row - (rows - 1) / 2) * h * 0.23, w * 0.075); } x.restore(); };
      const all = []; for (let r = 0; r < R; r++) { let u = t / L + ((r * 3) % 4) / 4; for (const q of hits) if (min(R - 1, floor(q.y * R)) === r && t > q.t) u += ease((t - q.t) / 2.4) * (1 - ease((t - q.t - 4.5) / 2.4)); const g = floor(u), f = ease((fr(u) - 0.05) / 0.3), A = order(r, g), B = order(r, g + 1), v = sin(PI * f); for (let i = 0; i < n; i++) { const a = A.indexOf(i), b = B.indexOf(i), e = b > a ? -1 : b < a ? 1 : 0; all.push([i, (mix(a, b, f) + 0.5) * w + 0.01 * p.x * S, (r + 0.5) * h + e * v * h * 0.3, 1 + 0.06 * v * abs(e), 0.13 * v * (b - a) * 0.5, v * abs(e) + (i === 2 ? 0.01 : 0)]); } }
      all.sort((a, b) => a[5] - b[5]); for (const q of all) paint(...q); },

    // The fewest timetables to keep in store. Six punched cards, the lane of a hole says which task runs, and in every slot, counted from the pivot, the watched job is on one card only. Each round one is drawn at random. A touch draws the card it meets.
    stripes(x, S, [l, m, d, k], t, p, hits = []) {
      const o = [0.5, 1.32], n = 6, step = 0.172 + 0.034 * sin(t * 1.1) + 0.015 * p.x, L = 2.9, g = floor(t / L), f = fr(t / L), up = many(n, () => 0), ang = (i) => -PI / 2 + (i - (n - 1) / 2) * step + 0.03 * p.x, pull = (T) => (T <= 0 || T >= 1 ? 0 : ease(T / 0.3) * (1 - ease((T - 0.68) / 0.3)));
      const pick = floor(hash(g, 5) * n); up[pick] = pull(f); for (const h of hits) { const T = (t - h.t) / 3; if (T < 0 || T > 1) continue; const a = atan2(h.y - o[1], h.x - o[0]), i = max(0, min(n - 1, Math.round((a + PI / 2) / 0.172 + (n - 1) / 2))); up[i] = max(up[i], pull(T)); }
      const r0 = 0.52, c = 0.148, W = 0.168; for (let i = 0; i < n; i++) { x.save(); x.globalAlpha = 1; x.translate(o[0] * S, o[1] * S); x.rotate(ang(i)); x.translate(0.1 * up[i] * S, 0); ink(x, d); box(x, (r0 - 0.2) * S, (-W / 2 - 0.012) * S, (6 * c + 0.29) * S, (W + 0.024) * S, 0.03 * S); ink(x, i % 2 ? m : l); box(x, (r0 - 0.19) * S, (-W / 2) * S, (6 * c + 0.27) * S, W * S, 0.025 * S);
        CARDS[i].forEach((q, j) => { const a = (r0 + j * c + 0.02) * S, b = (c - 0.04) * S; if (q === 2) { ink(x, d); box(x, a - 0.01 * S, (-W / 2 + 0.008) * S, b + 0.02 * S, (W - 0.016) * S, 0.022 * S); ink(x, k); box(x, a, (-W / 2 + 0.018) * S, b, (W - 0.036) * S, 0.014 * S); } else { ink(x, d); box(x, a, (q ? 0.009 : -W / 2 + 0.018) * S, b, (W / 2 - 0.027) * S, 0.014 * S); } }); x.restore(); } },
  };
});

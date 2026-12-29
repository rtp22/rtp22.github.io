// One Penrose tiling for the ground of the site. Each area of the research has its own way to treat the same rhombs: layers, jigsaw cuts, closed curves, deadlines met (1) and missed (0), or circuits. Teaching has a pendulum's phase portrait, and Puzzles has peg solitaire.
// Tiling.foot(canvas, areas) draws a moving strip. Tiling.lines(g, W, H, u, [X, Y], R, colour, alpha) draws the tiling in thin lines only. Needs penrose.js.
const Tiling = (() => {
  const { sin, cos, PI, hypot, floor, min, max, abs, atan2 } = Math, TAU = 2 * PI, G = [0.13, 0.31, 0.07, 0.42, 0.07];
  const research = new Set(["limitations", "modular", "stability", "real-time", "optimal"]), rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), kept = {}, mix = (a, b, f) => { f = floor(f * 40) / 40; return (kept[a + b + f] ||= "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * f).toString(16).padStart(2, "0")).join("")); };
  const hash = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); }, key = (p) => Math.round(p[0] * 2) + "," + Math.round(p[1] * 2);
  // The rhombs that touch a box of W by H, with u for the side of a rhomb. An edge knows the rhombs on its two sides.
  function lay(W, H, u, g = G) {
    const ts = Penrose.tiles(hypot(W, H) / 5 / u + 1.6, g).map((t) => ({ ...t, v: t.v.map((p) => [W / 2 + p[0] * u, H / 2 + p[1] * u]), c: [W / 2 + t.c[0] * u, H / 2 + t.c[1] * u] })).filter((t) => t.v.some((p) => p[0] > -u && p[0] < W + u && p[1] > -u && p[1] < H + u));
    const edges = new Map(); ts.forEach((t, n) => { t.n = n; t.z = hash(t.m + 3 * t.j, t.l + 7 * t.k); t.e = t.v.map((p, i) => { const q = t.v[(i + 1) % 4], a = key(p), b = key(q), turn = a > b, id = turn ? b + a : a + b; if (!edges.has(id)) edges.set(id, { p: turn ? q : p, q: turn ? p : q, on: [], z: hash(edges.size, 5) }); const e = edges.get(id); e.on.push(t); return { e, turn }; }); });
    return { ts, edges: [...edges.values()], u };
  }
  // A jigsaw tab in the middle of an edge, as points from p to q.
  const tab = (e, u, big = 1) => { const [a, b] = e.p, dx = (e.q[0] - a) / u, dy = (e.q[1] - b) / u, s = e.z < 0.5 ? 1 : -1, at = (x, y) => [a + (dx * x - dy * y * s) * u, b + (dy * x + dx * y * s) * u], P = [e.p, at(0.5 - 0.055 * big, 0), at(0.5 - 0.045 * big, 0.05 * big)]; for (let i = 0; i <= 14; i++) { const f = ((240 - i * 21.4) * PI) / 180; P.push(at(0.5 + 0.095 * big * cos(f), (0.135 + 0.095 * sin(f)) * big)); } P.push(at(0.5 + 0.045 * big, 0.05 * big), at(0.5 + 0.055 * big, 0), e.q); return P; };
  // A part of a circuit along an edge: a resistor, an inductor or a capacitor.
  const part = (g, e, u) => { const [a, b] = e.p; g.save(); g.translate(a, b); g.rotate(atan2(e.q[1] - b, e.q[0] - a)); g.scale(u, u); g.moveTo(0, 0); const w = floor(e.z * 3);
    if (w === 0) { g.lineTo(0.3, 0); for (let i = 0; i < 6; i++) g.lineTo(0.333 + i * 0.0667, i % 2 ? 0.085 : -0.085); g.lineTo(0.7, 0); g.lineTo(1, 0); }
    else if (w === 1) { g.lineTo(0.28, 0); for (let i = 0; i < 4; i++) g.arc(0.335 + i * 0.11, 0, 0.055, PI, 0); g.lineTo(1, 0); }
    else { g.lineTo(0.465, 0); g.moveTo(0.465, -0.12); g.lineTo(0.465, 0.12); g.moveTo(0.535, -0.12); g.lineTo(0.535, 0.12); g.moveTo(0.535, 0); g.lineTo(1, 0); } g.restore(); };
  // The two curves of a rhomb. Over the whole tiling they close up, and r moves the long ones. In a thick rhomb they go round corners 0 and 2. In a thin one they would cross there, so they go round corners 1 and 3.
  const curves = (t, u, r) => { const low = t.s === 2 ? 0.27 : 1 - r, high = t.s === 2 ? r : 0.27, on = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], v = t.v;
    if (t.thick) return [[0, low], [2, high]].map(([i, d]) => { const p = v[i], a = v[(i + 1) % 4], b = v[(i + 3) % 4], f = atan2(a[1] - p[1], a[0] - p[0]); let h = atan2(b[1] - p[1], b[0] - p[0]) - f; h -= TAU * Math.round(h / TAU); return [p, (g) => g.arc(p[0], p[1], d * u, f, f + h, h < 0)]; });
    return [1, 3].map((i) => { const c = v[i], a = on(v[0], c, low), b = on(v[2], c, high), into = (x, e) => { let n = [e[1] - c[1], c[0] - e[0]]; if (n[0] * (t.c[0] - x[0]) + n[1] * (t.c[1] - x[1]) < 0) n = [-n[0], -n[1]]; return [x[0] + n[0] * 0.2, x[1] + n[1] * 0.2]; }, A = into(a, v[0]), B = into(b, v[2]); return [c, (g) => { g.lineTo(a[0], a[1]); g.bezierCurveTo(A[0], A[1], B[0], B[1], b[0], b[1]); }]; }); };
  const outline = (g, t, u, cut) => { g.beginPath(); t.e.forEach(({ e, turn }, i) => { const big = cut ? cut(e) : 0; let P = big > 0.05 ? tab(e, u, big) : [e.p, e.q]; if (turn) P = P.slice().reverse(); P.forEach((p, j) => (i || j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); }); g.closePath(); };

  // The path of a 1 or a 0, printed on a rhomb as on the face of a cube: along its edges, and as upright as they allow.
  const digit = (g, t, one, big = 1) => { const v = t.v; t.face ||= [0, 1, 2, 3].map((i) => { let X = [v[(i + 1) % 4][0] - v[i][0], v[(i + 1) % 4][1] - v[i][1]], Y = [v[(i + 3) % 4][0] - v[i][0], v[(i + 3) % 4][1] - v[i][1]]; if (X[0] * Y[1] - X[1] * Y[0] < 0) [X, Y] = [Y, X]; return [X[0] + Y[1], X, Y]; }).sort((a, b) => b[0] - a[0])[0]; const [, X, Y] = t.face;
    g.save(); g.translate(...t.c); g.transform(X[0] * big, X[1] * big, Y[0] * big, Y[1] * big, 0, 0); g.beginPath(); if (one) { g.moveTo(-0.13, -0.15); g.lineTo(0.01, -0.25); g.lineTo(0.01, 0.25); g.moveTo(-0.13, 0.25); g.lineTo(0.15, 0.25); } else g.ellipse(0, 0, 0.155, 0.25, 0, 0, TAU); g.restore(); };
  const soft = (f) => { f = max(0, min(1, f)); return f * f * (3 - 2 * f); };
  // The colour of a rhomb before its motif is drawn on it.
  const plain = (o, t) => { const [l, m, d, k] = o.c, deep = (f) => (t.thick ? mix(d, m, f) : d);
    return { modular: () => (t.z < 0.07 ? k : t.z < 0.3 ? mix(m, l, 0.55) : t.thick ? m : mix(m, d, 0.45)), stability: () => (t.thick === (t.s === 2) ? mix(d, m, 0.24) : d), "real-time": () => deep(0.22), optimal: () => deep(0.24), limitations: () => mix(m, d, t.thick ? 0.35 : 0.65), puzzles: () => (t.thick ? mix(m, d, 0.2 + 0.5 * t.z) : t.z < 0.3 ? k : mix(m, d, 0.75)) }[o.id]?.() ?? (t.thick ? mix(d, m, 0.4) : mix(d, m, 0.18)); };

  function foot(canvas, own) {
    let L, W, H, u, jumps, bobs, was; const g = canvas.getContext("2d"), n = own.length, has = (t, id) => t.o.id === id, teaches = (t) => !research.has(t.o.id) && t.o.id !== "puzzles";
    // A pendulum with some friction: across the strip is its angle, and up is its speed. In pixels, with y down.
    const turn = () => min(430, max(260, W / 3)) / TAU, pull = (x, y) => [(0.62 * H - y), 0.45 * turn() * sin(x / turn()) + 0.05 * (0.62 * H - y)], loose = (i) => ({ x: (i / 5) * W, y: H * [0.12, 0.3, 0.2, 0.38, 0.15][i], old: [], age: 0 });
    const size = () => { const r = min(2, devicePixelRatio || 1); W = canvas.clientWidth; H = canvas.clientHeight; if (!W) return false; canvas.width = W * r; canvas.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); u = max(34, min(62, H / 4.6)); L = lay(W, H, u);
      // One area dissolves into the next: between them the motifs grow small and faint, and the plain rhombs go from one colour to the other. t.q is the strength of the motif, and t.f how much of the next area's colour there is.
      const wide = min(0.4, (1.7 * u * n) / W);
      for (const t of L.ts) { const x = (t.c[0] / W) * n, b = max(1, min(n - 1, Math.round(x))), d = n > 1 ? x - b + (t.z - 0.5) * 0.35 * wide : 9; t.o = n > 1 ? own[d < 0 ? b - 1 : b] : own[0]; t.by = n > 1 ? own[d < 0 ? b : b - 1] : own[0]; t.f = 0.5 * (1 - soft(abs(d) / min(0.5, 1.4 * wide))); t.q = soft((abs(d) / wide - 0.12) / 0.75); }
      // Each line of rhombs is a task, and each thick rhomb on it is a job. Of any three jobs in a row at least two meet their deadline, which is a weakly-hard constraint.
      const lines = Penrose.ribbons(L.ts); for (const [k, a] of lines) { let i = 0, miss = -9; for (const t of a) if (k[0] === String(t.j)) { t.row = +k.slice(2) * 5 + t.j; t.at = i; if (t.thick) { t.one = i - miss < 3 || hash(i, t.row) > 0.45; if (!t.one) miss = i; i++; } } }
      const pegs = new Set(); jumps = []; for (const a of lines.values()) for (let i = 0; i + 2 < a.length; i++) { const s = a.slice(i, i + 3); if (s.every((t) => has(t, "puzzles") && t.c[1] > 0.3 * H && !pegs.has(t)) && hash(i, a.length + s[0].z) < 0.5) { s.forEach((t) => pegs.add(t)); jumps.push(s); } }
      bobs = [0, 1, 2, 3, 4].map(loose); was = null; return true; };
    const dot = (p, q, col) => { g.beginPath(); g.arc(p[0], p[1], q, 0, TAU); g.fillStyle = col; g.fill(); };
    const draw = (T) => { g.clearRect(0, 0, W, H); const cut = (e) => (e.on.length === 2 && e.on.every((t) => has(t, "modular")) ? min(e.on[0].q, e.on[1].q) : 0), r = 0.5 + 0.14 * sin(T * 0.35);
      for (const t of L.ts) { const [l, m, d, k] = t.o.c, id = t.o.id, base = t.f ? mix(plain(t.o, t), plain(t.by, t), t.f) : plain(t.o, t), rim = t.f ? mix(d, t.by.c[2], t.f) : d; g.save(); outline(g, t, u, cut); g.fillStyle = base; g.fill();
        if (id === "limitations" && t.q) { g.save(); g.clip(); const X = t.v.map((p) => p[0]), Y = t.v.map((p) => p[1]), [x0, x1, y0, y1] = [min(...X), max(...X), min(...Y), max(...Y)], tone = [m, d, l, mix(m, d, 0.5), k, m, mix(m, d, 0.7), d], w = u * 0.36; for (let i = floor(y0 / w) - 2; i < y1 / w + 2; i++) { g.beginPath(); for (let x = x0 - 2; x <= x1 + 6; x += 5) { const a = min(1, x / (W / n)), y = i * w + w * (0.25 + 0.95 * a) * sin(x / 46 - T * 0.6 + i * 0.35); x < x0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.lineTo(x1 + 6, y1 + 2 * w); g.lineTo(x0 - 2, y1 + 2 * w); g.fillStyle = tone[((i % 8) + 8) % 8]; g.fill(); } g.restore(); }
        if (id === "stability" && t.q) { const out = mix(d, m, 0.24), C = curves(t, u, r); g.save(); g.clip(); for (const [p, go] of C) { g.beginPath(); g.moveTo(p[0], p[1]); go(g); g.closePath(); g.fillStyle = t.thick === (t.s === 2) ? d : out; g.fill(); } g.lineWidth = u * 0.17; g.strokeStyle = m; for (const [, go] of C) { g.beginPath(); go(g); g.stroke(); } g.restore(); }
        if ((id === "limitations" || id === "stability") && t.q < 1) { g.globalAlpha = 1 - t.q; outline(g, t, u); g.fillStyle = base; g.fill(); g.globalAlpha = 1; }
        g.lineWidth = id === "modular" ? 1 + 1.2 * t.q : 1; g.lineJoin = "round"; g.strokeStyle = rim; outline(g, t, u, cut); g.stroke();
        if (id === "real-time" && t.q) { const p = ((t.at - T * 0.55 + hash(t.row, 2) * 6) % 6 + 6) % 6, on = soft(1 - abs(p - 1.6) / 1.6); g.lineCap = "round";
          if (t.thick) { if (on) { g.globalAlpha = on * t.q; outline(g, t, u); g.fillStyle = t.one ? mix(l, m, 0.25) : k; g.fill(); } g.globalAlpha = t.q; digit(g, t, t.one); g.lineWidth = u * 0.1; g.strokeStyle = mix(t.one ? mix(m, l, 0.35) : mix(d, k, 0.8), d, on); g.stroke(); } }
        if (teaches(t) && t.thick) { const v = pull(...t.c), f = atan2(v[1], v[0]), h = u * (0.13 + 0.15 * min(1, hypot(...v) / (0.4 * H))); g.globalAlpha = 0.85; g.translate(...t.c); g.rotate(f); g.beginPath(); g.moveTo(-h, 0); g.lineTo(h, 0); g.moveTo(h - u * 0.11, -u * 0.1); g.lineTo(h, 0); g.lineTo(h - u * 0.11, u * 0.1); g.lineWidth = u * 0.05; g.lineCap = "round"; g.strokeStyle = mix(m, l, 0.55); g.stroke(); }
        g.restore(); }
      // A circuit has one part on each edge.
      const wires = L.edges.map((e) => [e, e.on.every((t) => has(t, "optimal")) ? min(...e.on.map((t) => t.q)) : 0]).filter((q) => q[1] > 0.03); if (wires.length) { const c = wires[0][0].on[0].o.c; g.save(); g.lineWidth = 1.7; g.lineCap = g.lineJoin = "round"; for (const [e, q] of wires) { g.globalAlpha = q; g.strokeStyle = c[0]; g.beginPath(); part(g, e, u); g.stroke(); if (q > 0.6) { dot(e.p, 3 * q, c[0]); dot(e.q, 3 * q, c[0]); } }
        for (const [e, q] of wires) { const f = (T * 0.22 + e.z * 13) % 1, a = (e.z * 7) % 1 < 0.3 ? q * sin(PI * f) : 0; if (a) { g.globalAlpha = a; dot([e.p[0] + (e.q[0] - e.p[0]) * f, e.p[1] + (e.q[1] - e.p[1]) * f], 4, c[3]); } } g.restore(); }
      // Peg solitaire: a peg jumps over its neighbour, which is taken away. After a while it jumps back.
      for (const s of jumps) { const c = s[0].o.c, p = (T * 0.09 + s[1].z * 5) % 1, f = p < 0.5 ? soft((p - 0.2) / 0.1) : 1 - soft((p - 0.75) / 0.1), up = sin(PI * f), at = [s[0].c[0] + (s[2].c[0] - s[0].c[0]) * f, s[0].c[1] + (s[2].c[1] - s[0].c[1]) * f]; for (const t of s) dot(t.c, u * 0.07, c[2]); if (f < 1) { g.globalAlpha = 1 - soft((f - 0.5) * 2); dot(s[1].c, u * 0.17, c[0]); g.globalAlpha = 1; } dot([at[0], at[1] - up * u * 0.35], u * (0.17 + 0.04 * up), c[0]); }
      // The states of some pendulums, each with the path that it has just taken.
      const c = own.find((o) => !research.has(o.id) && o.id !== "puzzles")?.c; if (c) { let dt = was === null ? 6 : min(0.1, max(0, T - was)); was = T; for (; dt > 1e-6; dt -= 0.02) bobs.forEach((b, i) => { const v = pull(b.x, b.y), w = 0.02 * 0.85; b.x += v[0] * w; b.y += v[1] * w; b.age += 0.02; b.old.push([b.x, b.y]); if (b.old.length > 90) b.old.shift(); if (b.x > W + 90 || b.age > 45) Object.assign(b, loose(i), { x: b.x > W + 90 ? -30 : b.x > W / 2 ? 0.1 * W : 0.6 * W }); });
        g.lineCap = "round"; for (const b of bobs) { const seen = min(1, b.age, max(0, (45 - b.age) / 3)); b.old.forEach((p, i) => { if (!i) return; g.globalAlpha = (seen * 0.8 * i) / b.old.length; g.beginPath(); g.moveTo(...b.old[i - 1]); g.lineTo(...p); g.lineWidth = u * 0.07; g.strokeStyle = c[3]; g.stroke(); }); g.globalAlpha = seen; dot([b.x, b.y], u * 0.14, c[3]); g.globalAlpha = 1; } }
      // The strip comes out of the page: it is clear at the top.
      const veil = g.createLinearGradient(0, 0, 0, H); for (let i = 0; i <= 8; i++) veil.addColorStop(0.04 + (i / 8) * 0.6, `rgba(0,0,0,${soft(i / 8)})`); g.save(); g.globalCompositeOperation = "destination-in"; g.fillStyle = veil; g.fillRect(0, 0, W, H); g.restore(); };
    return { size, draw };
  }
  // The tiling in thin lines, with each treatment in its own fifth of the circle round (x, y).
  function lines(g, W, H, u, [X, Y], R, col, alpha) {
    const L = lay(W, H, u, [0.2, 0.2, 0.2, 0.2, 0.2]), way = (p) => [0, 1, 2, 3, 1][floor(((atan2(p[1] - Y, p[0] - X) / TAU + 1.25) % 1) * 5)], fade = (p) => max(0, min(1, (hypot(p[0] - X, p[1] - Y) - R) / (0.55 * R))); g.strokeStyle = col; g.lineWidth = 1.1; g.lineJoin = g.lineCap = "round";
    for (const e of L.edges) { const c = [(e.p[0] + e.q[0]) / 2, (e.p[1] + e.q[1]) / 2], w = way(c), a = fade(c); if (!a) continue; g.globalAlpha = a * alpha * (w > 1 ? 0.55 : 1); g.beginPath(); if (w === 0) tab(e, u).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); else if (w === 1) part(g, e, u); else { g.moveTo(...e.p); g.lineTo(...e.q); } g.stroke(); }
    for (const t of L.ts) if (way(t.c) === 2) { const a = fade(t.c); if (a) for (const [, go] of curves(t, u, 0.5)) { g.globalAlpha = a * alpha * 1.3; g.beginPath(); go(g); g.stroke(); } }
    for (const t of L.ts) if (way(t.c) === 3 && t.thick) { const a = fade(t.c); if (a) { g.globalAlpha = a * alpha * 1.3; digit(g, t, hash(t.n, 3) > 0.3); g.stroke(); } } g.globalAlpha = 1;
  }
  // The strip moves while it is on the screen. It stands still for people who ask for less motion, and while the ball or a page is moving.
  const calm = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function run(e, own) { const f = foot(e, own); let was = 0, on = false, id = 0, T = 5, last = 0; const step = (n) => { id = 0; if (!on || !e.isConnected || document.hidden) { last = 0; return; } if (Moves.held) last = 0; else { if (last) T += min(0.05, (n - last) / 1000); last = n; f.draw(T); } if (!calm) go(); }, go = () => { id ||= requestAnimationFrame(step); };
    const look = () => { if (e.clientWidth === was || !e.isConnected) return; if (Moves.held) return void setTimeout(look, 120); was = e.clientWidth; if (f.size()) f.draw(T); }; new ResizeObserver(look).observe(e); new IntersectionObserver((q) => { on = q.at(-1).isIntersecting; if (on && !calm) go(); }).observe(e); document.addEventListener("visibilitychange", () => { if (on && !calm && e.isConnected) go(); }); }
  return { lay, foot, lines, run };
})();

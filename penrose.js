// De Bruijn's construction of a Penrose tiling: five families of parallel lines, and one rhomb where two lines cross.
// A family is one theme of the research, so a rhomb of families j and k is a place for a paper on both.
const Penrose = (() => {
  const E = [0, 1, 2, 3, 4].map((j) => [Math.sin((2 * Math.PI * j) / 5), -Math.cos((2 * Math.PI * j) / 5)]);
  // Every rhomb whose crossing lies within R of the origin. g: the five offsets, whose sum is a whole number.
  function tiles(R, g) {
    const out = [], n = Math.ceil(R) + 1;
    for (let j = 0; j < 5; j++) for (let k = j + 1; k < 5; k++) {
      const [a, b] = E[j], [c, d] = E[k], det = a * d - b * c;
      for (let m = -n; m <= n; m++) for (let l = -n; l <= n; l++) {
        const s = m - g[j], t = l - g[k], x = (s * d - b * t) / det, y = (a * t - s * c) / det;
        if (Math.hypot(x, y) > R) continue;
        const K = E.map((e, i) => (i === j ? m : i === k ? l : Math.ceil(x * e[0] + y * e[1] + g[i])));
        const at = (p, q) => E.reduce((v, e, i) => { const w = K[i] + (i === j ? p : i === k ? q : 0); return [v[0] + w * e[0], v[1] + w * e[1]]; }, [0, 0]);
        const v = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)];
        out.push({ j, k, m, l, x, y, v, s: K.reduce((a, b) => a + b, 0), c: [(v[0][0] + v[2][0]) / 2, (v[0][1] + v[2][1]) / 2], thick: k - j === 1 || k - j === 4 });
      }
    }
    const o = E.reduce((v, e, i) => [v[0] + g[i] * e[0], v[1] + g[i] * e[1]], [0, 0]); // the tiling is the plane times 5/2, moved by this much: take it out
    for (const t of out) { for (const p of t.v) { p[0] -= o[0]; p[1] -= o[1]; } t.c[0] -= o[0]; t.c[1] -= o[1]; }
    return out;
  }
  // The rhombs along each line, in order: neighbours in a row share an edge.
  function ribbons(ts) {
    const r = new Map();
    for (const t of ts) for (const [f, i] of [[t.j, t.m], [t.k, t.l]]) { const q = f + ":" + i; if (!r.has(q)) r.set(q, []); r.get(q).push(t); }
    for (const [q, a] of r) { const e = E[+q[0]]; a.sort((s, t) => (-e[1] * s.x + e[0] * s.y) - (-e[1] * t.x + e[0] * t.y)); }
    return r;
  }
  const inside = (t, x, y) => { let s = 0; for (let i = 0; i < 4; i++) { const p = t.v[i], q = t.v[(i + 1) % 4], z = (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]); if (z) { if (s && z > 0 !== s > 0) return false; s = z; } } return true; };
  // A solvable board of peg solitaire, made by playing backwards from one peg. The board lies round the point at. A jump runs along a ribbon.
  function solitaire(size, random, at = [0, 0]) {
    const all = tiles(size * 0.62 + 3, [0.2, 0.2, 0.2, 0.2, 0.2]), rib = ribbons(all);
    const near = all.slice().sort((a, b) => Math.hypot(a.c[0] - at[0], a.c[1] - at[1]) - Math.hypot(b.c[0] - at[0], b.c[1] - at[1])).slice(0, size), cell = new Map(near.map((t, i) => [t, i])), jumps = [];
    for (const a of rib.values()) for (let i = 0; i + 2 < a.length; i++) {
      const s = a.slice(i, i + 3).map((t) => cell.get(t));
      if (s.every((q) => q !== undefined)) jumps.push(s, s.slice().reverse());
    }
    let best = null;
    for (let tries = 0; tries < 400; tries++) {
      const peg = near.map(() => false), back = []; let home = Math.floor(random() * Math.min(5, size)); peg[home] = true;
      for (;;) { const can = jumps.filter(([f, o, t]) => peg[t] && !peg[o] && !peg[f]); if (!can.length) break; const u = can[Math.floor(random() * can.length)]; peg[u[2]] = false; peg[u[1]] = peg[u[0]] = true; back.push(u); }
      if (!best || back.length > best.back.length) best = { peg, back, home };
    }
    return { cells: near, jumps, start: best.peg, solution: best.back.reverse(), home: best.home };
  }
  // The small board of Penrose Solitaire: its rhombs, from rhombs.txt of the board files, and the solution [from, over, to] that comes with the game. Every place but the first starts with a peg, and the last peg ends there.
  const BOARD = { cells: [[[0,2.163],[-0.786,1.082],[0,0],[0.786,1.082]],[[-0.786,1.082],[-2.057,0.668],[-1.271,-0.413],[0,0]],[[0,0],[-1.271,-0.413],[-1.271,-1.75],[0,-1.337]],[[1.271,-0.413],[0,0],[0,-1.337],[1.271,-1.75]],[[2.057,0.668],[0.786,1.082],[0,0],[1.271,-0.413]],[[0,3.5],[0,2.163],[0.786,1.082],[0.786,2.418]],[[-0.786,1.082],[-2.057,1.495],[-3.329,1.082],[-2.057,0.668]],[[-1.271,-0.413],[-2.057,-1.495],[-2.057,-2.832],[-1.271,-1.75]],[[1.271,-1.75],[0,-1.337],[0.786,-2.418],[2.057,-2.832]],[[3.329,1.082],[2.057,0.668],[1.271,-0.413],[2.543,0]],[[0,3.5],[-0.786,2.418],[-0.786,1.082],[0,2.163]],[[-1.271,-0.413],[-2.057,0.668],[-3.329,1.082],[-2.543,0]],[[0,-1.337],[-1.271,-1.75],[-2.057,-2.832],[-0.786,-2.418]],[[1.271,-0.413],[1.271,-1.75],[2.057,-2.832],[2.057,-1.495]],[[3.329,1.082],[2.057,1.495],[0.786,1.082],[2.057,0.668]],[[2.057,2.832],[0.786,2.418],[0.786,1.082],[2.057,1.495]],[[-0.786,2.418],[-2.057,2.832],[-2.057,1.495],[-0.786,1.082]],[[-1.271,-0.413],[-2.543,0],[-3.329,-1.082],[-2.057,-1.495]],[[0,-1.337],[-0.786,-2.418],[0,-3.5],[0.786,-2.418]],[[2.543,0],[1.271,-0.413],[2.057,-1.495],[3.329,-1.082]],[[2.057,2.832],[1.271,3.913],[0,3.5],[0.786,2.418]],[[-2.057,2.832],[-3.329,2.418],[-3.329,1.082],[-2.057,1.495]],[[-3.329,-1.082],[-3.329,-2.418],[-2.057,-2.832],[-2.057,-1.495]],[[0,-3.5],[1.271,-3.913],[2.057,-2.832],[0.786,-2.418]],[[3.329,-1.082],[4.114,0],[3.329,1.082],[2.543,0]],[[0,3.5],[-1.271,3.913],[-2.057,2.832],[-0.786,2.418]],[[-3.329,1.082],[-4.114,0],[-3.329,-1.082],[-2.543,0]],[[-2.057,-2.832],[-1.271,-3.913],[0,-3.5],[-0.786,-2.418]],[[2.057,-2.832],[3.329,-2.418],[3.329,-1.082],[2.057,-1.495]],[[3.329,1.082],[3.329,2.418],[2.057,2.832],[2.057,1.495]]], solution: [[11,1,0],[22,17,11],[2,7,22],[13,3,2],[24,19,13],[5,0,1],[28,13,3],[3,2,7],[12,7,17],[26,17,7],[22,7,2],[14,4,3],[8,3,4],[25,10,0],[20,15,14],[4,0,10],[29,14,4],[1,2,12],[21,6,1],[9,4,0],[27,12,2],[2,1,6],[16,10,5],[5,0,1],[23,18,12],[6,1,2],[12,2,1],[11,1,0]] };
  return { E, tiles, ribbons, inside, solitaire, BOARD };
})();
if (typeof module !== "undefined") module.exports = Penrose;

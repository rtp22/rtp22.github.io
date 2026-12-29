// The drawings of the Plates mock-up. Each is computed from the equation of the paper or post it stands for.
const Plates = (() => {
  // F_{N+1} = (F_N + h) / (F_N + h + 1), F_0 = 0: eq. (3) of Pates and Yamamoto, "Scale Free Bounds on the
  // Amplification of Disturbances in Mass Chains", ACC 2018. |F_N(h)|, or with every the most over all lengths to N.
  function gain(a, b, N, every) {
    let x = 0, y = 0, most = 0;
    for (let n = 0; n < N; n++) { const p = x + a, q = y + b, u = p + 1, d = u * u + q * q || 1e-12; x = (p * u + q * q) / d; y = (q * u - p * q) / d; if (every) most = Math.max(most, x * x + y * y); }
    return [Math.sqrt(every ? most : x * x + y * y), Math.atan2(y, x)];
  }
  const VIEW = { l: -5.6, r: 1.6, m: 2.35 }; // the part of the plane of h that is drawn
  function field(W, H, N, every) { // tone is the size of the gain, on a log scale; fine lines are its contours, one pixel wide
    const d = new Uint8ClampedArray(W * H * 4), L = new Float32Array(W * H), tone = [[6, 28, 64], [18, 74, 132], [122, 170, 206], [247, 250, 252]];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) L[j * W + i] = Math.log2(gain(VIEW.l + ((i + 0.5) / W) * (VIEW.r - VIEW.l), VIEW.m * (1 - (2 * (j + 0.5)) / H), N, every)[0] + 1e-9);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const q = j * W + i, l = L[q], c = l * 3, s = 3 * Math.hypot(L[j * W + Math.min(W - 1, i + 1)] - L[j * W + Math.max(0, i - 1)], L[Math.min(H - 1, j + 1) * W + i] - L[Math.max(0, j - 1) * W + i]) / 2;
      let t = 3 / (1 + Math.exp(-(l - 0.9) * 1.15)); const near = Math.abs(c - Math.round(c)) / (s + 1e-6), ink = s > 0.45 ? 0 : Math.max(0, 1 - near) * 0.75;
      const k = Math.min(2, Math.floor(t)), f = t - k, o = 4 * q; for (let m = 0; m < 3; m++) { const v = tone[k][m] + (tone[k + 1][m] - tone[k][m]) * f; d[o + m] = t > 1.7 ? v + (tone[1][m] - v) * ink : v + (tone[3][m] - v) * ink * 0.7; } d[o + 3] = 255;
    }
    return d;
  }
  // The same chain in time: unit masses joined by a spring k and a damper c, the first moved by hand along lead(t).
  function chain(N, k, c, lead, T, steps) {
    const x = new Float64Array(N + 2), v = new Float64Array(N + 2), out = Array.from({ length: N + 1 }, () => new Float32Array(steps + 1)), sub = 8, dt = T / steps / sub; let gap = 0;
    for (let s = 0; s <= steps; s++) {
      for (let i = 0; i <= N; i++) out[i][s] = x[i]; gap = Math.max(gap, Math.abs(x[0] - x[1]));
      for (let q = 0; q < sub; q++) {
        const t = (s + q / sub) / steps, X = lead(t), next = lead(Math.min(1, t + 1 / steps / sub)); x[0] = X; v[0] = (next - X) / dt;
        const f = new Float64Array(N + 1); for (let i = 1; i <= N; i++) { f[i] = k * (x[i - 1] - x[i]) + c * (v[i - 1] - v[i]); if (i < N) f[i] += k * (x[i + 1] - x[i]) + c * (v[i + 1] - v[i]); }
        for (let i = 1; i <= N; i++) { v[i] += dt * f[i]; x[i] += dt * v[i]; }
      }
    }
    return { out, gap };
  }
  const curve = (k, c, w) => { const d = k * k + c * c * w * w; return [(-w * w * k) / d, (w * w * w * c) / d]; }; // h(jw) = (jw)^2 / (k + c jw)
  // The scaled relative graph of a real 2 x 2 matrix T by Theorem 1 of "The scaled relative graph of a linear operator":
  // SRG(T) = g(W(f(T))), W the numerical range. Gives the edge of its upper half, and points of single inputs.
  function srg([a, b, c, d], n) {
    const P = [1 + a * a + c * c, a * b + c * d, 1 + b * b + d * d], s = Math.sqrt(P[0] * P[2] - P[1] * P[1]), t = Math.sqrt(P[0] + P[2] + 2 * s), q = s * t; // (I + T'T)^(-1/2)
    const R = [(P[2] + s) / q, -P[1] / q, (P[0] + s) / q], S = [P[0] - 2, P[1], P[2] - 2], K = [2 * a, b + c, 2 * d]; // (T' - iI)(T - iI) = T'T - I - i(T + T')
    const cong = (M) => { const u = R[0] * M[0] + R[1] * M[1], v = R[0] * M[1] + R[1] * M[2], w = R[1] * M[0] + R[2] * M[1], z = R[1] * M[1] + R[2] * M[2]; return [u * R[0] + v * R[1], u * R[1] + v * R[2], w * R[1] + z * R[2]]; };
    const A = cong(S), B = cong(K).map((z) => -z), g = (x, y) => { const m = Math.max(0, 1 - x * x - y * y); return [y / (x - 1), Math.sqrt(m) / Math.abs(x - 1)]; }, edge = [];
    for (let i = 0; i < n; i++) { const w = (2 * Math.PI * i) / n, C = Math.cos(w), Z = Math.sin(w), M = A.map((z, j) => C * z + Z * B[j]), f = 0.5 * Math.atan2(2 * M[1], M[0] - M[2]), u = Math.cos(f), v = Math.sin(f), e = (Q) => Q[0] * u * u + 2 * Q[1] * u * v + Q[2] * v * v; edge.push(g(e(A), e(B))); }
    const points = []; for (let i = 0; i < 26; i++) for (let j = 0; j < 40; j++) { const f = (Math.PI * (i + 0.5)) / 52, p = (2 * Math.PI * j) / 40, x = [Math.cos(f), 0, Math.sin(f) * Math.cos(p), Math.sin(f) * Math.sin(p)], y = [a * x[0] + b * x[2], b * x[3], c * x[0] + d * x[2], d * x[3]], m = Math.hypot(...y), e = Math.acos(Math.max(-1, Math.min(1, (x[0] * y[0] + x[2] * y[2] + x[3] * y[3]) / m))); points.push([m * Math.cos(e), m * Math.sin(e)]); }
    const h = (a + d) / 2, D = h * h - (a * d - b * c), eig = D >= 0 ? [[h + Math.sqrt(D), 0], [h - Math.sqrt(D), 0]] : [[h, Math.sqrt(-D)]];
    return { edge, points, eig };
  }
  // Galperin's blocks: the masses in the ratio 100^r, the state (sqrt(M) V, sqrt(m) v) on a circle, one chord a collision.
  function pool(r) { const M = 100 ** r, at = [[-1, 0]]; let V = -1 / Math.sqrt(M), v = 0; for (let i = 0; i < 1e5; i++) { if (i % 2 === 0) { if (!(V < v - 1e-15)) break; [V, v] = [((M - 1) * V + 2 * v) / (M + 1), (2 * M * V - (M - 1) * v) / (M + 1)]; } else { if (!(v < 0)) break; v = -v; } at.push([V * Math.sqrt(M), v]); } return at; }
  return { gain, field, VIEW, chain, curve, srg, pool };
})();
if (typeof module !== "undefined") module.exports = Plates;

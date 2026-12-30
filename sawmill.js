// The pictures of the sawmill lectures: the workshop, the engine and its governor, the millwright and the animals.
// Everything is drawn in a world 620 wide and 540 high. What moves is handed in by the lecture.
const Sawmill = (() => {
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const SERIF = "Alegreya,Georgia,serif", SANS = SERIF;
  const C = { wall: "#3b2250", plank: "#412758", seam: "#2c1838", floor: "#24122f", floor2: "#2c1838", iron: "#7d64a0", iron2: "#ab95c6", steel: "#efe4f6",
    brass: "#ffb84d", brassD: "#cf8330", copper: "#ee6c57", copperD: "#9c3650", steam: "#f3efe6", wood: "#b9736b", woodD: "#7a4468", woodE: "#f6d3b0",
    fire: "#ffb84d", bed: "#50315f", slate: "#24122f", chalk: "#f3e6f3", dim: "#a58fbd", amber: "#ffb84d", red: "#ff5d6e", green: "#8ef0a0", blue: "#8cc8ff", pen: "#ff5d6e" };
  const rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h) };
  const line = (c, col, w, pts, dash) => { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.setLineDash([]) };
  const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill() };
  const ring = (c, x, y, r, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke() };
  const ell = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill() };
  const text = (c, s, x, y, font, col, al = "center", base = "middle") => { c.font = font; c.fillStyle = col; c.textAlign = al; c.textBaseline = base; c.fillText(s, x, y) };
  const rr = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill() };

  // ---------- particles: steam, sawdust, words, stars ----------
  const P = [];
  const spawn = (n, f) => { for (let i = 0; i < n; i++) P.push(Object.assign({ age: 0, life: 1.2, g: 0, r: 2, col: "#ddd", grow: 0 }, f(i))) };
  const clear = () => { P.length = 0 };
  function particles(c, dt) {
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.age += dt; if (p.age > p.life) { P.splice(i, 1); continue }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.grow * dt;
      c.globalAlpha = Math.max(0, 1 - p.age / p.life) * (p.a ?? 1);
      if (p.word) text(c, p.word, p.x, p.y, p.font || `900 italic 26px ${SERIF}`, p.col);
      else if (p.note) text(c, "♪", p.x, p.y, `700 18px ${SANS}`, p.col);
      else disc(c, p.x, p.y, p.r, p.col);
    }
    c.globalAlpha = 1;
  }
  const puff = (x, y, n = 3, s = 1) => spawn(n, () => ({ x: x + (Math.random() - .5) * 8, y, vx: (Math.random() - .3) * 20 * s, vy: -30 - Math.random() * 30 * s, r: 3 + Math.random() * 3, grow: 9 * s, life: 1 + Math.random() * .6, col: C.steam, a: .55 }));
  const dust = (x, y, n = 2) => spawn(n, () => ({ x, y, vx: 40 + Math.random() * 90, vy: -60 - Math.random() * 60, g: 260, r: 1 + Math.random() * 1.6, life: .7, col: Math.random() < .5 ? "#e8cf9c" : "#c99d5f" }));
  const comic = (x, y, word, col = C.amber, size = 26) => spawn(1, () => ({ x, y, vx: 0, vy: -22, life: 1.1, col, word, font: `900 italic ${size}px ${SERIF}` }));
  const stars = (x, y, n = 16, col = C.amber) => spawn(n, i => { const a = i / n * TAU; return { x, y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, g: 80, r: 2.2, life: .6, col } });
  const feathers = (x, y, n = 6) => spawn(n, () => ({ x, y, vx: (Math.random() - .5) * 120, vy: -40 - Math.random() * 60, g: 60, r: 2.4, life: 1.4, col: Math.random() < .5 ? "#fff6e8" : "#c98a4b" }));
  const notes = (x, y, col = C.chalk) => spawn(1, () => ({ x, y, vx: 10 + Math.random() * 10, vy: -30, life: 1.2, col, note: true }));

  // ---------- the mill's room ----------
  // A fixed scatter, so knots and motes stay put from frame to frame.
  const rnd = k => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };
  function room(c, now, o = {}) {
    rect(c, 0, 0, 620, 540, C.wall);
    if (o.big) bricks(c);
    else for (let x = 0, k = 0; x < 620; x += 46, k++) {
      rect(c, x, 0, 44, 470, k % 2 ? C.plank : C.wall); line(c, C.seam, 1.5, [[x, 0], [x, 470]]);
      for (let j = 0; j < 2; j++) { const ky = 60 + rnd(k * 3 + j) * 380; ell(c, x + 10 + rnd(k + j * 7) * 24, ky, 3, 1.6, C.seam) }
      if (k % 3 === 1) line(c, C.seam, 1, [[x + 4, 240 + rnd(k) * 120], [x + 40, 240 + rnd(k) * 120]]);
    }
    windowView(c, now);
    if (o.big) { c.fillStyle = "#8a5b9c"; c.beginPath(); c.moveTo(420, 150); c.lineTo(420, 34); c.lineTo(590, 34); c.lineTo(590, 150); c.lineTo(580, 150); c.lineTo(580, 42); c.lineTo(430, 42); c.lineTo(430, 150); c.fill() }
    // the light falling in, with dust turning in it
    c.globalAlpha = .07; c.fillStyle = "#fff4c9"; c.beginPath(); c.moveTo(430, 150); c.lineTo(580, 150); c.lineTo(520, 470); c.lineTo(300, 470); c.fill(); c.globalAlpha = 1;
    for (let k = 0; k < 18; k++) { const f = (now * (.02 + rnd(k) * .03) + rnd(k + 40)) % 1, y = 160 + f * 300, x = 430 - (430 - 300) * f + rnd(k + 9) * (150 - 90 * f) + Math.sin(now * .7 + k) * 6; c.globalAlpha = .35 * Math.sin(f * Math.PI); disc(c, x, y, 1.2, "#fff4c9") } c.globalAlpha = 1;
    // a beam
    rect(c, -460, 26, 1560, 12, C.woodD); rect(c, -460, 36, 1560, 3, C.seam);
    if (o.big) workshop(c, now, o);
    calendar(c, 396, 174, { year: o.year, next: o.next, flip: o.flip });
    // the floor, its planks and knots, and the mouse's hole in the skirting
    if (o.big) { rect(c, 0, 470, 620, 70, "#24122f"); for (let y = 470, k = 0; y < 540; y += 23, k++) { line(c, "#2c1838", 1.5, [[0, y], [620, y]]); for (let x = k % 2 * 30; x < 620; x += 60) line(c, "#2c1838", 1.2, [[x, y], [x, y + 23]]) } }
    else { rect(c, 0, 470, 620, 70, C.floor); for (let y = 482, k = 0; y < 540; y += 14, k++) { line(c, C.floor2, 1.5, [[0, y], [620, y]]); line(c, C.floor2, 1.2, [[60 + rnd(k) * 400, y], [60 + rnd(k) * 400, y + 14]]) } }
    rect(c, -460, 464, 1560, 6, C.seam);
    c.fillStyle = "#150a1c"; c.beginPath(); c.moveTo(398, 470); c.lineTo(398, 462); c.arc(408, 462, 10, Math.PI, 0); c.lineTo(418, 470); c.fill();
    // sawdust heaps up under the saw as logs are cut
    if (o.dust > 0) { const r = 10 + 30 * Math.min(1, o.dust); ell(c, 528, 471, r, 4 + 4 * Math.min(1, o.dust), "#d9b77c"); ell(c, 522, 469, r * .6, 3, "#e8cf9c") }
  }
  // The big mill's walls and what came with them: brick, a line shaft under the beam and a crane rail.
  function bricks(c) {
    // Only here and there a patch of bricks shows, so that the wall stays quiet behind the machine.
    rect(c, -460, -260, 1560, 740, "#3b2250");
    for (let r = 0; r < 41; r++) for (let k = 0; k < 34; k++) { const x = -460 + k * 46 + r % 2 * 23, y = -260 + r * 18, patch = Math.sin(x * .013 + 1.3) + Math.sin(y * .021 + x * .006 + 2); if (patch > .75 && rnd(r * 53 + k) > .42) rr(c, x + 2, y + 2, 42, 14, 2, rnd(k * 7 + r) > .5 ? "#472b5e" : "#341c47") }
  }
  function workshop(c, now, o) {
    const a = o.shaft || 0;
    rect(c, -460, 12, 1560, 5, C.iron2);
    for (const x of [120, 300, 480]) { rect(c, x - 3, 0, 6, 15, C.iron); ring(c, x, 14, 10, C.iron, 3); line(c, C.steel, 2, [[x - 10 * Math.cos(a), 14 - 10 * Math.sin(a)], [x + 10 * Math.cos(a), 14 + 10 * Math.sin(a)]]) }
    rect(c, -460, 39, 1560, 4, C.iron);
  }
  // The travelling crane: a trolley on the rail and a chain down to y.
  function crane(c, x, y) {
    rr(c, x - 14, 34, 28, 12, 2, C.iron2); disc(c, x - 8, 38, 3, C.steel); disc(c, x + 8, 38, 3, C.steel);
    line(c, "#1d0d27", 3, [[x, 46], [x, y]], [4, 3]); line(c, C.steel, 2.5, [[x - 5, y + 6], [x, y], [x + 5, y + 6]]);
  }
  function windowView(c, now) {
    const x = 430, y = 40, w = 150, h = 110;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#5b3f8e"); g.addColorStop(1, "#f29a7e"); c.fillStyle = g; c.fillRect(x, y, w, h);
    disc(c, 545, 66, 13, "#fff4c9");
    for (let k = 0; k < 3; k++) { const cx = x - 40 + ((now * (5 + k * 2) + k * 70) % (w + 80)), cy = y + 18 + k * 12; ell(c, cx, cy, 16, 5.5, "#d9a6c8"); ell(c, cx + 10, cy - 3, 10, 5.5, "#d9a6c8") }
    c.fillStyle = "#6b4183"; c.beginPath(); c.moveTo(x, y + 82); c.quadraticCurveTo(x + 50, y + 56, x + 100, y + 76); c.quadraticCurveTo(x + 130, y + 66, x + w, y + 74); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill();
    rect(c, x, y + 92, w, 18, "#9d78bd"); for (let k = 0; k < 6; k++) { const sx = x + ((now * 14 + k * 31) % w); line(c, "rgba(255,255,255,.6)", 1, [[sx, y + 98 + (k % 3) * 4], [sx + 6, y + 98 + (k % 3) * 4]]) }
    // another mill's wheel downstream, turning in the river
    const wx = x + 116, wy = y + 92; rect(c, wx - 4, wy - 26, 24, 18, "#3b2250"); c.fillStyle = "#2c1838"; c.beginPath(); c.moveTo(wx - 7, wy - 26); c.lineTo(wx + 8, wy - 36); c.lineTo(wx + 23, wy - 26); c.fill();
    ring(c, wx - 8, wy - 4, 10, "#1d0d27", 2); for (let k = 0; k < 6; k++) { const a = now * .9 + k * TAU / 6; line(c, "#1d0d27", 1.4, [[wx - 8, wy - 4], [wx - 8 + 10 * Math.cos(a), wy - 4 + 10 * Math.sin(a)]]) }
    for (const [tx, s] of [[x + 18, 1], [x + 40, .8], [x + 92, .9]]) { rect(c, tx - 1.5, y + 72, 3, 14 * s, "#1d0d27"); disc(c, tx, y + 66, 11 * s, "#50315f"); disc(c, tx + 5 * s, y + 70, 8 * s, "#5c3a70") }
    for (let k = 0; k < 2; k++) { const bx = x + ((now * 18 + k * 60) % (w + 20)) - 10, by = y + 30 + k * 10 + Math.sin(now * 2 + k) * 3, f = Math.sin(now * 9 + k) * 2.5; line(c, "#3a3a3a", 1.2, [[bx - 4, by - f], [bx, by], [bx + 4, by - f]]) }
    c.restore();
    line(c, C.woodD, 6, [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]); line(c, C.woodD, 4, [[x + 75, y], [x + 75, y + h]]); line(c, C.woodD, 4, [[x, y + 55], [x + w, y + 55]]);
    rect(c, x - 8, y + h, w + 16, 6, C.woodD);
  }
  // o.year is the page showing; o.flip (0 to 1) is the page above it turning over the top, showing o.next.
  function calendar(c, x, y, o = {}) {
    const page = yr => { rr(c, x, y, 30, 36, 2, "#efe6d0"); rect(c, x, y, 30, 9, "#b8322a"); text(c, `${yr}`, x + 15, y + 5, `700 8px ${SANS}`, "#fff");
      for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) rect(c, x + 3 + k * 5.4, y + 13 + r * 5.6, 3.6, 3.6, r === 2 && k === 3 ? "#b8322a" : "#cbb6d6") };
    page(o.next ?? o.year ?? 1790);
    if (o.flip > 0 && o.flip < 1) { c.save(); c.translate(0, y); c.scale(1, Math.max(.02, Math.cos(o.flip * Math.PI / 2))); c.translate(0, -y); page(o.year); c.restore() }
    line(c, "#5a4a36", 1, [[x + 15, y], [x + 15, y - 4]]); disc(c, x + 15, y - 4, 1.5, "#5a4a36");
  }
  // The log rack on the wall above the saw, with the rope the dog pulls. held is how many logs it shows; drop moves the lowest.
  function logRack(c, held, tug) {
    for (const bx of [480, 598]) { rect(c, bx, 208, 7, 72, C.woodD); rect(c, bx - 4, 276, 15, 5, C.iron) }
    for (let k = 0; k < held; k++) { const y = 204 + (3 - held + k) * 24; rr(c, 470, y, 150, 22, 10, C.wood); line(c, C.woodD, 1.2, [[484, y + 7], [600, y + 7]]); ell(c, 470, y + 11, 6, 11, C.woodE); ring(c, 470, y + 11, 3.5, C.woodD, 1) }
    const ty = 430 + tug * 14; line(c, "#b5925a", 2.5, [[604, 278], [604 - tug * 4, ty]]); rr(c, 598 - tug * 4, ty, 12, 7, 3, "#8a5a33");
    return [604 - tug * 4, ty + 3];
  }
  function mouse(c, now, x, o = {}) {
    c.save(); c.translate(x, 469); c.scale(o.face ?? 1, 1);
    ell(c, 0, -5, 9, 5.5, "#8d8a88"); disc(c, 8, -7, 4.5, "#8d8a88"); disc(c, 6, -12, 3.2, "#c9a0a6"); disc(c, 12, -7, 1.2, "#1d1a16"); disc(c, 13.5, -5.5, 1, "#e2707a");
    line(c, "#8d8a88", 1.2, [[-9, -4], [-18, -8 + Math.sin(now * 12) * 3]]);
    if (o.run) { const s = Math.sin(now * 40) * 2; line(c, "#6b6866", 1.2, [[-4, 0], [-4 + s, 1]]); line(c, "#6b6866", 1.2, [[4, 0], [4 - s, 1]]) }
    c.restore();
  }
  function chick(c, now, x, o = {}) {
    const hop = Math.abs(Math.sin(now * 6 + (o.seed || 0))) * (o.run ? 4 : 1);
    c.save(); c.translate(x, 470 - hop); c.scale(o.face ?? 1, 1);
    disc(c, 0, -6, 5, "#f7d84a"); disc(c, 4, -11, 3.5, "#f7d84a"); disc(c, 5, -12, .9, "#1d1a16"); c.fillStyle = "#f0a020"; c.beginPath(); c.moveTo(7, -11); c.lineTo(10, -10); c.lineTo(7, -9); c.fill();
    line(c, "#e0a23a", 1, [[-1, -1], [-1, 0]]); line(c, "#e0a23a", 1, [[2, -1], [2, 0]]);
    c.restore();
  }

  // ---------- the machine ----------
  // Positions the explainer uses for walking to things.
  const AT = { boiler: 58, valve: 150, pipeY: 250, cylX0: 150, cylX1: 262, cylY: 360, fly: [362, 388], R: 74, spindle: 362, top: 74, arm: 70, link: 40,
    saw: [524, 414], sawR: 46, bench: [440, 612, 440], lever: 160, rodX: 160, winder: [160, 196], gauge: [208, 98], mark: 0 };
  // The ball angle from the sleeve's reading z: 15 degrees at rest, out to 55 as z grows past 1.3.
  const theta = z => (15 + 40 * clamp(z / 1.3, 0, 1)) * Math.PI / 180;
  const sleeveY = z => { const th = theta(z), h = AT.link, a = AT.arm / 2; return AT.top + a * Math.cos(th) + Math.sqrt(h * h - (a * Math.sin(th)) ** 2) };
  // The pivot slides along the lever: the valve moves K/3 times as far as the sleeve. K = 0 puts it at the rod.
  const pivotX = K => AT.rodX + 200 * K / (K + 3);
  // How far open the valve looks for an opening u: smooth, so small openings show and a large one nears wide open.
  const openLook = u => clamp(1 - Math.exp(-Math.max(0, u) / 1.6), 0, 1);

  function boiler(c, now, o) {
    const x = 18, y = 300;
    c.save(); if (o.big) { c.translate(x + 41, 470); c.scale(1.16, 1.14); c.translate(-x - 41, -470) }
    rr(c, x, y - 6, 82, 176, [38, 38, 4, 4], C.iron2); c.save(); c.beginPath(); c.roundRect(x, y - 6, 82, 176, [38, 38, 4, 4]); c.clip(); c.globalAlpha = .28; rect(c, x + 12, y - 6, 13, 176, C.steel); c.globalAlpha = .4; rect(c, x + 64, y - 6, 18, 176, C.iron); c.globalAlpha = 1; for (const b of [30, 98]) rect(c, x, y + b, 82, 7, C.iron); c.restore(); rr(c, x - 5, y + 158, 92, 12, 2, C.iron);
    rect(c, x + 26, 186, 18, 114, C.iron); rect(c, x + 22, 182, 26, 8, C.iron2);
    const f = .6 + .4 * Math.sin(now * 9) * Math.sin(now * 5.3);
    rr(c, x + 17, y + 114, 48, 38, [24, 24, 4, 4], "#1d0d27"); c.globalAlpha = .6 + .4 * f; rr(c, x + 23, y + 120, 36, 27, [18, 18, 2, 2], C.fire); c.globalAlpha = 1; for (let k = 1; k < 4; k++) line(c, "#1d0d27", 3, [[x + 23 + k * 9, y + 119], [x + 23 + k * 9, y + 148]]);
    if (o.big) { for (const b of [33.5, 101.5]) for (let k = 0; k < 7; k++) disc(c, x + 8 + k * 11, y + b, 1.6, C.steel); rect(c, x + 22, 176, 26, 8, C.brassD) }
    c.restore();
  }
  function pipe(c, o) {
    const pts = [[78, 300], [78, AT.pipeY], [210, AT.pipeY], [210, AT.cylY]];
    line(c, C.copperD, 13, pts); line(c, C.copper, 9, pts); line(c, "#ff9d85", 2, pts.map(([a, b]) => [a - 2, b - 2]));
    if (o.big) for (const x of [92, 112, 180, 198]) rect(c, x, AT.pipeY - 8, 5, 16, C.brassD);
  }
  function valve(c, u, o = {}) {
    const x = AT.valve, y = AT.pipeY, f = openLook(u), a = Math.PI / 2 * (1 - f);
    disc(c, x, y, 15, C.iron); disc(c, x, y, 11, "#1d0d27");
    line(c, C.steel, 4, [[x - 11 * Math.cos(a), y - 11 * Math.sin(a)], [x + 11 * Math.cos(a), y + 11 * Math.sin(a)]]);
    // the valve's arm, which the rod moves
    const ax = x + 20 * Math.cos(-Math.PI / 4 - a / 2), ay = y + 20 * Math.sin(-Math.PI / 4 - a / 2);
    line(c, C.iron2, 4, [[x, y], [ax, ay]]); disc(c, ax, ay, 3.5, C.iron2);
    if (o.label) text(c, "valve", x - 2, y + 32, `600 13px ${SANS}`, C.chalk);
    return [ax, ay];
  }
  // The steam chest: its needle reads the steam's push m, which lags the valve. off moves it while the crane carries it.
  function steamChest(c, m = 0, off = [0, 0]) {
    c.save(); c.translate(off[0], off[1]);
    rr(c, 190, 268, 40, 64, 14, C.copperD); rr(c, 194, 272, 32, 56, 12, C.copper);
    const a = -2.6 + 2.0 * clamp(m / 2, 0, 1);
    disc(c, 244, 286, 10, C.chalk); ring(c, 244, 286, 10, C.iron, 2); line(c, C.iron, 1.5, [[244, 286], [244 + 7 * Math.cos(a), 286 + 7 * Math.sin(a)]]); line(c, C.copperD, 3, [[230, 290], [236, 288]]);
    c.restore();
  }
  function cylinder(c, ang) {
    const x0 = AT.cylX0, x1 = AT.cylX1, y = AT.cylY;
    rect(c, x0 + 10, y + 50, x1 - x0 - 20, 470 - y - 50, C.bed); rect(c, x0 + 2, y + 52, x1 - x0 - 4, 9, C.iron); rect(c, x0 + 2, 462, x1 - x0 - 4, 8, C.iron);
    rr(c, x0, y, x1 - x0, 52, 4, C.iron2); c.globalAlpha = .28; rect(c, x0 + 8, y + 5, x1 - x0 - 16, 7, C.steel); c.globalAlpha = 1; rr(c, x0 - 3, y - 4, 11, 60, 3, C.iron); rr(c, x1 - 8, y - 4, 11, 60, 3, C.iron);
    const [fx, fy] = AT.fly, cr = 26, px = fx + cr * Math.cos(ang), py = fy + cr * Math.sin(ang);
    const head = 300 + cr * Math.cos(ang) - 18, pis = head - 70;
    rect(c, pis - 6, y + 6, 12, 40, "#3b2250"); line(c, C.steel, 5, [[pis, y + 26], [head, y + 26]]); rect(c, head - 7, y + 18, 14, 16, C.iron);
    line(c, C.steel, 5, [[head, y + 26], [px, py]]); disc(c, px, py, 5, C.brass);
  }
  function flywheel(c, ang, o = {}) {
    const [x, y] = AT.fly, R = AT.R;
    c.fillStyle = C.bed; c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x + 12, y); c.lineTo(x + 34, 470); c.lineTo(x - 34, 470); c.fill(); rect(c, x - 42, 463, 84, 7, C.iron);
    c.fillStyle = C.iron2; for (let k = 0; k < 6; k++) { const a = ang + k * TAU / 6, u = Math.cos(a), v = Math.sin(a), q = R - 6; c.beginPath(); c.moveTo(x - 5.5 * v, y + 5.5 * u); c.lineTo(x + q * u - 2.6 * v, y + q * v + 2.6 * u); c.lineTo(x + q * u + 2.6 * v, y + q * v - 2.6 * u); c.lineTo(x + 5.5 * v, y - 5.5 * u); c.fill() }
    ring(c, x, y, R - 3, C.iron, 17); ring(c, x, y, R - 6, C.iron2, 5);
    disc(c, x, y, 18, C.iron2); disc(c, x, y, 6, C.brass);
    if (o.big) ring(c, x, y, 18, C.brass, 2.5);
  }
  function belt(c, ang, hubY = AT.saw[1]) {
    const [x, y] = AT.fly, sx = AT.saw[0], sy = hubY;
    line(c, "#150a1c", 3, [[x, y - 18], [sx, sy - 10]]); line(c, "#150a1c", 3, [[x, y + 18], [sx, sy + 10]]);
    // a mark on the belt shows it moving
    const f = ((ang * 18 / TAU) % 1 + 1) % 1; disc(c, x + (sx - x) * f, y - 18 + (sy - 10 - y + 18) * f, 2.5, C.woodE);
  }
  function bench(c) {
    rect(c, AT.bench[0], AT.bench[2], AT.bench[1] - AT.bench[0], 10, C.woodD); line(c, C.woodD, 7, [[AT.bench[0] + 12, 450], [AT.bench[0] + 12, 470]]); line(c, C.woodD, 7, [[AT.bench[1] - 12, 450], [AT.bench[1] - 12, 470]]);
  }
  // The blade is seen nearly edge-on, square across the log, on a hanger that lets it down as it cuts. y is its hub.
  const SQUASH = .3;
  function saw(c, ang, o = {}) {
    const x = AT.saw[0], R = o.R || AT.sawR, y = o.y ?? AT.saw[1];
    rect(c, x - 26, 282, 52, 6, C.iron); rect(c, x + 16, 288, 5, y - 286, C.iron2); rect(c, x + 2, y - 3, 19, 6, C.iron2);
    c.save(); c.translate(x, y); c.scale(SQUASH, 1); c.rotate(ang);
    c.fillStyle = "#efe4f6"; c.beginPath();
    for (let k = 0; k < 36; k++) { const a = k / 36 * TAU, b = (k + .5) / 36 * TAU; c.lineTo(R * Math.cos(a), R * Math.sin(a)); c.lineTo((R - 7) * Math.cos(b), (R - 7) * Math.sin(b)) }
    c.closePath(); c.fill(); c.strokeStyle = "#8a5b9c"; c.lineWidth = 1.2; c.stroke();
    ring(c, 0, 0, R - 18, "#ab95c6", 1.5); line(c, "#ab95c6", 3, [[-(R - 12), 0], [R - 12, 0]]); line(c, "#ab95c6", 3, [[0, -(R - 12)], [0, R - 12]]);
    c.restore();
    ell(c, x, y, 5, 10, C.iron2); ell(c, x, y, 2, 4, C.brass);
  }
  function logBody(c, x, y, w, h) {
    rr(c, x, y, w, h, Math.min(12, h / 2), C.wood); line(c, C.woodD, 1.5, [[x + 14, y + h * .28], [x + w - 20, y + h * .28]]); line(c, C.woodD, 1.5, [[x + 26, y + h * .68], [x + w - 34, y + h * .68]]);
    ell(c, x + w, y + h / 2, 8, h / 2, C.woodE); ring(c, x + w, y + h / 2, h * .18, C.woodD, 1);
  }
  // A log on the bench. o.h its thickness, o.f how far through the kerf has gone, o.R the blade, o.rough how ragged a hunting saw left it.
  function log(c, x, o = {}) {
    const h = o.h || 28, w = 150, y = 440 - h, f = clamp(o.f || 0, 0, 1), k = AT.saw[0], R = o.R || AT.sawR;
    logBody(c, x, y, w, h); if (f <= 0) return;
    const hub = y + f * h - R, a = R * SQUASH, top = Math.acos(clamp((hub + R - (y + f * h) + (y - hub)) / R, -1, 1)), rough = o.rough || 0, pts = [];
    for (let i = 0; i <= 24; i++) { const th = Math.PI / 2 - top + i / 24 * 2 * top; pts.push([k + a * Math.cos(th) + (rnd(i * 3 + 1) - .5) * 3.5 * rough, hub + R * Math.sin(th) + (rnd(i * 3 + 2) - .5) * 3 * rough]) }
    c.save(); c.beginPath(); c.rect(x - 8, y, w + 16, h); c.clip();
    c.fillStyle = "#1a120c"; c.beginPath(); c.moveTo(pts[0][0], y - 2); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(pts.at(-1)[0], y - 2); c.closePath(); c.fill();
    line(c, "#efd9ae", 2, pts);
    // what still holds the log together, while there is any
    if (f < 1) for (let i = 0; i < 7; i++) { const sx = k - a * .7 + i * a * .24; line(c, "#e8cf9c", 1.1, [[sx, y + f * h], [sx + (rnd(i) - .5) * 4, y + f * h + 4 + rnd(i + 5) * 3]]) }
    c.restore();
  }
  // One half of a log cut through, its fresh face showing. side -1 is the left. o.dx, o.dy, o.rot move it as it falls.
  function logHalf(c, x, h, side, o = {}) {
    const k = AT.saw[0], y = 440 - h, x0 = side < 0 ? x : k + 6, w = side < 0 ? k - 6 - x : x + 150 - k - 6;
    c.save(); c.translate(x0 + w / 2 + (o.dx || 0), y + h / 2 + (o.dy || 0)); c.rotate(o.rot || 0);
    rr(c, -w / 2, -h / 2, w, h, Math.min(10, h / 2), C.wood); line(c, C.woodD, 1.5, [[-w / 2 + 10, -h * .22], [w / 2 - 10, -h * .22]]); line(c, C.woodD, 1.5, [[-w / 2 + 16, h * .18], [w / 2 - 14, h * .18]]);
    const face = -side * w / 2; ell(c, face, 0, 6, h / 2, "#f2dfb8"); ring(c, face, 0, h * .3, "#c99d5f", 1); ring(c, face, 0, h * .14, "#c99d5f", 1);
    if (side > 0) { ell(c, w / 2, 0, 7, h / 2, C.woodE); ring(c, w / 2, 0, h * .18, C.woodD, 1) }
    c.restore();
  }
  // The oil pot on the spindle: a plunger on the sleeve works in the oil, so the sleeve lags. off moves it while the crane carries it.
  function oilPot(c, z = 1, off = [0, 0]) {
    const x = AT.spindle + off[0], y = 214 + off[1], py = y + 26 - 12 * clamp(z / 1.3, 0, 1);
    rr(c, x - 22, y, 44, 48, 6, "#6b4f2a"); rr(c, x - 18, y + 4, 36, 40, 4, "#3a2a14"); rect(c, x - 18, y + 12, 36, 32, "#b98a2e"); line(c, "#f0c060", 2, [[x - 15, y + 12], [x + 15, y + 12]]);
    rr(c, x - 13, py, 26, 6, 2, C.steel);
  }
  // The governor: spindle, arms, balls, sleeve and the red mark. spin is the spindle's angle, z the sleeve's reading, r the mark.
  function governor(c, spin, z, r, o = {}) {
    const x = AT.spindle, top = AT.top, th = theta(z), sy = sleeveY(z), a = AT.arm;
    rect(c, x - 14, 300, 28, 12, C.iron); line(c, C.iron, 5, [[x, 300], [x, top - 14]]); disc(c, x, top, 5, C.iron2);
    // the balls turn with the spindle: drawn as their swing seen side on, so one is nearer than the other
    const sweep = Math.cos(spin), depth = Math.sin(spin);
    const ball = side => { const bx = x + side * a * Math.sin(th) * sweep, by = top + a * Math.cos(th), mx = x + side * a / 2 * Math.sin(th) * sweep, my = top + a / 2 * Math.cos(th);
      line(c, C.iron2, 3.5, [[x, top], [bx, by]]); line(c, C.iron2, 2.5, [[mx, my], [x, sy - 10]]);
      const near = side * depth > 0, R = (12 + 4.5 * (o.heavy || 0)) * (near ? 1.06 : .94); disc(c, bx, by, R, near ? C.brass : C.brassD); disc(c, bx - 3, by - 4, 3.5, "#ffe5a6") };
    const order = depth > 0 ? [-1, 1] : [1, -1]; ball(order[0]); ball(order[1]);
    // the mark: where the sleeve would sit at the setpoint
    if (r !== null && r !== undefined) { const my = sleeveY(r) - 10; line(c, C.pen, 3, [[x - 15, my], [x + 15, my]]); if (o.markLabel) { rr(c, x + 19, my - 8, 32, 16, 3, "rgba(20,16,12,.8)"); text(c, "mark", x + 35, my, `700 12px ${SANS}`, C.red) } }
    rr(c, x - 9, sy - 10, 18, 20, 3, C.iron2); line(c, C.steel, 1.5, [[x - 9, sy], [x + 9, sy]]);
    return sy;
  }
  // The lever from the sleeve to the rod, on its sliding pivot, tilted as the sleeve moves from the mark; then the rod, the winder and the valve's arm.
  function linkage(c, sy, K, o = {}) {
    const px = pivotX(K), y0 = AT.lever, dy = clamp(sy - (o.markY ?? sy), -30, 30), ratio = (px - AT.rodX) / (AT.spindle - px || 1);
    const rightY = y0 + dy, leftY = y0 - clamp(dy * ratio, -30, 30);
    line(c, C.iron2, 6, [[AT.rodX, leftY], [AT.spindle, rightY]]);
    line(c, C.iron2, 2, [[AT.spindle - 4, rightY], [AT.spindle - 4, sy]]);
    // the pivot on its post
    const py = leftY + (rightY - leftY) * (px - AT.rodX) / (AT.spindle - AT.rodX);
    c.fillStyle = C.brass; c.beginPath(); c.moveTo(px, py + 3); c.lineTo(px - 9, py + 20); c.lineTo(px + 9, py + 20); c.fill(); rect(c, px - 14, py + 20, 28, 4, C.brassD);
    if (o.pivotLabel) { const tx = o.winder > .01 ? Math.max(px, 222) : px; rr(c, tx - 26, py + 27, 52, 17, 3, "rgba(20,16,12,.8)"); text(c, o.pivotLabel, tx, py + 36, `700 12px ${SANS}`, C.amber) }
    // the rod down to the valve, broken by the winder's screw
    const [wx, wy] = AT.winder, hooked = o.hooked !== false;
    line(c, C.steel, 3, [[AT.rodX, leftY], [wx, wy - 14]]);
    line(c, C.steel, 3, [[wx, wy - 14], [wx, wy + 14]]);
    const fit = o.winder || 0;
    if (fit > .01) { c.save(); c.translate(wx, wy); c.scale(fit, fit); c.translate(-wx, -wy); rr(c, wx - 7, wy - 14, 14, 28, 2, C.iron); for (let k = 0; k < 4; k++) line(c, C.steel, 1.2, [[wx - 6, wy - 10 + k * 6], [wx + 6, wy - 7 + k * 6]]);
      const hx = wx + 22, a = o.winderAng || 0; ring(c, hx, wy, 10, C.brass, 3); line(c, C.brass, 2, [[hx - 10 * Math.cos(a), wy - 10 * Math.sin(a)], [hx + 10 * Math.cos(a), wy + 10 * Math.sin(a)]]); line(c, C.brass, 2, [[hx + 10 * Math.sin(a), wy - 10 * Math.cos(a)], [hx - 10 * Math.sin(a), wy + 10 * Math.cos(a)]]); line(c, C.iron2, 2, [[wx + 7, wy], [hx - 10, wy]]);
      c.restore() }
    const [ax, ay] = o.arm, hk = o.hook ?? (hooked ? 1 : 0), ex = wx + 4 + (ax - wx - 4) * hk, ey = wy + 30 + (ay - wy - 30) * hk;
    line(c, C.steel, 3, [[wx, wy + 14], [ex, ey]]); if (hk < .98) disc(c, ex, ey, 3, C.steel);
    return { px, py };
  }
  function gauge(c, y, r, o = {}) {
    const [x, gy] = AT.gauge, R = 42, ang = v => Math.PI * (1.15 + .7 * clamp(v / 1.5, -.02, 1.02));
    disc(c, x, gy, R + 4, C.brassD); disc(c, x, gy, R, "#f3e6f3");
    for (let v = 0; v <= 1.5001; v += .25) { const a = ang(v); line(c, "#3a2f22", v % .5 < .01 ? 2 : 1, [[x + (R - 7) * Math.cos(a), gy + (R - 7) * Math.sin(a)], [x + (R - 2) * Math.cos(a), gy + (R - 2) * Math.sin(a)]]) }
    if (r !== null && r !== undefined) { const a = ang(r); line(c, C.pen, 3.5, [[x + (R - 9) * Math.cos(a), gy + (R - 9) * Math.sin(a)], [x + R * Math.cos(a), gy + R * Math.sin(a)]]) }
    const a = ang(y); line(c, "#1d1a16", 2.5, [[x, gy], [x + (R - 6) * Math.cos(a), gy + (R - 6) * Math.sin(a)]]); disc(c, x, gy, 3.5, "#1d1a16");
    text(c, "speed", x, gy + 18, `700 13px ${SANS}`, "#5a4a36");
  }

  // ---------- the people and animals ----------
  // The millwright: about 130 tall, feet at y = 470. o: walk (a phase), face, reach (0 to 1, his pole up), pole, carry, wheel,
  // cheer, worry, point, watch (his pocket watch out while a run goes), idle (he scratches his beard now and then), mood.
  function millwright(c, now, x, o = {}) {
    const w = o.walk ? Math.sin(o.walk) : 0, f = o.face ?? 1, bob = o.walk ? Math.abs(Math.sin(o.walk)) * 2 : Math.sin(now * 1.6) * .6;
    c.save(); c.translate(x, 470); c.scale(f, 1); c.translate(0, -bob);
    const skin = "#e9b98f", shirt = "#f3e6f3", trous = "#5b3f86", brace = "#7a3b1f", apron = "#cf8330";
    const leg = (dx, sw) => { line(c, trous, 10, [[dx, -54], [dx + sw * 9, -12]]); rr(c, dx + sw * 9 - 7, -12, 18, 10, 4, "#2a1f19"); rect(c, dx + sw * 9 - 7, -3, 18, 3, "#140f0b") };
    leg(-6, w); leg(6, -w); rr(c, -2 + w * 3, -40, 7, 6, 2, "#6d5199");
    // body: shirt, braces, apron with its pocket and pencil, neckerchief
    rr(c, -18, -102, 36, 52, 9, shirt);
    line(c, brace, 3.5, [[-9, -100], [-7, -56]]); line(c, brace, 3.5, [[9, -100], [7, -56]]);
    c.fillStyle = apron; c.beginPath(); c.moveTo(-13, -86); c.lineTo(13, -86); c.lineTo(16, -30); c.lineTo(-16, -30); c.closePath(); c.fill();
    rr(c, -8, -66, 16, 11, 2, "#a8652a"); line(c, "#e3c26a", 2, [[4, -70], [6, -60]]); line(c, "#5a3a1a", 1.2, [[-13, -86], [-11, -94]]); line(c, "#5a3a1a", 1.2, [[13, -86], [11, -94]]);
    c.fillStyle = "#b8322a"; c.beginPath(); c.moveTo(-8, -103); c.lineTo(8, -103); c.lineTo(0, -94); c.fill();
    // arms: a shirt sleeve to the elbow, rolled, then the forearm
    const reach = o.reach || 0, cheer = o.cheer ? 1 : 0, worry = o.worry ? 1 : 0, scratch = o.idle && (now % 7.5) < 1.4;
    let hand = [21, -60], hand2 = [-21, -60];
    if (o.watch) hand = [12, -82];
    if (reach) hand = [18 + 10 * reach, -96 - 30 * reach];
    if (o.wheel) hand = [24 + 6 * Math.cos(now * 8), -76 + 6 * Math.sin(now * 8)];
    if (cheer) { hand = [24, -138 + 4 * Math.sin(now * 12)]; hand2 = [-24, -138 + 4 * Math.cos(now * 12)] }
    if (worry) { hand = [10, -118]; hand2 = [-10, -118] }
    if (o.point) hand = [36, -100];
    if (scratch) hand = [8 + Math.sin(now * 20) * 1.5, -104];
    if (o.carry) { hand = [26, -72]; hand2 = [20, -68] }
    if (o.salute) hand = [11, -128];
    const arm = (sh, hd, out) => { const el = [(sh[0] + hd[0]) / 2 + out * 6, (sh[1] + hd[1]) / 2 + 4]; line(c, shirt, 8, [sh, el]); ell(c, el[0], el[1], 4.6, 3.4, "#cbb6d6"); line(c, skin, 6, [el, hd]); disc(c, hd[0], hd[1], 4.5, skin) };
    arm([-13, -96], hand2, -1);
    if (o.watch) { line(c, "#ffb84d", 1, [[4, -62], [hand[0], hand[1]]]); disc(c, hand[0] + 3, hand[1] - 2, 5.5, "#ffb84d"); disc(c, hand[0] + 3, hand[1] - 2, 4, "#f7eed2"); line(c, "#1d1a16", .8, [[hand[0] + 3, hand[1] - 2], [hand[0] + 3 + 3 * Math.cos(now * 3), hand[1] - 2 + 3 * Math.sin(now * 3)]]) }
    arm([13, -96], hand, 1);
    if (o.carryItem) { rr(c, 18, -86, 16, 26, 2, C.iron); for (let k = 0; k < 4; k++) line(c, C.steel, 1.2, [[19, -81 + k * 6], [33, -78 + k * 6]]); ring(c, 40, -73, 7, C.brass, 2.5) }
    if (reach && o.pole) { const tip = [hand[0] + 24 * reach, hand[1] - 190 * reach]; line(c, "#8a6a3e", 3, [[hand[0] - 10 * reach, hand[1] + 50 * reach], tip]); line(c, C.steel, 2, [tip, [tip[0] + 6, tip[1] - 6], [tip[0] + 10, tip[1]]]) }
    // head: ear, nose, an eye that blinks, eyebrows that say how he feels, beard and moustache, and his cap
    const mood = o.mood || "calm", blink = (now % 3.7) < .12, hy = -116;
    disc(c, 0, hy, 14, skin); ell(c, -11, hy + 1, 3, 4.5, "#dca57c");
    ell(c, 0, hy + 10, 13, 9, "#8a5a33"); ell(c, 2, hy + 14, 9, 7, "#7a4c2a");
    ell(c, 13, hy + 2, 4.5, 3.6, "#d99a70");
    if (blink) line(c, "#2a1f19", 1.5, [[3, hy - 3], [8, hy - 3]]); else { disc(c, 6, hy - 3, 2.1, "#2a1f19"); disc(c, 6.6, hy - 3.6, .7, "#fff") }
    const brow = mood === "cross" ? [[2, hy - 9], [9, hy - 6]] : worry ? [[2, hy - 7], [9, hy - 10]] : mood === "glad" ? [[2, hy - 9], [9, hy - 10]] : [[2, hy - 8], [9, hy - 8]];
    line(c, "#5b3a22", 2, brow);
    line(c, "#6b4224", 3, [[4, hy + 5], [10, hy + 6], [15, hy + 4]]);
    if (mood === "glad" || cheer) line(c, "#5a2e1a", 1.6, [[6, hy + 8], [9, hy + 10], [12, hy + 8]]); else if (worry) ell(c, 9, hy + 10, 2, 2.5, "#5a2e1a"); else if (mood === "cross") line(c, "#5a2e1a", 1.6, [[6, hy + 10], [9, hy + 8], [12, hy + 10]]);
    const lift = cheer ? 6 + 6 * Math.abs(Math.sin(now * 6)) : 0;
    c.save(); c.translate(0, -lift - (o.salute ? 5 : 0)); c.rotate(cheer ? Math.sin(now * 6) * .15 : o.salute ? -.12 : 0);
    if (o.bowler) { ell(c, 0, hy - 9, 19, 4, "#1d0d27"); c.fillStyle = "#1d0d27"; c.beginPath(); c.arc(0, hy - 10, 13, Math.PI, 0); c.fill(); rect(c, -13, hy - 13, 26, 3.5, "#7a3b1f") }
    else { ell(c, 0, hy - 10, 16, 7, "#4b4a3c"); ell(c, 9, hy - 7, 12, 3.6, "#3b3a2e"); disc(c, 0, hy - 16, 1.8, "#3b3a2e") }
    c.restore();
    c.restore();
  }
  // The dog: a scruffy terrier with a patch over one eye and a red collar, about 42 tall.
  // o.mode: sit (with idle business: pant, scratch, tilt, lie), run, tug, howl, hide, beg, zoom. face: 1 right, -1 left.
  function dog(c, now, x, o = {}) {
    const mode = o.mode || "sit", f = o.face ?? -1, run = mode === "run" || mode === "zoom";
    const idle = mode === "sit" && !o.alert ? ["pant", "scratch", "tilt", "lie"][Math.floor((now + 2) / 4.5) % 4] : null;
    const lie = idle === "lie" || mode === "hide", tilt = (idle === "tilt" || o.tilt) ? .35 : 0, scratchK = idle === "scratch";
    c.save(); c.translate(x, 470 - (o.lift || 0)); c.scale(f, 1);
    const body = "#c9a46a", dark = "#8a6436", belly = "#ead6a8";
    const gait = run ? Math.sin(now * (mode === "zoom" ? 26 : 18)) : 0;
    // tail
    const wagRate = o.wag ? 24 : mode === "hide" ? 0 : 4, tail = mode === "hide" ? -.6 : mode === "tug" ? .2 : 1 + Math.sin(now * wagRate) * (o.wag ? .55 : .15);
    const tb = lie ? [-22, -10] : [-20, -26]; line(c, body, 5, [tb, [tb[0] - 9 * Math.cos(tail), tb[1] - 9 * Math.sin(tail)], [tb[0] - 14 * Math.cos(tail - .3), tb[1] - 15 * Math.sin(tail - .3)]]);
    // legs
    const legs = lie ? [[-18, 0, -16, -6], [-8, 0, -8, -6], [16, 0, 8, -6], [22, 0, 14, -6]]
      : mode === "sit" || mode === "howl" || mode === "beg" ? [[-14, 0, -12, -12], [-6, 0, -7, -12], [12, 0, 12, -16], [18, 0, 17, -16]]
      : mode === "tug" ? [[-20, 0, -14, -16], [-12, 0, -8, -16], [8, 0, 10, -16], [16, 0, 15, -16]]
      : [[-17 + gait * 6, 0, -14, -15], [-9 - gait * 6, 0, -9, -15], [10 - gait * 6, 0, 10, -15], [17 + gait * 6, 0, 16, -15]];
    for (const [a, b, cc, d] of legs) { line(c, dark, 5, [[cc, d], [a, b]]); ell(c, a + 1.5, b - 1, 3, 2, dark) }
    if (scratchK) line(c, dark, 5, [[-6, -14], [6 + Math.sin(now * 30) * 3, -38]]);
    // body, belly, collar
    const by = lie ? -9 : mode === "sit" || mode === "howl" || mode === "beg" ? -22 : -23, rot = lie ? 0 : mode === "sit" || mode === "howl" || mode === "beg" ? -.4 : mode === "tug" ? .15 : 0;
    ell(c, 0, by, 22, lie ? 9 : 12, body, rot); ell(c, 4, by + 5, 11, 5, belly, rot);
    for (let k = 0; k < 4; k++) line(c, dark, 1.2, [[-12 + k * 6, by - 9], [-10 + k * 6, by - 13]]);
    // head
    const hx = lie ? 24 : mode === "tug" ? 26 : 22, hy = lie ? -12 : mode === "sit" || mode === "howl" || mode === "beg" ? -44 : -36;
    const head = mode === "howl" ? -.75 : mode === "tug" ? .25 : mode === "hide" ? .3 : 0;
    c.save(); c.translate(hx, hy); c.rotate(head + tilt);
    rect(c, -8, 8, 12, 3, "#c0392b"); disc(c, -2, 13, 2.2, "#e8c44a");
    ell(c, 0, 0, 12, 11, body); ell(c, 11, 5, 9, 6, belly); disc(c, 19, 3, 2.8, "#1d1a16");
    ell(c, 3, -3, 5.5, 4.5, dark); disc(c, 4, -3, 2, "#1d1a16"); disc(c, 4.6, -3.6, .7, "#fff");
    line(c, dark, 1.2, [[0, -9], [4, -11]]);
    const ear = mode === "hide" ? 1.4 : mode === "run" ? -.5 : .3 + Math.sin(now * 2.2) * .08; c.save(); c.translate(-5, -7); c.rotate(ear); ell(c, -2, 5, 4.5, 9.5, dark); c.restore();
    if (mode === "howl") ell(c, 16, 9, 3.2, 2.6, "#6b2a2a");
    if (mode === "tug") { line(c, "#b5925a", 2.5, [[18, 8], [26, 12]]) }
    if (idle === "pant" || o.tongue || mode === "zoom" || o.wag) ell(c, 14, 11 + Math.sin(now * 14) * 1, 2.6, 4.2, "#e2707a");
    c.restore();
    c.restore();
  }
  function cat(c, now, x, y, o = {}) {
    c.save(); c.translate(x, y); const up = o.fright ? 1 : 0;
    const fur = "#1a0d22";
    ell(c, 0, -12 - 6 * up, 16, 10 + 4 * up, fur); disc(c, 14, -24 - 8 * up, 8, fur);
    c.fillStyle = fur; c.beginPath(); c.moveTo(9, -29 - 8 * up); c.lineTo(11, -38 - 8 * up); c.lineTo(15, -31 - 8 * up); c.fill(); c.beginPath(); c.moveTo(16, -31 - 8 * up); c.lineTo(20, -38 - 8 * up); c.lineTo(21, -28 - 8 * up); c.fill();
    disc(c, 16, -25 - 8 * up, 2, up ? "#fff" : "#c7e36b"); disc(c, 20, -25 - 8 * up, 2, up ? "#fff" : "#c7e36b");
    const t = Math.sin(now * 2) * .3; line(c, fur, 4, [[-14, -10], [-24, -18 - 10 * Math.cos(t) - 8 * up]]);
    if (up) for (let k = 0; k < 7; k++) line(c, fur, 1.5, [[-12 + k * 4, -20 - 10], [-13 + k * 4, -27 - 10]]);
    if (o.paw) line(c, fur, 4, [[12, -16], [26, -22 + 6 * Math.sin(now * 20)]]);
    c.restore();
  }
  function hen(c, now, x, o = {}) {
    const y = (o.y ?? 470) - (o.hop || 0), f = o.face ?? 1, peck = o.flap ? 0 : Math.max(0, Math.sin(now * 3 + (o.seed || 0))) ** 8;
    c.save(); c.translate(x, y); c.scale(f, 1);
    line(c, "#e0a23a", 2, [[-3, -8], [-4, 0]]); line(c, "#e0a23a", 2, [[3, -8], [4, 0]]);
    ell(c, 0, -16, 13, 10, o.col || "#f6efe0");
    const flap = o.flap ? Math.sin(now * 30) * .9 : 0; c.save(); c.translate(-2, -17); c.rotate(-.3 - flap); ell(c, 0, 0, 9, 5, o.wing || "#e4d6bb"); c.restore();
    c.save(); c.translate(10, -24 + 10 * peck); c.rotate(peck * 1.1);
    disc(c, 0, -4, 6, o.col || "#f6efe0"); c.fillStyle = "#d63b2f"; c.beginPath(); c.arc(-1, -10, 3, 0, TAU); c.arc(3, -9, 2.5, 0, TAU); c.fill();
    c.fillStyle = "#f0a020"; c.beginPath(); c.moveTo(5, -5); c.lineTo(10, -3); c.lineTo(5, -1); c.fill(); disc(c, 2, -5, 1.2, "#1d1a16");
    c.restore();
    c.restore();
  }
  // The inspector: an owl of rank. Bicorne with cockade and plume, monocle on a chain, sash and medal, and a clipboard he writes on.
  // o.flap (a phase) spreads his wings in flight; o.clip (0 to 1) brings up the clipboard; o.write scribbles; o.look turns his eyes.
  function owl(c, now, x, y, o = {}) {
    c.save(); c.translate(x, y); c.scale(o.s ?? 1.5, o.s ?? 1.5);
    const blink = (now % 4) < .12, feather = "#8a6a45", dark = "#6e5234", flying = o.flap !== undefined;
    if (flying) for (const sd of [-1, 1]) { const a = Math.sin(o.flap) * .8; c.save(); c.translate(sd * 11, -28); c.rotate(sd * (a - .1)); ell(c, sd * 20, 0, 22, 8, dark); for (let k = 0; k < 4; k++) line(c, "#4d3a24", 1.3, [[sd * (10 + k * 8), 2], [sd * (14 + k * 8), 8]]); c.restore() }
    ell(c, 0, -22, 16, 21, feather); ell(c, 0, -16, 11, 14, "#d8c19a");
    for (let k = 0; k < 3; k++) for (const sd of [-1, 0, 1]) line(c, "#b89b6e", 1, [[sd * 5 - 2, -22 + k * 6], [sd * 5, -20 + k * 6], [sd * 5 + 2, -22 + k * 6]]);
    // sash and medal
    c.fillStyle = "#a8222e"; c.beginPath(); c.moveTo(-14, -32); c.lineTo(-8, -35); c.lineTo(14, -10); c.lineTo(9, -6); c.closePath(); c.fill();
    disc(c, 6, -14, 4.6, "#e8c44a"); disc(c, 6, -14, 2.6, "#c8962a");
    for (const sd of [-1, 1]) { disc(c, sd * 7, -36, 7.4, "#f3e6f3"); if (!blink) disc(c, sd * 7 + (o.look || 0), -36, 3.2, "#1d1a16"); else line(c, "#1d1a16", 1.4, [[sd * 7 - 4, -36], [sd * 7 + 4, -36]]); ring(c, sd * 7, -36, 8, "#c9b27b", 1.3) }
    ring(c, 7, -36, 9, "#e8c44a", 1.6); c.globalAlpha = .18; disc(c, 7, -36, 8.4, "#cfe8ff"); c.globalAlpha = 1; line(c, "#e8c44a", .7, [[15, -33], [18, -24], [14, -14]]);
    c.fillStyle = "#e8a23a"; c.beginPath(); c.moveTo(-2.4, -30); c.lineTo(2.4, -30); c.lineTo(0, -24); c.fill();
    // the bicorne, worn athwart
    const tip = o.tip || 0; c.save(); c.translate(0, -44); c.rotate(tip);
    c.fillStyle = "#1c1c26"; c.beginPath(); c.moveTo(-27, 3); c.quadraticCurveTo(-12, -6, -8, -17); c.quadraticCurveTo(0, -23, 8, -17); c.quadraticCurveTo(12, -6, 27, 3); c.quadraticCurveTo(0, -3, -27, 3); c.fill();
    c.strokeStyle = "#e8c44a"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-27, 3); c.quadraticCurveTo(0, -3, 27, 3); c.stroke();
    disc(c, 0, -7, 5, "#2a4f9a"); disc(c, 0, -7, 3.4, "#f3e6f3"); disc(c, 0, -7, 1.8, "#a8222e");
    const pl = Math.sin(now * 2.4) * .12; c.save(); c.translate(0, -12); c.rotate(pl); ell(c, 2, -10, 4.5, 11, "#f3e6f3", .25); line(c, "#cbb6d6", .8, [[0, 0], [4, -18]]); c.restore();
    c.restore();
    line(c, "#e8a23a", 2, [[-5, -2], [-5, 2]]); line(c, "#e8a23a", 2, [[5, -2], [5, 2]]);
    if (!flying) {
      const k = o.clip ?? 1, cy = -6 - 12 * k;
      ell(c, -15, -22, 5.5, 15, dark, .2);
      if (k > .02) {
        rr(c, 13, cy - 11, 19, 25, 2, "#7a4468"); rr(c, 15, cy - 8, 15, 20, 1, "#f3e6f3"); rr(c, 19, cy - 13, 7, 4, 1, C.steel);
        for (let i = 0; i < 4; i++) line(c, "#5a4a36", .8, [[17, cy - 4 + i * 4], [i === 3 ? 23 : 28, cy - 4 + i * 4]]);
        const w = o.write ? Math.sin(now * 16) * 3 : 0, qy = cy + 4 + (o.write ? Math.sin(now * 3) * 3 : 0);
        ell(c, 12, -22, 5, 12, dark, -.3);
        line(c, "#f3e6f3", 2.2, [[23 + w, qy], [34 + w, qy - 15]]); line(c, "#cbb6d6", .7, [[23 + w, qy], [31 + w, qy - 11]]);
      } else ell(c, 15, -22, 5.5, 15, dark, -.2);
    }
    c.restore();
  }
  // A swing ride, for the inside of the governor: hens in chairs fly out as it turns faster.
  return { C, AT, TAU, SERIF, clamp, rnd, rect, line, disc, ring, ell, text, rr, particles, clear, puff, dust, comic, stars, feathers, room, logRack, logBody, mouse, chick, boiler, pipe, valve, steamChest, cylinder, flywheel, belt, bench, saw, log, logHalf, oilPot, crane, governor, linkage, gauge, theta, sleeveY, pivotX, openLook, millwright, dog, cat, hen, owl };
})();

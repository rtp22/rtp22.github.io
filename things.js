// How each thing on the site looks as a piece: its picture, its title, its words and where it leads. Needs items.js, words.js, people.js, moves.js, play.js, paper-more.js and piece.js.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt() + ";"), WORKS = ITEMS.filter((i) => i.paper), YT = "https://www.youtube.com/watch?v=";
const Things = (() => {
  const C = WORLDS.map((W) => W.c), VID = { PjwHSDIGsdw: "sperner", WmfrK4l1TiI: "argument", rwOUuSKnm7g: "bode", "4Cv-Vry4AA0": "disease", j3NaOvqhqgw: "hunting", ha3xzxynFyw: "pythagoras", gxAaO2rsdIs: "trace", ciW8BSPOUwI: "parker" };
  const TALE = { "playing-pool-with-pi-and-mobius-transforms": "pool", "complexifying-the-story-with-log-123": "log", "an-alternative-look-at-peg-solitaire-part-i": "pegs", "sensitivity-function-trade-offs-in-networks": "local", "controlling-power-systems-with-renewables-a-modular-approach-part-i": "power", "controlling-power-systems-with-renewables-a-modular-approach-part-ii": "power-2", "controlling-power-systems-with-renewables-a-modular-approach-part-iii": "power-3", "controlling-power-systems-with-renewables-a-modular-approach-part-iv": "power-4", "scale-free-control-in-platoons": "platoons", "an-epic-introduction-to-proof-by-contraposition": "proof", "test-and-trace-the-need-for-speed": "trace", "penrose-solitaire-a-penrose-puzzle": "solitaire" }, PLAY = { "Penrose Solitaire": "p-solitaire", "Slice a cube, get a tiling": "p-slicer" };
  const photo = (src, alt = "") => { const f = () => { const e = new Image(); e.alt = alt; e.src = src; return e; }; return { art: f, small: f }; }, move = ([name, at = 6], c) => ({ art: (S, t) => Moves.make(name, S, c, { at: t ?? at }), small: (S) => Moves.make(name, S, c, { at, alive: false }) });
  // The picture of a video is a drawing under the name of the video, if there is one. STILL: its best second, when that is not the sixth.
  const STILL = { kXngQSvXCX0: 3, MJkSu2hYWoI: 8.2, WmfrK4l1TiI: 6, XRDqbEVO2w0: 7, sfoVORNWPLc: 4, "4TSZFisE_g0": 10, "6RpQ5-NhV4c": 8, AYjMJ_2kXw0: 15, XLppI_uCBIo: 7, "NuF26E-fwW0": 3.5, "4Cv-Vry4AA0": 4, rjqn8rX2XxA: 4, z2iQI9FbIV0: 5, IBLyIMn4g60: 8, "TznsJD-SNpQ": 9, f_QDBiNMFLE: 5, "cGOopAXs-vo": 8, anpmgx8Lm5Q: 4, uXAx_641FPM: 3, "td-d4Yi-81c": 5, WNc7jWAKFTg: 8, PjwHSDIGsdw: 7, FPPWH797nFk: 5, "60NWSyyxWn8": 15, KZr9wga7l2U: 22, sZHnwjCtV2E: 8, bSzdTWeYEBM: 3, RHm00y0A5Uc: 11, Fj4xO0K19fE: 3, Yhst4ryoqZY: 10, "gQwd-zwF2lw": 13, NewScf5pt18: 5 }, drawn = (it) => it.m || (it.v === "ciW8BSPOUwI" ? ["parker", 1] : it.v && Moves.has(it.v) ? [it.v, STILL[it.v] ?? 6] : null);
  for (const it of ITEMS) if (it.kind !== "Interactive lecture") it.m = drawn(it);
  const pic = (it, c) => (drawn(it) ? move(drawn(it), c) : photo(it.kind === "Interactive lecture" ? `pack/lec/${it.i}.jpg` : it.v ? `pack/vid/${it.v}.jpg` : `pack/pic/${it.i}.jpg`));
  const names = (l) => (l.length > 1 ? l.slice(0, -1).join(", ") + " and " + l.at(-1) : l.join("")), who = (it) => (it.people.length ? "With " + names(it.people.map((p) => `<a href="${addressOf(p)}">${esc(p)}</a>`)) : "");
  // A lecture on film: the drawing, and the lecturer at the board in the corner.
  const duo = (P, v) => { const f = (g) => (S, t) => { const e = document.createElement("span"), i = new Image(); e.className = "duo"; i.src = `pack/vid/${v}.jpg`; i.alt = ""; i.loading = "lazy"; e.append(g(S, t), i); return e; }; return { art: f(P.art), small: f(P.small) }; };
  // Every thing has the name and the address that items.js gives it.
  function of(it) { const c = C[it.w ?? 0], n = esc(it.name || typo(it.title)).replace(/H-infinity/g, `<span class="whole">H-infinity</span>`), s = it.story && STORIES.find((q) => q.slug === it.story), base = { c, ...(it.v && it.w === 5 && drawn(it) ? duo(pic(it, c), it.v) : pic(it, c)), title: n, href: it.at, item: it };
    if (it.paper) return { ...base, at: `${it.kind}, ${it.year}`, by: who(it), where: esc(it.where), ...WORDS[it.slug], go: it.link ? ["Read", it.link] : ["No copy online", ""], full: () => full(it) };
    if (it.kind === "Interactive lecture") return { ...base, at: it.kind, ...(it.o ? {} : { say: "In this interactive lecture you will learn:" }), ...WORDS["l-" + it.i], go: ["Start", it.o ? `lesson.html#${it.i}` : "lecture.html"], full: () => side(it) };
    if (s) return { ...base, at: `${it.kind}, ${s.year}`, ...(WORDS["s-" + TALE[it.story]] || WORDS["v-" + TALE[it.story]] || WORDS["p-" + TALE[it.story]]), go: s.play || ["Read", it.at], also: s.play ? ["Read", it.at] : s.watch ? ["Watch", YT + s.watch] : null };
    const e = { ...base, at: esc(it.kind || ""), say: it.say && esc(it.say), full: () => side(it) };
    if (it.v) return { ...e, wide: drawn(it) ? 0 : 1, ...WORDS["v-" + (VID[it.v] || it.v)], go: ["Watch", YT + it.v] };
    return { ...e, ...WORDS[PLAY[it.title] || "p-" + it.slug], go: it.o ? [it.open || "Open", it.o] : null }; }
  const links = (l) => ["Links", `<p class="links">${l.map(([n, h]) => `<a href="${h}"${Piece.out(h)}>${n}</a>`).join("")}</p>`];
  // What lies beside a lecture, a video or a puzzle: the rest of its topic.
  function side(it) { const T = it.topic, L = WORDS["l-" + it.i]?.links, l = ITEMS.filter((i) => i !== it && i.branch === it.branch && i.topic === T); return { at: it.w === 5 ? `${it.kind}. <a href="${it.branch.href}">${esc(typo(T))}</a>` : esc(it.kind), more: [...(L ? [links(L)] : []), ...(l.length ? [[it.w === 5 ? "In the same topic" : esc(it.branch.name), Piece.tiles(l.map(of))]] : [])] }; }
  // All that belongs to a paper: where it lies, other copies, what to watch, the people, and its nearest relatives.
  function full(it) { const { el, tiles } = Piece, slugs = new Map(ITEMS.map((i) => [i.slug, i])), M = MORE[it.slug] || {}, ways = up(it), more = [], kin = [...new Set([...(M.kin || []).map((s) => slugs.get(s)), ...WORKS.filter((i) => i !== it && it.branch && i.branch === it.branch), ...WORKS.filter((i) => i !== it && i.w === it.w)])].slice(0, 5), show = (M.show || []).map((s) => slugs.get(s)), l = it.people.map((n) => PEOPLE.find((p) => p.name === n));
    const F = MOTIFS.filter((q) => q.paperOf === it.slug); if (F.length) { const e = el("div", F.length === 4 ? "figures four" : "figures"); for (const q of F) { const f = el("figure", "", `<figcaption>${q.say}</figcaption>`); f.prepend(move(q.m, coat(q)).art(720)); e.append(f); } more.push(["From the paper", e]); }
    if (M.links) more.push(links(M.links));
    if (show.length) more.push(["Watch and read", tiles(show.map(of), show.every((i) => i.v) ? "films" : "")]);
    if (l.length) more.push([l.length > 1 ? "Co-authors" : "Co-author", tiles(l.map((p) => person(p, "")), "faces")]);
    if (kin.length) more.push(["Related papers", tiles(kin.map(of))]);
    return { at: `${it.kind}, ${it.year}${ways.length ? `. ${ways.map(([h, n]) => `<a href="${h}">${n}</a>`).join(", ")}` : ""}`, more }; }
  // A story by the start of its title, and a video in the same way.
  const story = (t) => of(ITEMS.find((i) => i.story && i.title.startsWith(t))), video = (t) => of(ITEMS.find((i) => i.v && i.title.startsWith(t)));
  function person(p, meta) { const n = p.works.length, art = (S) => Play.turning(p, S); return { c: C[p.w ?? 0], art, small: art, title: esc(p.name), name: esc(p.name), href: p.at, meta: meta ?? (n ? `${n} ${n > 1 ? "papers" : "paper"}` : "") }; }
  // A page of the tree: an area, a course, or a page of the menu.
  const node = (n) => ({ c: n.c, ...(n.i ? photo(`pack/pic/${n.i}.jpg`) : move(n.m, n.c)), title: n.name, say: n.say, href: n.href, id: n.id });
  // The way up from a thing.
  const up = (it) => (it.w < 5 ? [[WORLDS[it.w].href, WORLDS[it.w].name]] : []);
  // The motifs: figures from the papers, drawn again. coat: the colours of the area that a motif belongs to.
  const coat = (q) => C[(q.paperOf ? WORKS.find((i) => i.slug === q.paperOf) : STORIES.find((s) => s.slug === q.storyOf)).w];
  // from: the paper or the story that a motif belongs to. Its name and address are those of the motif too.
  // A row of pictures to pull sideways: the motifs, or himself at the board. l: [address, picture, name], where the picture is a photograph in pack or a function that makes a drawing.
  const strip = (l) => { const e = Piece.el("nav", "strip"); for (const [h, src, n] of l) { const a = Piece.el("a"); a.href = h; a.title = n; if (typeof src === "string") a.innerHTML = `<img src="pack/${src}.jpg" alt="${esc(n)}" loading="lazy">`; else { a.setAttribute("aria-label", n); a.append(src()); } e.append(a); } e.setAttribute("aria-label", "Pictures"); return e; };
  const mixed = (l) => { const by = C.map((c) => l.filter((q) => coat(q) === c)), out = []; while (out.length < l.length) { let b = null, e = -1; for (const g of by) if (g.length && g.was !== out.length - 1) { const v = g.length / (g.all ||= g.length); if (v > e) { e = v; b = g; } } b ||= by.find((g) => g.length); out.push(b.shift()); b.was = out.length - 1; } return out; }; // the areas take turns
  const from_ = (q) => ITEMS.find((i) => (q.paperOf ? i.paper && i.slug === q.paperOf : i.story === q.storyOf)), figures = (w) => (w == null ? mixed(MOTIFS.filter((q) => q.paperOf)) : MOTIFS.filter((q) => coat(q) === C[w])).map((q) => [from_(q).at, () => move(q.m, coat(q)).small(480), from_(q).name]);
  // A page begins with the picture that one touched on the way to it (turn.js).
  const carried = (t) => { const a = Turn.as; return a?.src ? { ...t, ...photo(a.src), wide: /\/vid\//.test(a.src) ? 1 : 0 } : a?.m && Moves.has(a.m[0]) ? { ...t, ...move(a.m, a.c) } : t; };
  return { carried, strip, figures, from: from_, mixed, coat, of, full, story, video, person, node, up, names, photo, move, C };
})();

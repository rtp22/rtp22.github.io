// The head and the foot of a story in the page m. Its text is in a file of its own, and ready() is called when it has been put in the page. Needs stories.js, things.js, piece.js.
function Tale(m, s) {
  const { el, tiles } = Piece, it = ITEMS.find((i) => i.story === s.slug), me = Things.of(it), c = WORLDS[s.w].c, RN = ["", "I", "II", "III", "IV"], v = el("div", "view"), p = Piece.page({ c, ...Things.carried(Things.move(it.m, c)), title: esc(it.name), at: `Story, ${s.year}`, say: me.say || "", go: s.play || (s.watch ? ["Watch", YT + s.watch] : null) });
  if (s.part) p.querySelector(".txt").append(el("nav", "parts", STORIES.filter((q) => q.title === s.title).map((q) => `<a href="${q.slug}.html"${q === s ? ' aria-current="page"' : ""}>Part ${RN[q.part]}</a>`).join("")));
  v.append(p); m.append(v);
  function ready() {
  // A moving picture in the text. One at the top of the story is wide.
  for (const e of m.querySelectorAll(".move")) e.append(Moves.make(e.dataset.move, e.closest(".lead") ? 1200 : 900, c, { at: +e.dataset.at || 6 }));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) for (const e of m.querySelectorAll("video")) { e.autoplay = false; e.pause(); }
  const paper = s.also && WORKS.find((i) => i.title.startsWith(s.also)), next = STORIES.filter((q) => q !== s && q.title !== s.title && (q.part || 1) === 1), at = STORIES.indexOf(s), more = next.map((_, i) => next[(at + i) % next.length]).sort((a, b) => (!!b.also === !!s.also) - (!!a.also === !!s.also)).slice(0, 3);
  if (s.part && s.part < 4) { const n = STORIES.find((q) => q.title === s.title && q.part === s.part + 1); m.querySelector(".story").append(el("p", "", `<a class="solid" href="${n.slug}.html">Part ${RN[n.part]}</a>`)); }
  if (paper) { const b = el("section", "band", "<h2>The paper</h2>"), w = Piece.rows([{ list: [Things.of(paper)] }]); b.append(w); m.append(b); }
  // A formula keeps the full stop that follows it, and a wide one is set smaller until it fits.
  for (const e of m.querySelectorAll(".story .katex")) { const n = e.nextSibling, q = !e.closest(".katex-display") && n?.nodeType === 3 && n.data.match(/^\s*([.,;:!?)’”]+)/); if (!q) continue; const w = el("span"); w.style.whiteSpace = "nowrap"; e.before(w); w.append(e, q[1]); n.data = n.data.slice(q[0].length); }
  const wide = [...m.querySelectorAll(".story .katex-display")], fit = () => { for (const e of wide) e.style.fontSize = ""; const k = wide.map((e) => e.clientWidth / e.scrollWidth); wide.forEach((e, i) => { if (k[i] < 0.995) e.style.fontSize = Math.max(0.5, k[i] * 0.985) + "em"; }); };
  fit(); document.fonts?.ready.then(fit); let was = innerWidth; new ResizeObserver(() => { if (innerWidth !== was) { was = innerWidth; fit(); } }).observe(m);
  const b = el("section", "band", "<h2>More stories</h2>"); b.append(tiles(more.map((q) => ({ ...Things.story(q.title), href: q.slug + ".html" })))); b.querySelector(".tiles").style.marginTop = "24px"; m.append(b); Foot(m, [WORLDS[s.w]]);
  }
  return { ready, title: it.name };
}

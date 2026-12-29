// The publications, sorted one way or another. Needs items.js, things.js and piece.js.
const Lists = (() => {
  const KIND = ["Journal paper", "Conference paper", "Conference abstract", "Preprint", "PhD thesis"], { el } = Piece;
  function row(i) { const t = Things.of(i), li = el("li"), who = i.paper.a.map((p) => (p === "Richard Pates" ? p : `<a href="${addressOf(p)}">${esc(p)}</a>`)).join(", "); li.append(t.small(160), el("div", "", `<b><a href="${t.href}">${t.title}</a></b><small>${who}</small><small>${t.where}, ${i.year}</small>`)); li.insertAdjacentHTML("beforeend", i.link ? `<a href="${esc(i.link)}" target="_blank" rel="noopener" aria-label="Read ${esc(i.name)}">Read</a>` : "<i></i>"); return li; }
  function groups(list, how) { const g = [];
    if (how === "area") { AREAS.forEach((W) => { const w = WORLDS.indexOf(W); g.push([`<a href="${W.href}">${W.name}</a>`, list.filter((i) => i.w === w), W.c[1]]); }); }
    if (how === "application") { APPS.forEach((a) => g.push([a.name, list.filter((i) => i.apps.includes(a.app)), WORLDS[a.hue].c[1]])); g.push(["Theory", list.filter((i) => !i.apps.length)]); }
    if (how === "year") [...new Set(list.map((i) => i.year))].sort((a, b) => b - a).forEach((y) => g.push([y, list.filter((i) => i.year === y)]));
    if (how === "kind") KIND.forEach((k) => g.push([k === "PhD thesis" ? k : k + "s", list.filter((i) => i.kind === k)]));
    return g.filter((q) => q[1].length).map(([h, l, c]) => { const s = el("section", "group", `<h2>${h}</h2>`), u = el("ul"); if (c) s.style.setProperty("--l", c); u.append(...l.slice().sort((a, b) => b.year - a.year).map(row)); s.append(u); return s; }); }
  return { groups };
})();

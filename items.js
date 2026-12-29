// Everything on the site as one list, made from topics.js, worlds-data.js and papers.js. A thing has one topic, which is its place on the map.
// Where it is used, its kind, its year and its people are the other ways to find it. All pages use this list.
// A paper is always shown under its full title, with a line that says what kind of paper it is, where it appeared and when. Only things that are not papers may have a short name.
const VENUE = { "IEEE CSM": "IEEE Control Systems Magazine", "IEEE L-CSS": "IEEE Control Systems Letters", "IEEE TAC": "IEEE Transactions on Automatic Control", "IEEE TCNS": "IEEE Transactions on Control of Network Systems", "IEEE TPS": "IEEE Transactions on Power Systems", CDC: "IEEE Conference on Decision and Control", ACC: "American Control Conference", ECC: "European Control Conference", MTNS: "Mathematical Theory of Networks and Systems", IFAC: "IFAC World Congress", "SIAM JCO": "SIAM Journal on Control and Optimization", RTAS: "IEEE Real-Time and Embedded Technology and Applications Symposium", LITES: "Leibniz Transactions on Embedded Systems", IJC: "International Journal of Control", VINCI: "Visual Information Communication and Interaction", "PhD thesis, Cambridge": "University of Cambridge" };
const ITEMS = (() => {
  const JOURNAL = /Automatica|TAC|TCNS|TPS|L-CSS|CSM|European Journal|SIAM|IJC|LITES|Smart Energy/, ME = "Richard Pates", out = [];
  const add = (it, w) => { const P = (it.paper = it.paper || (it.p && PAPERS.find((p) => p.t.startsWith(it.p)))); it.w = w; it.title = P ? P.t : it.t; it.short = P ? P.t : it.s || it.title; it.year = P ? P.y : it.y; it.people = P ? P.a.filter((a) => a !== ME) : [];
    it.kind = P ? (P.v === "arXiv" ? "Preprint" : /thesis/.test(P.v) ? "PhD thesis" : JOURNAL.test(P.v) ? "Journal paper" : "Conference paper") : it.k; it.link = P ? P.u : it.l || (it.v && "https://www.youtube.com/watch?v=" + it.v); it.where = P ? VENUE[P.v] || P.v : ""; out.push(it); };
  WORLDS.forEach((W, w) => W.branches.forEach((b) => b.list.forEach((it) => { add(it, w); it.branch = b; })));
  const on = new Set(out.map((i) => i.paper)), off = PAPERS.filter((p) => !on.has(p)); if (off.length) console.error("No place in worlds-data.js for", off.map((p) => p.t));
  for (const it of out) { it.slug = slugOf(it.title); it.apps = APPS.filter((a) => it.branch.app === a.app || a.also.some((s) => it.title.startsWith(s))).map((a) => a.app); }
  return out;
})();
// Every thing on the site has one name and one address, and these two rules are the only place that decides them. The ball, the tiles, the links and the pages all ask here. make/check.cjs goes through everything and says what is missing.
const typo = (s) => String(s).replace(/(\w)'/g, "$1’").replace(/'(\w)/g, "‘$1");
for (const it of ITEMS) { it.name = typo(it.title); it.at = it.story ? it.story + ".html" : addressOf(it.title); }
// Each person I have written with: their papers, and the topic where most of them lie.
const PEOPLE = (() => { const m = new Map(); for (const it of ITEMS) for (const n of it.people) { if (!m.has(n)) m.set(n, []); m.get(n).push(it); }
  return [...m].map(([name, works]) => { const c = [0, 0, 0, 0, 0]; for (const i of works) if (i.w < 5) c[i.w] += 1; return { person: 1, name, slug: slugOf(name), at: addressOf(name), works, w: Math.max(...c) ? c.indexOf(Math.max(...c)) : null }; }).sort((a, b) => b.works.length - a.works.length || a.name.localeCompare(b.name)); })();
if (typeof module !== "undefined") module.exports = { ITEMS, PEOPLE };

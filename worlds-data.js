// The tree of the site. The menu, the map, the pages and the pictures all follow it.
// SITE: the six pages of the menu, in the order of the menu. On the ball, CV is the middle tile, and the other five are the regions round it (index.html).
// WORLDS: the five areas of research, then teaching and puzzles. Each has its colours c and its branches, and each branch has its list of works.
//   Areas are told apart by the question a paper answers. That question is the "say". A page shows the branches of an area under their own names only when "split" is set.
//   The branches also group the people. A branch with an app is one of the applications in APPS, and publications.html can sort by these.
// p: a paper, found in papers.js by the start of its title. t: the title of anything else, k its kind. v: a video. o: a page to open here. story: the page of a story.
// m: [moving picture, its time when still], from the moves files, or i: a picture in pack/pic, or f: a film loop. s: a short name, never for a paper.
// Needs topics.js.
const NEUTRAL = ["#f6ecd9", "#8d7a62", "#241c16", "#ffd05c"], APPS = [ // Where the work is used. also: works from other branches that belong here too.
  { app: "power-grids", name: "Power grids", hue: 1, also: ["A Damping Ratio", "Fundamental Limitations on"] },
  { app: "water-heat-transport", name: "Water, heat and transport", hue: 2, also: ["Cholesky"] },
  { app: "vehicle-platoons", name: "Vehicle platoons", hue: 3, also: [] },
  { app: "epidemics", name: "Epidemics", hue: 3, also: ["Delays and disease spread"] },
  { app: "real-time-systems", name: "Real-time systems", hue: 4, also: [] },
], WORLDS = [
  { id: "stability", name: "Stability theory", say: "When is a feedback loop stable?", c: ["#dcebf2", "#5d9ab8", "#143246", "#ff9a5c"], m: ["wells", 5], branches: [
    { name: "Lyapunov methods", list: [{ p: "Lyapunov equations", m: ["spiral", 6] }, { p: "Performance analysis for cone", m: ["cone", 3] }] },
    { name: "Scaled relative graphs", list: [{ p: "The scaled relative graph", m: ["bubble", 13] }, { p: "Computable char", m: ["carve", 1] }, { p: "Computing Scaled", m: ["measure", 7] }] },
    { name: "Input-output methods", list: [{ p: "A Generalisation of the Secant", m: ["wind", 7] }, { p: "MIMO Nyquist", m: ["round", 10] }, { p: "Characterising stab", m: ["loops", 10] }, { p: "Circuit analysis", m: ["settle", 4] }, { t: "Complexifying the story with log(1+2+3)", k: "Story", story: "complexifying-the-story-with-log-123", m: ["log", 1] }] }] },
  { id: "modular", name: "Modular design", say: "How can a power grid, or any large network, be designed one piece at a time?", c: ["#fdeec4", "#d59a2a", "#3b2708", "#e8543a"], m: ["jigsaw", 5], split: 1, branches: [
    { name: "Any network", id: "any-network", list: [{ p: "Scalable Design of Het", m: ["grow", 15] }, { p: "Scalable design rules", m: ["quilt", 6] }, { p: "A loopshaping", m: ["shape", 9] }, { p: "Stability certificates for net", m: ["hull", 6] }, { p: "A Damping Ratio", m: ["masses", 1] }] },
    { name: "Power grids", app: "power-grids", list: [{ p: "Decentralized Stability", m: ["dials", 12.5] }, { p: "Robust Scale-Free", m: ["braid", 8.4] }, { p: "Dynamic Droop", m: ["nadir", 8.6] }, { p: "Decentralised Robust", m: ["pulses", 9.4] }, { p: "Performance tradeoffs", m: ["noise", 9] }, { p: "Damping, Inertia", m: ["echo", 8.3] }, { p: "Impedance Matching", m: ["match", 13] }, { p: "EuroEnergyVis", m: ["plants", 6] }, { t: "Controlling power systems with renewables, part I", k: "Story", story: "controlling-power-systems-with-renewables-a-modular-approach-part-i", m: ["mTurbines", 5] }, { t: "Controlling power systems with renewables, part II", k: "Story", story: "controlling-power-systems-with-renewables-a-modular-approach-part-ii", m: ["mPylons", 5] }, { t: "Controlling power systems with renewables, part III", k: "Story", story: "controlling-power-systems-with-renewables-a-modular-approach-part-iii", m: ["mPetals", 5] }, { t: "Controlling power systems with renewables, part IV", k: "Story", story: "controlling-power-systems-with-renewables-a-modular-approach-part-iv", m: ["domain", 17] }] }] },
  { id: "optimal", name: "Structured optimal control", say: "When does the best controller share the structure of the system it controls?", c: ["#dff0dc", "#5fa277", "#15301f", "#ffc34d"], m: ["ways", 3], split: 1, branches: [
    { name: "Exact solutions", id: "exact-solutions", list: [{ p: "Cholesky", m: ["sweep", 6] }, { p: "Optimal Control on Pos", m: ["corner", 3.3] }, { p: "On Closed-form", m: ["rooms", 4.4] }, { p: "On Exact Sol", m: ["maze", 6] }, { p: "H-infinity Optimal Control for Sys", m: ["neck", 6.1] }, { p: "H-infinity optimal dist", m: ["ticks", 6.6] }, { p: "Structure Preserving", m: ["mirror", 4] }, { p: "Anti-windup", m: ["windup", 8.5] }, { p: "Passive and Rec", m: ["twoways", 4] }, { p: "On the Optimal Control of Relax", m: ["heat", 14.2] }, { p: "On the H2 optimal", m: ["plate", 4.6] }] },
    { name: "Water, heat and transport", app: "water-heat-transport", list: [{ p: "A Structured Optimal Controller for Irr", m: ["canal", 8] }, { p: "A Structured Optimal Controller With", m: ["ahead", 4] }, { p: "Price Based", m: ["prices", 3] }, { p: "A Structured Linear", m: ["brigade", 9] }, { p: "Combating", m: ["pipes", 2] }, { p: "On properties of hyd", m: ["vessels", 7] }, { p: "Hydraulic Par", m: ["learn", 4] }] }] },
  { id: "limitations", name: "Fundamental limitations", say: "How well can any controller do?", c: ["#fde3d2", "#d9583b", "#420f0b", "#ffd05c"], m: ["barrier", 5], branches: [
    { name: "Large networks", list: [{ p: "A Frequency Dom", m: ["merge", 6] }, { p: "Coherence and", m: ["gather", 6] }, { p: "Fundamental Limitations on", m: ["pinned", 8] }] },
    { name: "Vehicle platoons", app: "vehicle-platoons", list: [{ p: "Scale Free Bounds", m: ["along", 4] }, { p: "Sensitivity Function", m: ["waterbed", 11.5] }, { p: "Control using local", m: ["accordion", 6] }, { p: "Exploiting Het", m: ["mixed", 4] }, { t: "Scale-free control in platoons", k: "Story", story: "scale-free-control-in-platoons", m: ["field", 11] }, { t: "Can global behaviours be controlled locally?", k: "Story", story: "sensitivity-function-trade-offs-in-networks", m: ["cars", 6] }] },
    { name: "Epidemics", app: "epidemics", list: [{ p: "Respect the Unst", m: ["trace", 5.2] }, { p: "Limitations of time", m: ["outbreak", 6] }, { t: "Test-and-trace: the need for speed", k: "Story and video", story: "test-and-trace-the-need-for-speed", m: ["chase", 7.5] }] }] },
  { id: "real-time", name: "Real-time systems", say: "What happens when a computer that controls a machine misses its deadlines, or gives its timetable away?", c: ["#eceadf", "#8f8d7e", "#2a2a26", "#d3e04a"], m: ["jobs", 7.2], branches: [
    { name: "Real-time systems", app: "real-time-systems", list: [{ p: "WeaklyHard", m: ["misses", 6] }, { p: "Randomization as", m: ["shuffle", 4] }, { p: "Minimizing Side", m: ["stripes", 7.5] }] }] },
  { id: "teaching", name: "Teaching", say: "Interactive lectures and video lectures in control.", c: ["#f3e6f3", "#8a5b9c", "#2c1838", "#ffb84d"], m: ["arrows", 9],
    branches: TOPICS.map((G, i) => ({ name: G.name, id: slugOf(G.name), say: G.say, m: G.m, list: TAUGHT[i] })) },
  { id: "puzzles", name: "Puzzles", say: "Penrose tilings, games, and pi.", c: ["#ffe3a0", "#22a598", "#0b3431", "#ffc857"], m: ["sky", 0], branches: [
    { name: "Play", list: [{ t: "Penrose Solitaire", k: "Puzzle", story: "penrose-solitaire-a-penrose-puzzle", m: ["pegs", 9] }, { t: "Slice a cube, get a tiling", k: "Explorer", say: "Turn a plane through a lattice of cubes.", o: "pack/slicer/app/index.html", m: ["cubes", 6] }] },
    { name: "Stories", list: [{ t: "Playing pool with pi, and Möbius transforms", k: "Story", story: "playing-pool-with-pi-and-mobius-transforms", m: ["pool", 7] }, { t: "An alternative look at peg solitaire", k: "Story and video", story: "an-alternative-look-at-peg-solitaire-part-i", m: ["french", 5] }, { t: "An (epic) introduction to proof by contraposition", k: "Story", story: "an-epic-introduction-to-proof-by-contraposition", m: ["pythagoras", 12] }] },
    { name: "Videos", list: [{ t: "Cascading circles of pi", k: "Video", v: "3ZVisZKS2dk" }, { t: "A Parker puzzle", k: "Video", v: "ciW8BSPOUwI", m: ["parker", 1] }] },
    { name: "Penrose, the film", list: [{ t: "Penrose, the film", k: "In the making", say: "A few seconds from a film that is not finished yet.", f: "film-385", i: "t-six" }, { t: "Suns", k: "From the film", f: "film-20", i: "t-suns" }, { t: "A path through rhombs", k: "From the film", i: "t-dodeca" }, { t: "Into three dimensions", k: "Tiling", i: "t-ico" }] }] },
], AREAS = [3, 1, 0, 4, 2].map((i) => WORLDS[i]), SITE = [ // AREAS: the order of the areas on the site, and clockwise round Research on the ball. Neighbours have most in common.
  { id: "research", name: "Research", say: "I work on the theory of feedback control, particularly for large networks such as power grids and vehicle platoons.", c: NEUTRAL, m: ["rLand", 18.4] },
  { id: "publications", name: "Publications", c: NEUTRAL, m: ["sheet"] },
  WORLDS[5],
  { id: "people", name: "People", c: NEUTRAL, m: ["road"] },
  WORLDS[6],
  { id: "cv", name: "CV", c: NEUTRAL, i: "me" },
];
// The ground that belongs to a page, by its id. See grounds.js. It fills the ball round the page, and the foot of the page.
const LAND = { modular: "jigsaw", stability: "contours", limitations: "strata", "real-time": "timetable", optimal: "rivers", "basic-control": "waves", "state-space-and-optimal-control": "cubes", "nonlinear-control": "whirls", people: "crowd", puzzles: "stars" };
function slugOf(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 64).replace(/^-|-$/g, ""); }
// The address of a thing: its whole name, without apostrophes. An address is for ever. make/build.cjs keeps the list of all that were given out (make/addresses.txt).
function addressOf(s) { let q = s.replace(/['’]/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); return q + ".html"; }
SITE.forEach((S) => (S.href = S.id + ".html")); AREAS.forEach((W) => (W.href = addressOf(W.name))); WORLDS[5].branches.forEach((b) => { b.href = addressOf(b.name); b.c = WORLDS[5].c; });
WORLDS.forEach((W) => W.branches.forEach((b) => { b.id = b.id || b.app || slugOf(b.name); }));
if (typeof module !== "undefined") module.exports = WORLDS;

// The foot of a page: a strip of the tiling that moves, from tiling.js.
// Foot(main, [page, …]) puts it after everything else in main. With several pages, each has its part of the strip, from left to right.
const Foot = (main, own) => { main.querySelector(".foot-land")?.remove(); const e = document.createElement("canvas"); e.className = "foot-land"; e.setAttribute("aria-hidden", "true"); main.append(e); Tiling.run(e, own); };

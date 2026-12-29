// The site: which page is open, and the way from one page to the next. It comes last, and needs everything else.
// The whole site is one document. The ball lies behind, and a page is a tile of it that has grown until it fills the screen. When one goes on, the next page is built first (views.js), and it lies in its tile while the ball rolls and zooms.
// The picture covers the tile at first. As the tile grows, the picture moves to its place on the page and uncovers the rest, which is the real page all the time. So nothing is put in its place at the end.
// Every page also has a file of its own, so its address can be opened, reloaded and sent. In that case it opens at once. The state of each visit: { as: the picture that came along, tile: the tile one came through, y: how far one had read, zoom, how }.
const Site = (() => {
  const { el } = Piece, root = document.documentElement, body = document.body, map = document.getElementById("map") || body.insertAdjacentElement("afterbegin", Object.assign(el("canvas"), { id: "map" })), calm = Turn.calm;
  const START = [location.pathname, body.dataset.file || "index.html"], now = () => { if (location.pathname === START[0] && !/\.html$/.test(START[0])) return START[1]; const f = location.pathname.split("/").pop() || "index.html"; return clean((/\.html$/.test(f) ? f : f + ".html") + location.hash); };
  // A story has places in its text, and they are no pages of their own.
  const clean = (q) => { const h = Views.now(q); return h === "index.html" || /^index\.html#/.test(h) ? "index.html" : STORIES.some((s) => h.startsWith(s.slug + ".html")) ? h.split("#")[0] : h.replace(/#$/, ""); }, shown = (h) => ("live" in body.dataset ? (h === "index.html" ? "./" : h.replace(/\.html(?=#|$)/, "")) : Views.file(h)); // The live site has a file for each address, and shows it without .html. Here, where only the main pages have files, the address bar names the file.
  const keep = (o) => { try { history.replaceState({ ...history.state, ...o }, ""); } catch {} if (cur) cur.state = history.state || cur.state; };

  // The text of the stories and of the CV lies in their files.
  const texts = new Map(), text = (f) => { if (!texts.has(f)) texts.set(f, fetch(f).then((r) => (r.ok ? r.text() : Promise.reject())).then((t) => [...new DOMParser().parseFromString(t, "text/html").getElementById("main").childNodes]).then((l) => { texts.get(f).now = l; return l; })); return texts.get(f); }, near = (h) => { const f = h.split("#")[0]; if (f === "cv.html" || STORIES.some((s) => s.slug + ".html" === f)) text(f).catch(() => texts.delete(f)); };
  function build(h, state) { Turn.as = state?.as || null; const v = Views.make(h), sheet = el("div", "sheet"); Turn.as = null; sheet.append(v.node); const fill = (l) => { const head = v.node.querySelector(":scope>.two"); v.node.append(...l.map((n) => n.cloneNode(true))); if (head) { const p = v.node.querySelector(":scope>.two~.two>img"); if (p) p.style.visibility = head.firstChild.style.visibility; head.remove(); } v.ready?.(); v.full = true; };
    if (v.text) { const t = texts.get(v.text); if (Array.isArray(t?.now)) fill(t.now); else v.wait = text(v.text).then((l) => { fill(l); if (v === cur && scrollY < 5) scrollTo({ top: v.y || place(v), behavior: "instant" }); }, () => { texts.delete(v.text); v.node.append(el("section", "band", `<p class="lead">The text did not arrive. <a href="${h}" target="_self">Try again</a></p>`)); }); } return Object.assign(v, { sheet, state }); }

  // Where the picture of a page lies, and a copy of it.
  const picOf = (e) => e.querySelector(".top .pic,.view>.piece>.pic,.two>img"), rect = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }, seen = ([x, y, w, h]) => (Math.max(0, Math.min(innerWidth, x + w) - Math.max(0, x)) * Math.max(0, Math.min(innerHeight, y + h) - Math.max(0, y))) / (w * h || 1);
  const twin = (e) => { const from = e.matches("canvas,img") ? e : e.firstElementChild; if (!from) return null; const q = from.cloneNode(true), a = from.matches("canvas") ? [from] : [...from.querySelectorAll("canvas")], b = q.matches("canvas") ? [q] : [...q.querySelectorAll("canvas")]; a.forEach((c, i) => { b[i].width = c.width; b[i].height = c.height; if (c.width) b[i].getContext("2d").drawImage(c, 0, 0); }); q.removeAttribute("class"); if (from.matches(".duo")) q.className = "duo"; q.removeAttribute("style"); return q; }, flat = (e) => (e?.matches("canvas,img") ? e : e?.querySelector("canvas,img"));
  // The picture that was touched, as the next page needs it.
  const same = (e) => (e?.art ? { m: [e.art[0], e.now()], c: e.art[1] } : e?.matches?.("img") && e.closest(".strip,.beside,.cards") ? { src: e.getAttribute("src") } : null);

  let cur = null, way = null, ball = null; const get = () => (ball ||= Ball(map, { open: (h, tile) => go(h, { tile }), near, page: (it) => (body.style.background = it.home ? "" : it.c[2]) }));
  // The page is now the one that is open.
  function name(v) { document.title = v.title; body.dataset.page = v.page; root.classList.remove("held"); Shell.at(v.page); }
  function land(v, old, lids) { lids.forEach((l) => l.remove()); old?.remove(); Piece.reset(); way = null; cur = v; root.classList.remove("aloft"); Moves.held = false; if (v.home) { body.style.background = ""; get().home(true); map.focus({ preventScroll: true, focusVisible: false }); near("cv.html"); return; }
    v.sheet.removeAttribute("style"); v.sheet.classList.remove("fly"); v.node.style.top = ""; const p = picOf(v.sheet); if (p) p.style.visibility = ""; body.style.background = v.c[2]; scrollTo({ top: v.y || 0, behavior: "instant" }); v.node.focus({ preventScroll: true, focusVisible: false }); if (v.state?.zoom != null) Piece.resume(); later(); }
  // The ball gets ready while the page rests.
  let soon = 0; const later = () => { clearTimeout(soon); soon = setTimeout(() => { if (way || cur.home) return; const b = get(); b.put(tileOf(cur)); b.ready(); }, 500); }, tileOf = (v) => get().spot(v.state?.tile) || get().find(v.h, v.state?.as?.m?.[0]);

  // To the page at h. e: the picture that was touched, or { at, pic }: the point that was touched and the picture to make of it. tile: the tile of the ball that was touched. back: the browser has already gone there.
  function go(h, { e, at, pic, tile, back } = {}) { h = clean(h); way?.(); if (h === cur.h) return void (cur.home ? get().travel() : scrollTo({ top: 0, behavior: calm ? "instant" : "smooth" })); if (!Views.has(h)) return void (location.href = h);
    const from = cur, home = h === "index.html", b = calm ? null : get(), t0 = tile && (tile.it || null), open = Piece.shown, box = open && Piece.box, as = back ? history.state?.as : tile ? b?.carries(tile) : same(e), y = scrollY;
    if (!back) { keep({ y }); const state = { as: as || undefined, tile: tile ? tile.c : undefined }; try { history.pushState(state, "", shown(h)); } catch { return void (location.href = h); } } const state = history.state || {}, next = home ? { h, home: 1, page: "home", title: "Richard Pates", state, c: SITE[5].c } : build(h, state); next.h = h;
    if (back && from.home !== 1) from.state = { ...from.state }; clearTimeout(soon);
    if (calm) { if (!home) { body.append(next.sheet); next.y = state.y ?? place(next); } name(next); return land(next, from.sheet, []); }
    root.classList.add("aloft"); Moves.held = true; name(next);
    // The page that one leaves stays where it is on the screen.
    const width = innerWidth - bar(), old = box || from.sheet, was = old && picOf(old), wasAt = was && rect(was), gone = was && seen(wasAt) > 0.25; if (from.sheet) { from.sheet.classList.add("fly"); from.sheet.style.width = root.clientWidth + "px"; from.node.style.top = -y + "px"; if (box) from.sheet.style.visibility = "hidden"; }
    if (!home) { const s = next.sheet; s.classList.add("fly"); s.style.width = width + "px"; body.append(s); next.y = state.y ?? place(next); next.node.style.top = -next.y + "px"; }
    const p = !home && picOf(next.sheet), end = p && seen(rect(p)) > 0.25 ? rect(p) : null, r = at ? [at[0] - 90, at[1] - 90, 180, 180] : e && seen(rect(e)) > 0.2 ? rect(e) : null, start = from.home ? null : open ? b.find(open.item?.at || from.h) : tileOf(from), to = home ? (back && start) || b.find("index.html") : (tile || tileOf(next)), lids = [];
    const lid = (q) => { const l = el("div", "lid"); if (q) l.append(q); body.append(l); lids.push(l); return l; }, done = () => land(next, from.sheet, lids);
    // The next page lies on the same tile, or the picture is already as large as it will be: there is nothing to roll.
    if (!home && !from.home && (to === start || (r && end && Math.max(r[2], r[3]) > 0.62 * end[2] && innerWidth > 760))) { const s = next.sheet; if (!r || !end) { const a = s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }); way = () => { a.onfinish = null; done(); }; a.onfinish = done; return; }
      const q = twin(p), l = lid(q), ease = "cubic-bezier(.3,.7,.2,1)", put = ([x, y, w, k]) => ({ left: x + "px", top: y + "px", width: w + "px", height: k + "px" }); p.style.visibility = "hidden"; const a = q.animate([put(r), put(end)], { duration: 480, easing: ease, fill: "both" }); s.animate([{ clipPath: `inset(${r[1]}px ${Math.max(0, innerWidth - r[0] - r[2])}px ${Math.max(0, innerHeight - r[1] - r[3])}px ${Math.max(0, r[0])}px)` }, { clipPath: "inset(0)" }], { duration: 480, easing: ease }); way = () => { a.onfinish = null; done(); }; a.onfinish = done; return; }
    // One page as the ball wants it: its picture and the place of it, and a function that lays the page itself in its tile.
    const side = (v, sheet, tile, pic, head, q, first) => { const l = lid(q), P = picOf(sheet); if (P && head) P.style.visibility = "hidden"; return { tile, c: v.c, pic, head, place(o) { if (!o) { sheet.style.visibility = l.style.visibility = "hidden"; return; } const { m, q: k, near, box: [x, y, w, z], edge, X, Y } = o, tx = m[0] - X * k, ty = m[1] - Y * k, s = sheet.style, on = near > 0; s.visibility = on ? "visible" : "hidden"; if (on) { s.transform = `translate(${tx}px,${ty}px) scale(${k})`; s.clipPath = `polygon(${edge.map(([a, b]) => `${((a - tx) / k).toFixed(1)}px ${((b - ty) / k).toFixed(1)}px`).join()})`; }
      l.style.visibility = q && (on || first) ? "visible" : "hidden"; if (q && (on || first)) { l.style.clipPath = `polygon(${edge.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join()})`; l.style.opacity = head ? 1 : Math.max(0, 1 - 3 * near); Object.assign(q.style, { left: x + "px", top: y + "px", width: w + "px", height: z + "px" }); } } }; };
    const colour = (v, t) => ({ ...v, c: v.c || b.colours(t) }), F = !from.home && !r && (() => { const q = gone ? twin(was) : null, f = q ? flat(q) : b.face(start); return side(colour(open ? { c: open.c } : from, start), old, start, f, gone ? wasAt : null, q || copy(f)); })();
    const N = home ? {} : (() => { const q = end ? twin(p) : null, f = pic || (q ? flat(q) : b.face(to)); return side(next, next.sheet, to, f, end, pic ? copy(pic) : q || copy(f), !!r); })();
    if (r && old) { old.style.pointerEvents = "none"; old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-out", fill: "forwards" }); }
    if (!home && pic && end) { N.pic = pic; } body.style.background = home ? "" : next.c[2];
    way = b.fly(to, { from: F || null, start: r, ...N, c: next.c, whole: home, done }); }
  const copy = (e) => { if (!e) return null; const q = document.createElement("canvas"); q.width = e.naturalWidth || e.width; q.height = e.naturalHeight || e.height; if (q.width) q.getContext("2d").drawImage(e, 0, 0); return q; };
  // How far down a page opens: at the part that the address names.
  const place = (v) => { const t = v.to && v.node.querySelector("#" + CSS.escape(v.to)); return t ? Math.max(0, t.getBoundingClientRect().top - v.node.getBoundingClientRect().top - 70) : 0; };
  let bar_ = null; const bar = () => { if (bar_ == null) { const e = el("div"); e.style.cssText = "position:fixed;visibility:hidden;width:90px;height:90px;overflow:scroll"; body.append(e); bar_ = e.offsetWidth - e.clientWidth; e.remove(); } return bar_; };

  // The ball turns to what is pointed at in the menu.
  for (const k of ["pointerover", "focusin"]) Shell.menu.addEventListener(k, (v) => { if (v.pointerType !== "touch" && (v.type !== "focusin" || v.target.matches(":focus-visible"))) get().look(v.target.closest?.("[data-go]")?.dataset.go); });
  // Every link to a page of the site goes through the ball.
  document.addEventListener("click", (v) => { const a = v.target.closest?.("a[href]"); if (!a || v.defaultPrevented || v.button || v.metaKey || v.ctrlKey || v.shiftKey || v.altKey || a.target || a.hasAttribute("download")) return; const l = a.getAttribute("href"); if (l.startsWith("#") && cur.text) return; const h = l.replace(/^#/, cur.h.split("#")[0] + "#"); if (!/^[\w-]+\.html(#|$)/.test(h) || !Views.has(h)) return; v.preventDefault();
    const row = a.closest("li,.who"); go(h, { e: a.querySelector("canvas,img") || (row && a.closest("b") && row.querySelector(":scope>canvas,:scope>img")) || null }); });
  for (const k of ["pointerover", "focusin"]) document.addEventListener(k, (v) => { const h = v.target.closest?.("a[href]")?.getAttribute("href"); if (h) near(h); });
  addEventListener("popstate", (v) => { way?.(); const h = now(); h === cur.h ? Piece.pop(v.state) : go(h, { back: true }); });
  let told = 0; addEventListener("scroll", () => { clearTimeout(told); if (!way && !cur?.home) told = setTimeout(() => { if (!way && !cur.home) keep({ y: scrollY }); }, 180); }, { passive: true });

  // Who turns the screen on the way is there at once.
  let wide = innerWidth; addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; way?.(); } });
  // The page that the address asks for, at once. After a reload the letters come first, because the place where one was depends on them.
  const start = () => { const f = document.fonts, l = ["400", "500", "700", "800"].map((w) => w + " 20px Alegreya").concat("20px KaTeX_Main", "italic 20px KaTeX_Math"); if ((!(history.state?.y > 0) && !location.hash) || !f) return begin(); Promise.race([Promise.allSettled(l.map((q) => f.load(q))), new Promise((r) => setTimeout(r, 1500))]).then(begin); };
  function begin() { try { history.scrollRestoration = "manual"; } catch {} const h = clean(START[1] + (START[1] === "index.html" ? "" : location.hash)), own = document.getElementById("main"), state = history.state || {}; if (own) { if (own.childNodes.length) { const l = [...own.childNodes]; own.remove(); const t = Promise.resolve(l); t.now = l; texts.set(h, t); } else own.remove(); }
    if ("live" in body.dataset && /\.html$/.test(location.pathname)) try { history.replaceState(history.state, "", shown(h) + (h.includes("#") ? "" : location.hash)); } catch {}
    if (h === "index.html") { cur = { h, home: 1, state, c: SITE[5].c }; name({ title: "Richard Pates", page: "home" }); get().home(true); map.focus({ preventScroll: true, focusVisible: false }); return near("cv.html"); }
    const v = build(h, state); v.h = h; body.append(v.sheet); if (v.text && location.hash) try { v.to = decodeURIComponent(location.hash.slice(1)); } catch {} v.y = state.y ?? place(v); name(v); land(v, null, []); }
  return { go, keep, start };
})();

/* Historia del Arte — línea del tiempo, modo repaso y ficha de artista */
(function () {
"use strict";
var A = window.ARTE, esc = A.esc, norm = A.norm, $ = A.$, store = A.store;
var ART = A.SEMB.filter(function (e) { return e.y0 !== null && e.y0 !== undefined; });
var NOW = 2026;
function y1of(e) { return e.y1 === null || e.y1 === undefined ? NOW : e.y1; }
function hue(t) { return Math.round((t - 1) * 360 / 18 + 8); }

/* ---------- Modo repaso: tarjetas de artistas y de términos ---------- */
var rep = { pool: [], cur: null, shown: false, seen: 0 };
function isTerm() { var m = $("rpMode").value; return m === "term" || m === "def"; }
function rkey(e) { var m = $("rpMode").value; return (m === "term" ? "rt:" : m === "def" ? "rd:" : "r:") + e.id; }
function repPool() {
  var v = $("rpTema").value, mode = $("rpMode").value, compl = $("rpCompl").checked;
  if (isTerm()) return A.GLOS.filter(function (t) { return A.inFilter(t.tema, v); });
  return A.SEMB.filter(function (e) { return A.inFilter(e.tema, v) && (compl || !e.compl) && (mode !== "face" || e.ret); });
}
function repNext() {
  rep.pool = repPool(); $("rpComplLbl").classList.toggle("hidden", isTerm());
  if (!rep.pool.length) { $("rpCard").innerHTML = '<p class="lead">No hay tarjetas con ese filtro.</p>'; $("rpRate").classList.add("hidden"); $("rpFlip").classList.add("hidden"); rep.cur = null; repStats(); return; }
  rep.cur = A.weightedPick(rep.pool, rkey, rep.cur); rep.shown = false; repDraw();
}
function cartelasOf(txt) { return txt.replace(/\.$/, "").split(/;|, (?=[A-ZÁÉÍÓÚÑ])| y (?=[A-ZÁÉÍÓÚÑ])/).map(function (o) { return '<span class="cartela">' + esc(o.trim()) + "</span>"; }).join(""); }
function repDraw() {
  var e = rep.cur; if (!e) return;
  var mode = $("rpMode").value, front, back, q;
  if (mode === "term" || mode === "def") {
    var obras = e.obras && e.obras.length ? '<div class="rp-works">' + e.obras.slice(0, 6).map(function (o) { return '<span class="cartela">' + esc(o) + "</span>"; }).join("") + "</div>" : "";
    if (mode === "term") { front = '<div class="rp-name">' + esc(e.t) + "</div>"; q = "¿Cuál es su definición?"; back = '<p class="justify">' + esc(e.def) + "</p>"; }
    else { front = '<p class="rp-def justify">' + esc(e.def) + "</p>"; q = "¿Qué término es?"; back = '<h3>' + esc(e.t) + "</h3>"; }
    back += '<p class="stats">' + esc(A.temaLabel(e.tema)) + "</p>" + obras + '<p><a href="#glosario?id=' + e.id + '">Ver en el glosario</a></p>';
  } else {
    var face = mode === "face";
    front = face ? A.face(e, false).replace("data-zoom", "") : '<div class="rp-name">' + esc(e.nombre) + "</div>";
    q = face ? "¿Quién es y de qué época?" : "¿Época, estilo y obras?";
    back = '<h3>' + esc(e.nombre) + '</h3><p class="stats">' + esc(A.dot(e.cab)) + "</p><p>" + esc(A.temaLabel(e.tema)) + (e.compl ? ", complementaria" : "") + '</p><div class="rp-works">' + cartelasOf(e.obras) + '</div><p><a href="#a-' + e.id + '">Abrir la ficha</a></p>';
  }
  $("rpCard").innerHTML = '<div class="rp-front">' + front + '<p class="rp-q">' + q + "</p></div>" + (rep.shown ? '<div class="rp-back" aria-live="polite">' + back + "</div>" : "");
  $("rpFlip").classList.toggle("hidden", rep.shown); $("rpRate").classList.toggle("hidden", !rep.shown);
  if (rep.shown) $("rpCard").focus(); else if (rep.seen || rep.touched) $("rpFlip").focus();
  rep.touched = true; repStats();
}
function repStats() {
  var p = rep.pool.length ? rep.pool : repPool(), m = A.mastered(p, rkey);
  $("rpStat").textContent = m + " de " + p.length + " dominadas, " + rep.seen + " vistas en esta sesión";
  var pct = p.length ? Math.round(100 * m / p.length) : 0; $("rpBar").style.width = pct + "%"; $("rpBar").parentNode.setAttribute("aria-valuenow", pct);
}
function repRate(ok) { if (!rep.cur) return; A.setBox(rkey(rep.cur), ok); rep.seen++; repNext(); }
function initRep() {
  $("rpTema").innerHTML = A.temaOptions(18);
  ["rpTema", "rpMode", "rpCompl"].forEach(function (id) { $(id).addEventListener("change", function () { rep.cur = null; repNext(); }); });
  $("rpFlip").onclick = function () { if (rep.cur) { rep.shown = true; repDraw(); } };
  $("rpYes").onclick = function () { repRate(true); }; $("rpNo").onclick = function () { repRate(false); };
  $("rpReset").onclick = function () {
    if (!confirm("¿Borrar tu progreso de repaso de tarjetas (artistas y términos)?")) return;
    ["r:", "rt:", "rd:"].forEach(function (pre) { A.SEMB.concat(A.GLOS).forEach(function (e) { delete A.boxAll()[pre + e.id]; }); });
    A.store("ficBox", A.boxAll()); rep.seen = 0; rep.cur = null; repNext();
  };
  document.addEventListener("keydown", function (ev) {
    if (location.hash.indexOf("#repaso") !== 0 || /INPUT|SELECT|TEXTAREA/.test((ev.target || {}).tagName || "")) return;
    if (ev.key === " " || ev.key === "Enter") { if (!rep.shown && rep.cur && ev.target.tagName !== "BUTTON") { ev.preventDefault(); $("rpFlip").click(); } }
    else if (rep.shown && (ev.key === "1" || ev.key === "n")) repRate(false);
    else if (rep.shown && (ev.key === "2" || ev.key === "s")) repRate(true);
  });
}
A.hooks.repaso = function (p) {
  var changed = false;
  if (p.m && $("rpMode").value !== p.m) { $("rpMode").value = p.m; changed = true; }
  if (p.t && $("rpTema").value !== p.t) { $("rpTema").value = p.t; changed = true; }
  if (changed || !rep.cur) { rep.cur = null; repNext(); } else repDraw();
};

/* ---------- Ficha de artista ---------- */
function surname(e) {
  var n = norm(e.nombre.replace(/\([^)]*\)/g, "")).split(" ").filter(function (w) { return w.length > 2; });
  return n.length ? n[n.length - 1] : "";
}
function corto(t) { return norm(String(t).replace(/\([^)]*\)/g, "").split(/[,;.]/)[0]).trim(); }
function worksGallery(e) {
  var full = norm(e.nombre.replace(/\([^)]*\)/g, "")), sn = surname(e), out = [];
  if (e.img) out.push({ src: e.th || e.img, full: e.img, cap: e.pie || e.nombre, cr: A.crOf(e) });
  var dup = false; /* la obra de cabecera suele estar también en OBRAS con el lugar entre paréntesis: se queda una */
  A.OBRAS.forEach(function (o) {
    var n = norm(o.nombre);
    if (!dup && out.length && A.esDe(o, e) && o.pie !== out[0].cap && corto(o.pie || "") === corto(out[0].cap)) { dup = true; out[0].cap = o.pie; return; } if (out.some(function (g) { return g.full === o.img || (norm(g.cap) === norm(o.pie || "") || corto(g.cap) === corto(o.nombre)); })) return;
    if ((A.esDe(o, e) || (sn.length >= 5 && new RegExp("\\b" + sn + "\\b").test(n))) && o.img) out.push({ src: o.th || o.img, full: o.img, cap: o.pie || o.nombre, cr: A.crOf(o) });
  });
  return out.slice(0, 12);
}
function fichaArt(id) {
  var e = A.sById[id];
  if (!e || e.obra) { $("fiBox").innerHTML = '<p class="lead">No encuentro ese artista. <a href="#semblanzas">Ver todas las semblanzas</a>.</p>'; return; }
  var same = A.SEMB.filter(function (o) { return o.tema === e.tema && !o.compl === !e.compl; }).sort(function (a, b) { return (a.y0 || 0) - (b.y0 || 0); });
  var i = same.indexOf(e), prev = same[i - 1], next = same[i + 1];
  var cont = ART.filter(function (o) { return o !== e && Math.min(y1of(o), y1of(e)) - Math.max(o.y0, e.y0) >= 15; })
    .sort(function (a, b) { return (a.tema === e.tema ? 0 : 1) - (b.tema === e.tema ? 0 : 1) || Math.abs(a.y0 - e.y0) - Math.abs(b.y0 - e.y0); }).slice(0, 8);
  var gal = worksGallery(e);
  var head = e.ret ? A.face(e, false) : "", g0 = gal[0]; $("v-ficha").style.cssText = A.tsty(e.tema);
  $("fiBox").innerHTML =
    '<article class="fi"><header class="fi-h"><div>' + head + "<p>Tema " + e.tema + ". " + esc(A.temaName[e.tema]) + (e.compl ? ", complementaria" : "") + "</p><h2>" + esc(e.nombre) + "</h2><p>" + esc(A.dot(e.cab)) + "</p></div>" + (g0 ? '<div class="fi-i"><img src="' + esc(g0.full) + '" data-zoom data-full="' + esc(g0.full) + '" data-cap="' + esc(g0.cap) + '" data-cr="' + esc(g0.cr || "") + '" alt="' + esc(g0.cap) + '" decoding="async"></div>' : "") + "</header>" +
    '<div class="body">' + A.sections(e.texto) + "</div>" +
    (gal.length ? '<h3 class="fi-s">Sus obras en imagen</h3><div class="fi-gal">' + gal.map(function (g) { return '<figure><img src="' + esc(g.src) + '" data-zoom data-full="' + esc(g.full) + '" data-cap="' + esc(g.cap) + '" data-cr="' + esc(g.cr || "") + '" alt="' + esc(g.cap) + '" loading="lazy" decoding="async"><figcaption>' + esc(g.cap) + "</figcaption></figure>"; }).join("") + "</div>" : "") +
    (e.terms && e.terms.length ? '<h3 class="fi-s">Términos del glosario</h3><p class="rel">' + A.termChips(e.terms, 24) + "</p>" : "") +
    (cont.length ? '<h3 class="fi-s">Contemporáneos</h3><p class="rel">' + cont.map(function (o) { return '<a class="semchip" href="#a-' + o.id + '" title="' + esc(o.yl) + '">' + esc(o.nombre) + "</a>"; }).join("") + "</p>" : "") +
    '<div class="row fi-act"><a class="btn" href="#artista?id=' + e.id + '">Escribirlo sin mirar</a><a class="btn ghost" href="#cronologia?t=' + e.tema + '">Línea del tiempo</a>' + (function () { var h = A.esHref(e.y0 != null ? (e.y0 + y1of(e)) / 2 : null, e.id); return h ? '<a class="btn ghost" href="' + esc(h.u) + '" target="_blank" rel="noopener">' + esc(h.t) + "</a>" : ""; })() + "</div>" +
    '<div class="fi-nav" role="navigation" aria-label="Artistas del mismo tema">' + (prev ? '<a href="#a-' + prev.id + '"><small>Anterior</small>' + esc(prev.nombre) + "</a>" : "<span></span>") + (next ? '<a href="#a-' + next.id + '"><small>Siguiente</small>' + esc(next.nombre) + "</a>" : "<span></span>") + "</div></article>";
  document.title = e.nombre + ", Historia del Arte, PAU " + A.pauYear();
  A.track("ficha/" + e.id, "Ficha: " + e.nombre);
}
A.hooks.ficha = function (p) { fichaArt(p.id); };

A.inits.push(initRep);
})();

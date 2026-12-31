/* Historia del Arte — progreso, comparador, hojas de repaso por tema y mapa */
(function () {
"use strict";
var A = window.ARTE, esc = A.esc, norm = A.norm, $ = A.$, store = A.store;

/* ---------- Mi progreso ---------- */
function temaOfKey(k) {
  var i = k.indexOf(":"), pre = i < 0 ? "" : k.slice(0, i), id = i < 0 ? k : k.slice(i + 1), o;
  if (pre === "t2") { o = A.T2 && A.T2[id]; return o ? { tema: o.tema, nom: o.t, href: "#temas?id=" + id, term: false } : null; }
  if (pre === "rt" || pre === "rd" || pre === "m2" || pre === "m3") { o = A.GLOS[id]; return o ? { tema: o.tema, nom: o.t, href: "#glosario?id=" + o.id, term: true } : null; }
  o = A.sById[id]; return o ? { tema: +o.tema, nom: o.nombre && !o.obra ? o.nombre : (o.pie || o.nombre || id), href: o.obra ? "#test" : "#a-" + o.id, term: false } : null;
}
function progreso() {
  var box = A.boxAll(), per = {}, fails = [], n;
  for (n = 1; n <= 18; n++) per[n] = { n: 0, ok: 0, bad: 0 };
  Object.keys(box).forEach(function (k) {
    var t = temaOfKey(k); if (!t || !per[t.tema]) return; var p = per[t.tema]; p.n++;
    if (box[k] >= 3) p.ok++; if (box[k] === 0) { p.bad++; fails.push(t); }
  });
  var seenKeys = {}, uniq = fails.filter(function (f) { if (seenKeys[f.nom]) return false; seenKeys[f.nom] = 1; return true; }).slice(-10).reverse();
  function avg(key) { var h = store(key) || []; return h.length ? { n: h.length, m: h.reduce(function (a, x) { return a + x.s; }, 0) / h.length } : null; }
  var sims = [["Examen completo", "exhist", 10], ["Cuatro términos", "p1hist", 2], ["Un tema", "p2hist", 2], ["Tres artistas", "pau3hist", 3], ["Un artista", "pau1hist", 1], ["Una obra", "p4hist", 3]].map(function (r) { return [r[0], avg(r[1]), r[2]]; }).filter(function (r) { return r[1]; });
  var rows = Object.keys(per).map(function (k) { n = +k; var p = per[n]; return '<li style="' + A.tsty(n) + '"><a href="#repaso?t=' + n + '&m=term"><span class="mi">' + A.lam(n) + "</span><span><b>" + n + ". " + esc(A.temaName[n] || "") + "</b><small>" + (p.n ? (p.ok ? "Dominas " + p.ok + " de " + p.n + " practicados" : p.n + (p.n === 1 ? " practicado" : " practicados")) : "Sin empezar") + '</small><span class="pbar"><i style="width:' + (p.n ? Math.round(100 * p.ok / p.n) : 0) + '%"></i></span></span></a></li>'; }).join("");
  $("pgBox").innerHTML =
    (sims.length ? '<section class="s"><h2>Notas</h2><ul class="rows">' + sims.map(function (r) { return "<li><span>" + r[0] + "</span><small>" + r[1].n + (r[1].n === 1 ? " vez" : " veces") + "</small><b>" + A.num(r[1].m) + " de " + r[2] + "</b></li>"; }).join("") + "</ul></section>" : "") +
    (uniq.length ? '<section class="s"><h2>Lo último que has fallado</h2><p class="lks">' + uniq.map(function (f) { return '<a href="' + f.href + '">' + esc(f.nom) + "</a>"; }).join(", ") + "</p></section>" : "") +
    '<section class="ss"><h2>Tus temas</h2><ul class="mit">' + rows + "</ul></section>";
}
A.hooks.progreso = progreso;

/* ---------- Hoja de repaso por tema (imprimible) ---------- */
function charLine(e) {
  var seg = (e.texto.split("**Características.**")[1] || "").split("**Obras.**")[0].replace(/\*\*/g, "").replace(/\*/g, "").trim();
  var sents = seg.replace(/([.!?])\s+/g, "$1\u0001").split("\u0001"); return sents.slice(0, 2).join(" ");
}
function esqShow() {
  var n = +$("esqTema").value || 1, arts = A.SEMB.filter(function (e) { return e.tema === n && !e.compl; }).sort(function (a, b) { return a.y0 - b.y0; });
  var compl = A.SEMB.filter(function (e) { return e.tema === n && e.compl; });
  var terms = A.GLOS.filter(function (t) { return t.tema === n; }).sort(function (a, b) { return norm(a.t) < norm(b.t) ? -1 : 1; });
  var obras = A.OBRAS.filter(function (o) { return +o.tema === n && o.th; }).slice(0, 18);
  var rows = arts.concat(compl).map(function (e) {
    var seg = e.cab.split(" · "), place = seg.length > 2 ? seg[1] : "", style = seg[seg.length - 1];
    return '<tr><th scope="row"><a href="#a-' + e.id + '">' + esc(e.nombre) + (e.compl ? " (compl.)" : "") + "</a><small>" + esc(e.yl) + (place ? ", " + esc(place) : "") + "</small></th><td>" + esc(charLine(e)) + '</td><td><div class="esq-obras">' + e.obras.replace(/\.$/, "").split(/;|, (?=[A-ZÁÉÍÓÚÑ])| y (?=[A-ZÁÉÍÓÚÑ])/).slice(0, 4).map(function (o) { return '<span class="cartela">' + esc(o.trim()) + "</span>"; }).join("") + "</div></td></tr>";
  }).join("");
  $("esqBox").innerHTML = '<article class="esq"><h3>' + esc(A.temaLabel(n)) + "</h3>" +
    (rows ? '<table class="esq-t"><thead><tr><th>Artista</th><th>Características</th><th>Obras clave</th></tr></thead><tbody>' + rows + "</tbody></table>" : "") +
    (obras.length ? "<h4>Obras</h4><div class=\"esq-gal\">" + obras.map(function (o) { return '<figure><img src="' + esc(o.th) + '" alt="' + esc(o.pie || o.nombre) + '" loading="lazy" decoding="async"><figcaption>' + esc(o.pie || o.nombre) + "</figcaption></figure>"; }).join("") + "</div>" : "") +
    '<h4>Términos</h4><p class="esq-terms">' + terms.map(function (t) { return '<a class="termchip" href="#glosario?id=' + t.id + '">' + esc(t.t) + "</a>"; }).join(" ") + "</p></article>";
  document.title = "Hoja de repaso, " + A.temaLabel(n);
}
function initEsq() {
  var o = ""; for (var n = 1; n <= 18; n++) o += '<option value="' + n + '">' + esc(A.temaLabel(n)) + "</option>";
  $("esqTema").innerHTML = o; $("esqTema").onchange = esqShow;
  $("esqPrint").onclick = function () { window.print(); };
}
A.hooks.esquema = function (p) { if (p.t) $("esqTema").value = p.t; esqShow(); };

/* ---------- Portada viva: cuenta atrás, artista del día y mosaico de retratos ---------- */
/* Fecha estimada: el calendario oficial de la PAU 2027 en Madrid aún no está publicado. Cambiar aquí cuando salga. */
A.PAU_DATE = { y: 2027, m: 5, d: 1, estimada: true };
var FACES = A.SEMB.filter(function (e) { return e.ret && e.rth; });
function dayCount() {
  var t = new Date(A.PAU_DATE.y, A.PAU_DATE.m, A.PAU_DATE.d), n = new Date(), a = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  return Math.round((t - a) / 86400000);
}
function homeExtra() {
  var box = $("homeExtra"); if (!box) return; var n = dayCount();
  box.innerHTML = n > 0 ? "Faltan unos " + n + " días para la PAU." : "";
}
function tira() {
  var el = $("tira"); if (!el || el.firstChild) return; var on = new Date().getMonth() + 1, act = on >= 9 && on <= 11 ? 1 : on === 12 || on <= 3 ? 6 : 13;
  el.innerHTML = A.TEMAS.map(function (t, i) { var n = i + 1; return '<li class="' + (n === act ? "on" : "") + '" style="' + A.tsty(n) + '"><a href="#temas?t=' + n + '">' + A.lam(n) + "<span><b>" + n + "</b><em>" + esc(t) + "</em></span></a></li>"; }).join("");
  requestAnimationFrame(function () { requestAnimationFrame(function () { var o = el.querySelector(".on"); if (o && el.scrollWidth > el.clientWidth + 8) el.scrollLeft += o.getBoundingClientRect().left - 16; }); });
}
var oldInicio = A.hooks.inicio;
A.hooks.inicio = function (p) { if (oldInicio) oldInicio(p); homeExtra(); tira(); };

/* ---------- Menú de la cabecera ---------- */
function initNav() {
  var nav = $("siteNav"), tg = $("navToggle"); if (!nav || !tg) return;
  var dds = [].slice.call(nav.querySelectorAll(".dd"));
  function hover() { return window.matchMedia && matchMedia("(hover:hover) and (min-width:961px)").matches; }
  function set(d, o) { d.classList.toggle("open", o); d.querySelector(".dd-b").setAttribute("aria-expanded", o ? "true" : "false"); }
  function closeAll(except) { dds.forEach(function (d) { if (d !== except) set(d, false); }); }
  dds.forEach(function (d) {
    var b = d.querySelector(".dd-b"), t;
    b.addEventListener("click", function () { var o = hover() || !d.classList.contains("open"); closeAll(d); set(d, o); });
    d.addEventListener("mouseenter", function () { if (!hover()) return; clearTimeout(t); closeAll(d); set(d, true); });
    d.addEventListener("mouseleave", function () { if (!hover()) return; t = setTimeout(function () { set(d, false); }, 180); });
    d.addEventListener("focusout", function (ev) { if (ev.relatedTarget && !d.contains(ev.relatedTarget)) set(d, false); });
    d.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { set(d, false); b.focus(); } });
  });
  document.addEventListener("click", function (ev) { if (!nav.contains(ev.target) && !tg.contains(ev.target)) closeAll(); });
  function shut() { document.body.classList.remove("nav-open"); tg.setAttribute("aria-expanded", "false"); tg.setAttribute("aria-label", "Abrir el menú"); }
  tg.addEventListener("click", function () { var o = !document.body.classList.contains("nav-open"); document.body.classList.toggle("nav-open", o); if (o) { closeAll(); var hc = nav.querySelector(".dd.has-cur"); if (hc) set(hc, true); } tg.setAttribute("aria-expanded", o ? "true" : "false"); tg.setAttribute("aria-label", o ? "Cerrar el menú" : "Abrir el menú"); });
  nav.addEventListener("click", function (ev) { if (ev.target.closest("a")) { closeAll(); shut(); } });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") shut(); });
}

/* ---------- Copia de seguridad del progreso ---------- */
var COPY_KEYS = ["arte_g", "arte_stats", "ficBox", "p1hist", "p2hist", "pau3hist", "pau1hist", "p4hist", "p4best", "exhist", "jg_best", "arte_theme"];
function initCopy() {
  var out = $("cpOut"), inp = $("cpIn"), msg = $("cpMsg"); if (!out || !inp) return;
  out.onclick = function () {
    var d = {}; COPY_KEYS.forEach(function (k) { var v = store(k); if (v != null) d[k] = v; });
    var blob = new Blob([JSON.stringify({ app: "arte", v: 1, fecha: new Date().toISOString(), datos: d })], { type: "application/json" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "historia-arte-progreso.json";
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    msg.textContent = "Copia descargada.";
  };
  inp.onchange = function () {
    var f = inp.files && inp.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var j = JSON.parse(r.result); if (!j || j.app !== "arte" || !j.datos) throw 0;
        if (!window.confirm("Se sustituirá el progreso de este navegador por el de la copia. ¿Seguir?")) { inp.value = ""; return; }
        COPY_KEYS.forEach(function (k) { if (j.datos[k] != null) store(k, j.datos[k]); });
        msg.textContent = "Copia importada. Recargando…"; setTimeout(function () { location.reload(); }, 600);
      } catch (e) { msg.textContent = "Ese archivo no es una copia de esta web."; }
      inp.value = "";
    };
    r.readAsText(f);
  };
}
A.inits.push(initNav, initEsq, initCopy);
})();

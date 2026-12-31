/* «La clase en cifras»: contadores anónimos y públicos (sobres abiertos, preguntas, minutos…).
   Módulo común a Historia de España PAU y Historia del Arte PAU. No envía ningún identificador:
   solo sumas («+1 sobre», «+3 preguntas») que el servidor agrega por día. Se puede desactivar en el propio panel.
   Configuración (antes de cargar este fichero):
     window.PULSO_CFG = { b: "es" | "arte", api: "https://…/api/lb", temas: function(){ return [{n:1,name:"…"},…] }, link: "#clasif" } */
(function () {
"use strict";
var C = window.PULSO_CFG || {}, KEY = "pulso_q_" + (C.b || "es"), OFF = "pulso_off", API = (C.api || "") + (C.api && C.api.indexOf("?") >= 0 ? "&" : "?") + "pulse=1";
var q = {}, timer = null, cache = null, cacheT = 0, boxes = [], poll = null;
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
function on() { return ls(OFF) !== "1"; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function nf(n) { return Math.round(n).toLocaleString("es-ES"); }
try { q = JSON.parse(ls(KEY) || "{}") || {}; } catch (e) { q = {}; }
function save() { ls(KEY, Object.keys(q).length ? JSON.stringify(q) : null); }
function add(k, n) {
  if (!on()) return; n = n === undefined ? 1 : n; if (!(n > 0)) return;
  q[k] = (q[k] || 0) + n; save(); clearTimeout(timer); timer = setTimeout(flush, 45000);
}
function flush(beacon) {
  clearTimeout(timer); timer = null;
  var keys = Object.keys(q); if (!keys.length || !on()) return;
  var d = q; q = {}; save();
  try {
    fetch(API, { method: "POST", keepalive: !!beacon, headers: { "content-type": "application/json" }, body: JSON.stringify({ d: d }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw 0; cache = null; })
      .catch(function () { Object.keys(d).forEach(function (k) { q[k] = (q[k] || 0) + d[k]; }); save(); });
  } catch (e) { Object.keys(d).forEach(function (k) { q[k] = (q[k] || 0) + d[k]; }); save(); }
}
/* Posición en la clase, sin identificador: una vez cada 7 días el dispositivo suma 1 a la casilla de su tramo de XP (escala logarítmica, 20 tramos).
   El servidor solo guarda cuántos dispositivos hay en cada tramo; no sabe cuáles. */
function xpNow() { try { return Math.max(0, Math.floor(Number(C.xp && C.xp()) || 0)); } catch (e) { return 0; } }
function bin(x) { return Math.max(0, Math.min(19, Math.floor(Math.log(x / 25 + 1) / Math.LN2 * 2))); }
function dnum() { return Math.floor(Date.now() / 864e5); }
function reportXp() {
  var x = xpNow(), k = "pulso_xw_" + (C.b || "es"), last = +ls(k) || 0;
  if (!on() || x < 1 || dnum() - last < 7) return;
  ls(k, String(dnum())); add("xw" + bin(x), 1);
}
function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
function session() { var k = "pulso_ses_" + (C.b || "es"); if (on() && ls(k) !== today()) { ls(k, today()); add("ses", 1); } setTimeout(reportXp, 6000); }
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(true); });
window.addEventListener("pagehide", function () { flush(true); });
if (Object.keys(q).length) timer = setTimeout(flush, 8000);

function get(cb, force) {
  if (!force && cache && Date.now() - cacheT < 30000) { cb(cache); return; }
  var c = new AbortController(), to = setTimeout(function () { c.abort(); }, 9000);
  fetch(API, { signal: c.signal }).then(function (r) { return r.json(); }).then(function (j) {
    clearTimeout(to); if (j && j.ok) { cache = j; cacheT = Date.now(); cb(j); } else cb(null);
  }).catch(function () { clearTimeout(to); cb(null); });
}

/* ---------- presentación ---------- */
var MILES = [25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000];
function racha(days) { var n = 0, i = days[29] && days[29].ses > 0 ? 29 : 28; for (; i >= 0; i--) { if (days[i] && days[i].ses > 0) n++; else break; } return n; }
function barras(v, me, alt) {
  var mx = Math.max.apply(null, v.concat(1));
  return '<div class="bars" role="img" aria-label="' + alt + '" style="--n:' + v.length + '">' + v.map(function (x, i) { return '<i class="' + (i === me ? "me" : "") + '" style="height:' + Math.max(x ? 4 : 1, Math.round(x / mx * 100)) + '%" title="' + nf(x) + '"></i>'; }).join("") + "</div>";
}
/* por delante de cuántos vas, con los tramos de XP de los últimos 7 días */
function pos(d) {
  var xw = d.xw || [], tot = 0, i, x = xpNow(), me = x > 0 ? bin(x) : -1, below = 0, v = [], fin = 0;
  for (i = 0; i < 20; i++) { v.push(xw[i] || 0); tot += xw[i] || 0; if (i < me) below += xw[i] || 0; if (xw[i]) fin = i; }
  if (tot < 10) return "";
  fin = Math.min(19, Math.max(fin, me, 9)); v = v.slice(0, fin + 1);
  return "<div><h3>Tu sitio en la clase</h3>" + (me >= 0 ? "<p>Esta semana vas por delante del <b>" + Math.max(1, Math.min(99, Math.round((below + (xw[me] || 0) / 2) / tot * 100))) + " %</b>.</p>" : "<p>Gana tus primeros puntos y aparecerás aquí.</p>") +
    barras(v, me, "Reparto de la clase por puntos") + '<p class="ejes"><span>Menos puntos</span><span>Más puntos</span></p></div>';
}
function cifra(v, l, h) { return "<div><dd>" + nf(v) + "</dd><dt>" + l + "</dt>" + (h ? "<dt class=\"hoyc\">+" + h + " hoy</dt>" : "") + "</div>"; }
function body(d) {
  var t = d.t || {}, days = d.days || {}, hoy = days[29] || {}, qn = t.q || 0, pk = t.pk || 0, v = [], i;
  for (i = 0; i < 30; i++) v.push((days[i] && days[i].q) || 0);
  var next = MILES.filter(function (m) { return m > pk; })[0] || Math.ceil((pk + 1) / 50000) * 50000, r = racha(days);
  var T = (C.temas ? C.temas() : []).map(function (x) { var a = t["t" + x.n + "a"] || 0, o = t["t" + x.n + "o"] || 0; return { n: x.n, name: x.name, a: a, p: a >= 25 ? o / a : null }; }), ok = T.filter(function (x) { return x.p != null; }).sort(function (a, b) { return a.p - b.p; });
  return "<h2>La clase en cifras</h2>" +
    '<dl class="nums gr">' + cifra(pk, "sobres abiertos", hoy.pk ? nf(hoy.pk) : "") + cifra(t.nw || 0, "cromos conseguidos" + (t.lg ? ", " + nf(t.lg) + " legendarios" : ""), hoy.nw ? nf(hoy.nw) : "") + cifra(qn, "preguntas" + (qn ? ", " + Math.round((t.qo || 0) / qn * 100) + " % de aciertos" : ""), hoy.q ? nf(hoy.q) : "") + cifra((t.mn || 0) / 60, "horas de estudio", hoy.mn ? nf(hoy.mn) + " min" : "") + "</dl>" +
    '<div class="est-g"><div class="ancho"><h3>Rumbo a los ' + nf(next) + ' sobres</h3><div class="pbar" role="progressbar" aria-label="Sobres abiertos" aria-valuemin="0" aria-valuemax="' + next + '" aria-valuenow="' + pk + '"><i style="width:' + Math.max(1, pk / next * 100).toFixed(1) + '%"></i></div><p>Faltan ' + nf(next - pk) + "." + (r > 1 ? " Lleváis " + r + (r === 30 ? " días seguidos o más" : " días seguidos") + " estudiando." : "") + "</p></div>" +
    "<div><h3>Preguntas al día</h3>" + barras(v, 29, "Preguntas respondidas cada día en los últimos 30 días") + '<p class="ejes"><span>Hace 30 días</span><span>Hoy</span></p></div>' + pos(d) +
    (ok.length ? '<div class="ancho"><h3>Aciertos por tema</h3>' + (ok.length > 1 ? "<p>El que más cuesta es <b>" + esc(ok[0].name) + "</b>; el que mejor lleváis, <b>" + esc(ok[ok.length - 1].name) + "</b>.</p>" : "") + '<ul class="brs dosc">' + T.map(function (x) { return "<li" + (C.color ? ' style="--tc:' + C.color(x.n) + '"' : "") + "><span><i>" + x.n + "</i>" + esc(x.name) + '</span><span class="br"><i style="width:' + (x.p == null ? 0 : Math.round(x.p * 100)) + '%"></i></span><b>' + (x.p == null ? "" : Math.round(x.p * 100) + " %") + "</b></li>"; }).join("") + "</ul></div>" : "") + "</div>" +
    '<p class="note">Son sumas anónimas: no se guarda quién hace qué. <button type="button" class="lk" data-off>' + (on() ? "No contar mi actividad" : "Volver a contar mi actividad") + "</button></p>";
}
/* resumen para la portada */
function mini(el) {
  if (!el) return; get(function (d) {
    if (!d || !el.isConnected) return; var t = d.t || {}, h = (d.days || {})[29] || {};
    el.innerHTML = "<h2>Entre toda la clase</h2><dl class=\"nums\">" + cifra(t.pk || 0, "sobres abiertos", h.pk ? nf(h.pk) : "") + cifra(t.q || 0, "preguntas", h.q ? nf(h.q) : "") + cifra((t.mn || 0) / 60, "horas de estudio", h.mn ? nf(h.mn) + " min" : "") + '</dl><a class="lk" href="' + (C.link || "#clasif") + '">Ver las cifras de la clase</a>';
  });
}
function paint(el, d) {
  if (!el.isConnected) return;
  el.innerHTML = body(d);
  var off = el.querySelector("[data-off]"); if (off) off.onclick = function () { if (on()) { ls(OFF, "1"); q = {}; save(); } else ls(OFF, null); paint(el, d); };
}
function render(el) {
  if (!el) return; el.classList.add("pu");
  if (!el.firstChild) el.innerHTML = "<h2>La clase en cifras</h2><p class=\"note\">Cargando…</p>";
  get(function (d) { if (!d) { el.innerHTML = '<h2>La clase en cifras</h2><p class="note">No se pueden cargar ahora las cifras.</p>'; return; } paint(el, d); });
  if (boxes.indexOf(el) < 0) boxes.push(el);
  if (!poll) poll = setInterval(function () {
    boxes = boxes.filter(function (b) { return b.isConnected; }); if (!boxes.length) { clearInterval(poll); poll = null; return; }
    if (document.hidden) return; get(function (d) { if (d) boxes.forEach(function (b) { if (b.classList.contains("pu")) paint(b, d); }); }, true);
  }, 60000);
}
window.PULSO = { pos: function (cb) { get(function (d) { if (!d) return cb(null); var x = xpNow(), tot = 0, i; for (i = 0; i < 20; i++) tot += (d.xw || [])[i] || 0; if (tot < 10 || x < 1) return cb(null); var m = bin(x), b = 0; for (i = 0; i < m; i++) b += d.xw[i] || 0; b += (d.xw[m] || 0) / 2; cb(Math.max(1, Math.min(99, Math.round(b / tot * 100)))); }); }, add: add, flush: flush, session: session, render: render, mini: mini, get: get, on: on };
session();
})();

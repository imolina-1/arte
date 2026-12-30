/* «Entre todos»: contadores anónimos y públicos (sobres abiertos, preguntas, minutos…).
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
/* por delante de cuántos vas, con los tramos de XP de los últimos 7 días */
function pos(d) {
  var xw = d.xw || [], tot = 0, i, x = xpNow(), me = x > 0 ? bin(x) : -1, below = 0;
  for (i = 0; i < 20; i++) { tot += xw[i] || 0; if (i < me) below += xw[i] || 0; }
  if (tot < 10 || me < 0) return "";
  return "<p>Esta semana vas por delante del <b>" + Math.max(1, Math.min(99, Math.round((below + (xw[me] || 0) / 2) / tot * 100))) + " %</b> de la clase.</p>";
}
function body(d) {
  var t = d.t || {}, hoy = (d.days || {})[29] || {}, qn = t.q || 0;
  var T = (C.temas ? C.temas() : []).map(function (x) { var a = t["t" + x.n + "a"] || 0, o = t["t" + x.n + "o"] || 0; return { n: x.n, name: x.name, a: a, p: a ? o / a : null }; });
  var ok = T.filter(function (x) { return x.a >= 25; }).sort(function (a, b) { return a.p - b.p; });
  var it = function (v, l, h, u) { return "<div><dd>" + nf(v) + (u || "") + "</dd><dt>" + l + (h ? ", hoy " + nf(h) : "") + "</dt></div>"; };
  return '<h2>Entre todos</h2><div><dl class="nums">' + it(t.pk || 0, "sobres abiertos", hoy.pk) + it(qn, "preguntas", hoy.q) + (qn ? it(Math.round((t.qo || 0) / qn * 100), "de aciertos", 0, " %") : "") + it((t.mn || 0) / 60, "de estudio", 0, " h") + "</dl>" + pos(d) +
    (ok.length ? '<details class="more"><summary>Aciertos por tema</summary><div class="more-b"><table class="tt"><tbody>' + ok.map(function (x) { return '<tr><th scope="row"><i>' + x.n + "</i>" + esc(x.name) + "</th><td>" + Math.round(x.p * 100) + " %</td></tr>"; }).join("") + "</tbody></table></div></details>" : "") +
    '<p class="note"><button type="button" class="lk" data-off>' + (on() ? "No contar mi actividad" : "Volver a contar mi actividad") + "</button></p></div>";
}
function paint(el, d) {
  if (!el.isConnected) return;
  el.innerHTML = body(d);
  var off = el.querySelector("[data-off]"); if (off) off.onclick = function () { if (on()) { ls(OFF, "1"); q = {}; save(); } else ls(OFF, null); paint(el, d); };
}
function render(el) {
  if (!el) return; el.classList.add("pu");
  if (!el.firstChild) el.innerHTML = "<h2>Entre todos</h2><p class=\"note\">Cargando…</p>";
  get(function (d) { if (!d) { el.innerHTML = '<h2>Entre todos</h2><p class="note">No se pueden cargar ahora las cifras.</p>'; return; } paint(el, d); });
  if (boxes.indexOf(el) < 0) boxes.push(el);
  if (!poll) poll = setInterval(function () {
    boxes = boxes.filter(function (b) { return b.isConnected; }); if (!boxes.length) { clearInterval(poll); poll = null; return; }
    if (document.hidden) return; get(function (d) { if (d) boxes.forEach(function (b) { if (b.classList.contains("pu")) paint(b, d); }); }, true);
  }, 60000);
}
window.PULSO = { pos: function (cb) { get(function (d) { if (!d) return cb(null); var x = xpNow(), tot = 0, i; for (i = 0; i < 20; i++) tot += (d.xw || [])[i] || 0; if (tot < 10 || x < 1) return cb(null); var m = bin(x), b = 0; for (i = 0; i < m; i++) b += d.xw[i] || 0; b += (d.xw[m] || 0) / 2; cb(Math.max(1, Math.min(99, Math.round(b / tot * 100)))); }); }, add: add, flush: flush, session: session, render: render, get: get, on: on };
session();
})();

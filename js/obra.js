/* Historia del Arte — Pregunta 4 (comentario de obra) y examen completo de 90 minutos */
(function () {
"use strict";
var A = window.ARTE, esc = A.esc, norm = A.norm, $ = A.$, store = A.store, num = A.num;
var COM = A.COM = (window.ARTE_COM || []).filter(function (c) { return A.sById[c.id] && A.sById[c.id].img; });
A.comById = {}; COM.forEach(function (c) { c.tema = A.sById[c.id].tema; A.comById[c.id] = c; });
var BL = [["d", "Tema y descripción"], ["f", "Análisis formal"], ["e", "Estilo"], ["c", "Contexto y significado"]];
var ROM = ["", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv", "xvi", "xvii", "xviii", "xix", "xx", "xxi"];
var STOP = { para: 1, desde: 1, sobre: 1, otros: 1, atribuido: 1, atribuida: 1, maestro: 1, escultura: 1, catedral: 0 };

/* ---------- texto con claves: [clave|alternativa] ---------- */
function html(s) { return esc(s).replace(/\[([^\]|]+)(\|[^\]]*)?\]/g, "<strong>$1</strong>"); }
function keys(s) { var o = [], re = /\[([^\]]+)\]/g, m; while ((m = re.exec(s))) o.push(m[1].split("|")); return o; }
/* distancia de una errata, para no castigar «Boticelli» */
function near(a, b) {
  if (a === b) return true; if (Math.abs(a.length - b.length) > 1 || b.length < 6) return false;
  var i = 0; while (i < a.length && a[i] === b[i]) i++;
  var x = a.slice(i), y = b.slice(i); return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
function wordHit(ws, t) {
  if (/^\d+$/.test(t) || t.length <= 4) return ws.indexOf(t) >= 0 || (t.length === 4 && ws.indexOf(t + "s") >= 0);
  var st = t.slice(0, Math.max(5, t.length - 2));
  return ws.some(function (w) { return (w.indexOf(st) === 0 && w.length <= t.length + 4) || near(w, t); });
}
function kwHit(ws, alts) {
  return alts.some(function (a) { return norm(a).split(" ").filter(function (t) { return t.length > 2 || /^\d+$/.test(t) || norm(a).length < 3; }).every(function (t) { return wordHit(ws, t); }); });
}
function words(s) { s = norm(s); return s ? s.split(" ") : []; }
function sig(s) { return words(s).filter(function (w) { return w.length >= 4 && !STOP[w] || /^(rio|dos|tres)$/.test(w); }); }
function titleHit(t, ans) {
  var ws = words(ans); if (!ws.length) return false;
  return t.split(/\(| o (?=[A-Z])/).some(function (v) { var k = sig(v); if (!k.length) k = words(v); return k.filter(function (x) { return wordHit(ws, x); }).length >= Math.max(1, Math.ceil(k.length / 2)); });
}
function authHit(a, ans) {
  var ws = words(ans); if (!a) return /anonim|desconoc|sin autor|no se conoce|no se sabe|taller/.test(norm(ans));
  return sig(a).filter(function (w) { return ["miguel", "leon", "juan", "pedro", "jose", "jacques", "louis", "antonio", "francisco", "vincent", "paul", "claude", "pablo", "alonso", "gian", "diego", "frank", "pierre", "auguste", "gustave", "edouard", "eugene", "theodore"].indexOf(w) < 0 || /miguel angel/i.test(norm(a)); }).some(function (w) { return wordHit(ws, w); });
}
function cent(y) { return y < 0 ? -Math.ceil(-y / 100) : Math.floor((y - 1) / 100) + 1; }
function chronoHit(c, ans) {
  var n = norm(ans), bc = c.y[0] < 0, saysBC = /\ba ?c\b|antes de cristo/.test(n), ys = (n.match(/\b\d{1,4}\b/g) || []).map(Number), lo = c.y[0], hi = c.y[1], ok = false;
  ys.forEach(function (y) { if (saysBC) y = -y; if (y >= lo - 25 && y <= hi + 25) ok = true; });
  if (ok) return 1;
  var a = cent(lo), b = cent(hi), part = 0;
  words(ans).forEach(function (w) {
    var k = ROM.indexOf(w); if (k < 1) return; var v = saysBC ? -k : k;
    if (v >= a && v <= b) ok = true; else if (bc && !saysBC && -k >= a && -k <= b) part = 0.6;
  });
  if (ok) return 1;
  if (bc) ys.forEach(function (y) { if (!saysBC && -y >= lo - 25 && -y <= hi + 25) part = 0.6; });
  return part;
}
function styleHit(c, ans) {
  var ws = words(ans), n = ws.join(" ");
  if (c.sk.some(function (k) { k = norm(k); if (k === "roman") return /\broman[oa]s?\b|\broma\b/.test(n); if (k.indexOf(" ") > 0) return k.split(" ").every(function (t) { return wordHit(ws, t); }); return ws.some(function (w) { return w.indexOf(k) === 0; }); })) return 1;
  return sig(c.s).some(function (t) { return t.length >= 6 && t !== "italiano" && wordHit(ws, t); }) ? 0.6 : 0;
}
var IDL = [["t", "Título"], ["a", "Autor"], ["f", "Cronología"], ["s", "Estilo o movimiento"]];
/* a) 4 × 0,25 · b) análisis formal 0,9 + estilo 0,5 + tema y contexto 0,6 */
function grade(c, id, txt) {
  var g = { id: { t: titleHit(c.t, id.t) ? 1 : 0, a: authHit(c.a, id.a) ? 1 : 0, f: chronoHit(c, id.f), s: styleHit(c, id.s) }, b: {}, ans: id, txt: txt };
  g.p1 = Object.keys(g.id).reduce(function (s, k) { return s + 0.25 * g.id[k]; }, 0);
  var ws = words(txt); g.words = ws.length; g.pen = ws.length < 35 ? 0.6 : ws.length < 60 ? 0.85 : 1;
  BL.forEach(function (b) { var ks = keys(c.b[b[0]]); g.b[b[0]] = ks.map(function (k) { return { k: k[0], ok: ws.length > 0 && kwHit(ws, k) }; }); });
  function rat(l, need) { var n = l.filter(function (x) { return x.ok; }).length; return Math.min(1, n / Math.max(1, Math.min(l.length, need))); }
  g.r = { f: rat(g.b.f, 5), e: rat(g.b.e, 2), x: rat(g.b.d.concat(g.b.c), 4) };
  g.p2 = (0.9 * g.r.f + 0.5 * g.r.e + 0.6 * g.r.x) * g.pen;
  g.tot = Math.round((g.p1 + g.p2) * 20) / 20;
  return g;
}
function model(c) {
  return '<div class="ob-m">' + BL.map(function (b) { return "<section><h4>" + b[1] + "</h4><p>" + html(c.b[b[0]]) + "</p></section>"; }).join("") + "</div>";
}
function idTable(c) {
  return '<dl class="ob-id"><div><dt>Título</dt><dd>' + esc(c.t) + "</dd></div><div><dt>Autor</dt><dd>" + (c.a ? authLinks(c) : "Desconocido") + "</dd></div><div><dt>Cronología</dt><dd>" + esc(c.f) + "</dd></div><div><dt>Estilo</dt><dd>" + esc(c.s) + "</dd></div></dl>";
}
function authLinks(c) {
  var h = esc(c.a), e = A.SEMB.filter(function (s) { return !s.obra && (norm(c.a) === norm(s.nombre) || norm(s.nombre).indexOf(norm(c.a)) === 0 || (norm(c.a).split(" ").length > 1 && norm(c.a).indexOf(norm(s.nombre)) >= 0)); })[0];
  return e ? h + ' · <a href="#a-' + e.id + '">semblanza</a>' : h;
}
function bar(v, max, lab) { var c = v >= 0.7 ? "" : v >= 0.4 ? "mid" : "low"; return "<span>" + lab + '</span><div class="bar ' + c + '"><i style="width:' + Math.round(v * 100) + '%"></i></div><span class="stats">' + num(v * max) + " / " + num(max) + "</span>"; }
function card(c, g) {
  var o = A.sById[c.id], real = { t: c.t, a: c.a || "Desconocido", f: c.f, s: c.s };
  return '<article class="res ob-res"><div class="res-h">' + A.img(o, true) + "<div><h3>" + esc(c.t) + '</h3><div class="stats">' + esc(A.temaLabel(c.tema)) + '</div><div class="stats">' + g.words + " palabras · ≈ " + Math.round(g.words / 11) + " líneas" + (g.pen < 1 ? " · respuesta breve" : "") + "</div></div>" + A.ring(g.tot, 3, "3") + "</div>" +
    '<div class="notes"><h4>a) Identificación · ' + num(g.p1) + ' / 1</h4><ul class="ob-chk">' + IDL.map(function (l) {
      var v = g.id[l[0]]; return '<li class="' + (v === 1 ? "y" : v ? "p" : "n") + '"><b>' + l[1] + "</b><span>" + (esc(g.ans[l[0]]) || "<em>en blanco</em>") + "</span><small>" + (v === 1 ? "" : (v ? "Incompleto: " : "")) + esc(real[l[0]]) + "</small></li>";
    }).join("") + "</ul>" +
    "<h4>b) Comentario formal y estilístico · " + num(g.p2) + ' / 2</h4><div class="crit">' + bar(g.r.f * g.pen, 0.9, "Análisis formal") + bar(g.r.e * g.pen, 0.5, "Estilo") + bar(g.r.x * g.pen, 0.6, "Tema y contexto") + "</div>" +
    BL.map(function (b) { var L = g.b[b[0]]; return "<p><strong>" + b[1] + ":</strong> " + L.map(function (x) { return '<span class="tag ' + (x.ok ? "ok" : "miss") + '">' + esc(x.k) + "</span>"; }).join("") + "</p>"; }).join("") + "</div>" +
    '<details open><summary>Comentario modelo</summary><div class="model">' + model(c) + "</div></details>" +
    (g.txt.trim() ? '<details><summary>Tu comentario</summary><div class="model"><p>' + esc(g.txt).replace(/\n/g, "<br>") + "</p></div></details>" : "") + "</article>";
}
var NOTE = '<p class="disclaimer">Nota orientativa: busca datos y vocabulario, no valora la redacción ni detecta errores. En verde, lo que has usado; en gris, lo que podrías añadir. No hace falta ponerlo todo para tener el máximo.</p>';
function fields(px) {
  return '<fieldset class="ob-f"><legend>a) Identificación <small>1 punto</small></legend>' + IDL.map(function (l) { return '<label for="' + px + l[0] + '">' + l[1] + '</label><input id="' + px + l[0] + '" type="text" autocomplete="off" spellcheck="false"' + (l[0] === "a" ? ' placeholder="Si no se conoce, escribe «desconocido»"' : l[0] === "f" ? ' placeholder="Fecha o siglo"' : "") + ">"; }).join("") +
    '</fieldset><label class="ob-l" for="' + px + 'x">b) Comentario formal y estilístico <small>2 puntos</small></label><p class="ob-g">Tema · técnica y materiales · composición, luz y color (o planta, soportes y cubierta) · por qué es de ese estilo · función y contexto</p><textarea id="' + px + 'x" rows="12" spellcheck="true"></textarea><div class="meter" id="' + px + 'm">0 palabras</div>';
}
function read(px) { var r = {}; IDL.forEach(function (l) { r[l[0]] = $(px + l[0]).value; }); return r; }
function meter(px) { var ta = $(px + "x"), m = $(px + "m"); function f() { var n = words(ta.value).length; m.textContent = n + " palabras · ≈ " + Math.round(n / 11) + " líneas manuscritas"; } ta.addEventListener("input", f); f(); }
function best(id) { return (store("p4best") || {})[id]; }
function saveBest(c, tot) {
  var b = store("p4best") || {}; if (!(b[c.id] >= tot)) b[c.id] = tot; store("p4best", b);
  A.stat("p4", tot >= 2.1); A.setBox("p4:" + c.id, tot >= 2.1);
}

/* ---------- Vista: comentario de obra ---------- */
var C = { t: null, sim: null, t0: 0, end: 0 };
function stop() { clearInterval(C.t); C.t = null; }
function pool() { var v = (store("p4f") || "all"); return COM.filter(function (c) { return A.inFilter(c.tema, v); }); }
function lista() {
  var v = store("p4f") || "all", L = pool(), b = store("p4best") || {}, dom = L.filter(function (c) { return b[c.id] >= 2.1; }).length, last = 0, h = "";
  L.slice().sort(function (x, y) { return x.tema - y.tema; }).forEach(function (c) {
    if (c.tema !== last) { h += (last ? "</div>" : "") + '<h3 class="ob-th">' + esc(A.temaLabel(c.tema)) + '</h3><div class="ob-g4">'; last = c.tema; }
    var o = A.sById[c.id], s = b[c.id];
    h += '<a class="ob-c" href="#comentario?id=' + c.id + '"><span class="ob-i"><img src="' + esc(o.th || o.img) + '" alt="" loading="lazy" decoding="async"></span><b>' + esc(c.t) + "</b><small>" + esc(c.a ? c.a.split(";")[0] : c.f) + "</small>" + (s != null ? '<em class="' + (s >= 2.1 ? "ok" : "") + '">' + num(s) + " / 3</em>" : "") + "</a>";
  });
  $("obBox").innerHTML = '<div class="ob-top"><a class="btn" href="#comentario?m=sim">Simulacro: elige una de dos</a><a class="btn ghost" href="#comentario?m=azar">Una al azar</a><label class="sr" for="obF">Temas</label><select id="obF">' + A.temaOptions(17) + "</select></div>" +
    '<p class="stats">' + L.length + " obras con comentario modelo · " + dom + (dom === 1 ? " dominada" : " dominadas") + "</p>" + h + "</div>";
  $("obF").value = v; $("obF").onchange = function () { store("p4f", this.value); lista(); };
}
function around(c) { var L = COM.slice().sort(function (a, b) { return a.tema - b.tema; }), i = L.indexOf(c); return [L[i - 1], L[i + 1]]; }
function nav(c) { var n = around(c); return '<p class="ob-nav"><a href="#comentario">← Todas las obras</a><span>' + (n[0] ? '<a href="#comentario?id=' + n[0].id + '" aria-label="Anterior: ' + esc(n[0].t) + '">← Anterior</a>' : "") + (n[1] ? '<a href="#comentario?id=' + n[1].id + '" aria-label="Siguiente: ' + esc(n[1].t) + '">Siguiente →</a>' : "") + "</span></p>"; }
function estudiar(c) {
  var o = A.sById[c.id], ts = (A.termsOfImg[c.id] || []);
  $("obBox").innerHTML = nav(c) + '<div class="ob-w"><figure>' + A.img(o) + "<figcaption>Toca la imagen para ampliarla</figcaption></figure><div><h3 class=\"ob-t\">" + esc(c.t) + "</h3>" + idTable(c) + model(c) +
    '<p class="row"><a class="btn" href="#comentario?id=' + c.id + '&m=esc">Comentarla sin mirar</a></p>' + (ts.length ? "<h4>Términos que puedes usar</h4><p>" + A.termChips(ts, 12) + "</p>" : "") + "</div></div>";
}
function escribir(c) {
  var o = A.sById[c.id];
  $("obBox").innerHTML = '<p class="ob-nav"><a href="#comentario">← Todas las obras</a><span><a href="#comentario?m=azar">Otra al azar</a></span></p><div class="ob-w"><figure>' + imgBlind(o) + '</figure><form id="obForm">' + fields("ob_") + '<div class="row"><button class="btn" type="submit">Corregir</button><a class="btn ghost" href="#comentario?id=' + c.id + '">Ver el modelo</a></div></form></div><div id="obRes"></div>';
  bindForm(c);
}
/* sin título ni autor en la ampliación: es un examen */
function imgBlind(o) { return '<img src="' + esc(o.img) + '" data-zoom data-full="' + esc(o.img) + '" data-cap="" alt="Obra que hay que comentar" decoding="async">'; }
function bindForm(c, cb) {
  meter("ob_");
  $("obForm").addEventListener("submit", function (ev) {
    ev.preventDefault(); var id = read("ob_"), x = $("ob_x").value;
    if (words(x).length < 8 && !id.t && !id.a) { $("obRes").innerHTML = '<p class="stats">Escribe algo antes de corregir.</p>'; return; }
    stop(); var g = grade(c, id, x); saveBest(c, g.tot); A.track("p4/" + A.bucket(g.tot / 3), "Comentario de obra");
    var h = store("p4hist") || []; h.unshift({ s: g.tot, t: c.id, d: Date.now() }); store("p4hist", h.slice(0, 30));
    $("obRes").innerHTML = card(c, g) + NOTE + '<p class="row"><a class="btn" href="#comentario?m=azar" id="obOtra">Otra obra</a><button class="btn ghost" type="button" id="obRe">Repetir esta</button></p>';
    $("obForm").classList.add("hidden"); if (cb) cb();
    $("obRe").onclick = function () { $("obRes").innerHTML = ""; $("obForm").classList.remove("hidden"); window.scrollTo(0, 0); };
    $("obRes").scrollIntoView({ block: "start", behavior: "smooth" });
  });
}
function two(L) { L = L.length > 1 ? L : COM; var a = A.pick(L), r = L.filter(function (c) { return c.tema !== a.tema; }); if (!r.length) r = L.filter(function (c) { return c !== a; }); return [a, A.pick(r)]; }
function sim() {
  if (!C.sim) C.sim = two(pool());
  $("obBox").innerHTML = '<p class="ob-nav"><a href="#comentario">← Todas las obras</a><span><button class="linkbtn" type="button" id="obRedo">Otras dos ↻</button></span></p><p class="lead">Analice una de estas dos obras. Tienes 27 minutos desde que elijas.</p><div class="ob-two">' + C.sim.map(function (c, i) { return '<figure>' + imgBlind(A.sById[c.id]) + '<button class="btn" type="button" data-i="' + i + '">Comentar la imagen ' + (i + 1) + "</button></figure>"; }).join("") + "</div>";
  $("obRedo").onclick = function () { C.sim = null; sim(); };
  [].forEach.call(document.querySelectorAll(".ob-two .btn"), function (b) { b.onclick = function () {
    var c = C.sim[+b.dataset.i]; C.sim = null; escribir(c); window.scrollTo(0, 0);
    var t = document.createElement("span"); t.className = "timer"; t.id = "obT"; document.querySelector("#obBox .ob-nav span").innerHTML = ""; document.querySelector("#obBox .ob-nav span").appendChild(t);
    run("obT", 27);
  }; });
}
function run(id, min) { stop(); var end = Date.now() + min * 6e4; function f() { var el = $(id); if (!el) return stop(); var l = end - Date.now(); el.textContent = A.fmt(l); el.className = "timer" + (l < 0 ? " over" : l < 3e5 ? " warn" : ""); } f(); C.t = setInterval(f, 1000); }
A.hooks.comentario = function (p) {
  stop(); var c = A.comById[p.id];
  if (p.m === "azar") { var L = pool(), b = store("p4best") || {}, n = L.filter(function (x) { return !(b[x.id] >= 2.1) && x !== C.last; }); C.last = A.pick(n.length ? n : L); escribir(C.last); history.replaceState(null, "", "#comentario?id=" + C.last.id + "&m=esc"); }
  else if (p.m === "sim") sim(); else if (c && p.m === "esc") escribir(c); else if (c) estudiar(c); else lista();
  $("obHead").classList.toggle("hidden", !!(c || p.m));
};

/* ============================================================
   EXAMEN COMPLETO
   ============================================================ */
var X = null, xT = null, LET = ["a", "b", "c", "d"];
function xPick(list, n, key) {
  var p = A.shuffle(list.slice()), o = [], u = {};
  p.forEach(function (e) { if (o.length < n && !u[key(e)]) { u[key(e)] = 1; o.push(e); } }); p.forEach(function (e) { if (o.length < n && o.indexOf(e) < 0) o.push(e); }); return o;
}
function xGen(v) {
  var inn = function (e) { return A.inFilter(e.tema, v); }, tm = function (e) { return e.tema; };
  var T = window.ARTE_TEMAS.filter(inn);
  X = { v: v, p1: xPick(A.imgs.filter(inn), 4, tm).map(function (e) { return e.id; }), p2: xPick(T, 2, function (e) { return e.d; }).map(function (e) { return e.id; }), p3: xPick(A.SEMB.filter(function (e) { return inn(e) && !e.compl; }), 5, tm).map(function (e) { return e.id; }), p4: xPick(COM.filter(inn), 2, tm).map(function (e) { return e.id; }), s2: null, s3: [], s4: null, a: {}, end: Date.now() + 90 * 6e4, done: false };
  A.track("examen/generado", "Examen completo"); xSave();
}
function xSave() { store("exdraft", X); }
function xIntro() {
  var d = store("exdraft"), h = store("exhist") || [];
  $("exBox").innerHTML = '<div class="ex-in"><table class="ex-tb"><tbody>' + [["1", "Cuatro términos, uno por imagen", "2"], ["2", "Un tema de dos: características, artistas y obras", "2"], ["3", "Tres artistas de cinco", "3"], ["4", "Una obra de dos: identificación y comentario", "3"]].map(function (r) { return "<tr><th>" + r[0] + "</th><td>" + r[1] + "</td><td><b>" + r[2] + "</b> puntos</td></tr>"; }).join("") + "</tbody></table>" +
    '<div class="row"><label for="exV">Temario</label><select id="exV"><option value="all">Todo (T1-T17)</option><option value="e1">1.ª evaluación (T1-T5)</option><option value="e2">2.ª evaluación (T6-T12)</option><option value="e3">3.ª evaluación (T13-T17)</option></select><button class="btn" id="exGo" type="button">Empezar un examen</button>' + (d && !d.done ? '<button class="btn ghost" id="exCont" type="button">Seguir con el que dejaste</button>' : "") + "</div>" +
    '<p class="small">Lo que escribes se guarda en este navegador. También puedes imprimirlo y hacerlo a mano.</p></div>' +
    (h.length ? '<div class="hist"><strong>Tus exámenes</strong><ul>' + h.map(function (x) { return "<li>" + esc(x.d) + " · " + num(x.s) + " / 10 · " + x.p.map(function (n, i) { return "P" + (i + 1) + " " + num(n); }).join(" · ") + "</li>"; }).join("") + "</ul></div>" : "");
  $("exGo").onclick = function () { xGen($("exV").value); xDraw(); window.scrollTo(0, 0); };
  if ($("exCont")) $("exCont").onclick = function () { X = d; X.end = Math.max(X.end, Date.now() + 6e4 * 10); xDraw(); window.scrollTo(0, 0); };
}
function val(k) { return esc(X.a[k] || ""); }
function xDraw() {
  clearInterval(xT);
  var t = X.p2.map(function (i) { return A.T2[i]; }), ar = X.p3.map(function (i) { return A.sById[i]; }), w = X.p4.map(function (i) { return A.sById[i]; });
  function ta(k, r, ph, lb) { return '<label class="sr" for="x_' + k + '">' + lb + '</label><textarea id="x_' + k + '" data-k="' + k + '" rows="' + r + '" placeholder="' + ph + '">' + val(k) + "</textarea>"; }
  $("exBox").innerHTML = '<div class="ex-bar no-print"><span class="timer" id="exT"></span><nav aria-label="Preguntas">' + [1, 2, 3, 4].map(function (n) { return '<button type="button" data-q="' + n + '">' + n + "</button>"; }).join("") + '</nav><button class="btn" id="exEnd" type="button">Entregar</button></div>' +
    '<section class="ex-q" id="exq1"><h3>1. Términos <small>2 puntos</small></h3><p>Atendiendo a las imágenes propuestas, identifique cuatro términos artísticos, uno por imagen, con una breve definición.</p><div class="ex-4">' + X.p1.map(function (id, i) { return "<div>" + imgBlind(A.sById[id]) + '<label for="x_t' + i + '">' + LET[i] + ') Término</label><input type="text" id="x_t' + i + '" data-k="t' + i + '" autocomplete="off" value="' + val("t" + i) + '">' + ta("d" + i, 3, "Definición", "Definición de la imagen " + LET[i]) + "</div>"; }).join("") + "</div></section>" +
    '<section class="ex-q" id="exq2"><h3>2. Tema <small>2 puntos</small></h3><p>Elija uno de los dos temas y explique sus principales características, artistas y obras.</p><div class="ex-op" data-s="s2">' + t.map(function (e, i) { return '<button type="button" data-v="' + i + '" aria-pressed="' + (X.s2 === i) + '">' + esc(e.t) + "</button>"; }).join("") + '</div><div class="ex-a" id="exa2">' + ta("c", 9, "Características principales (1 punto)", "Características") + ta("o", 5, "Artistas y obras (1 punto)", "Artistas y obras") + "</div></section>" +
    '<section class="ex-q" id="exq3"><h3>3. Artistas <small>3 puntos</small></h3><p>Elija tres de los cinco artistas y explique su época, características y obras. No más de diez líneas cada uno.</p><div class="ex-op" data-s="s3">' + ar.map(function (e, i) { return '<button type="button" data-v="' + i + '" aria-pressed="' + (X.s3.indexOf(i) >= 0) + '">' + esc(e.nombre) + "</button>"; }).join("") + '</div><div class="ex-a" id="exa3"></div></section>' +
    '<section class="ex-q" id="exq4"><h3>4. Obra <small>3 puntos</small></h3><p>Analice una de las dos obras: identificación (1 punto) y comentario formal y estilístico (2 puntos).</p><div class="ob-two">' + w.map(function (o, i) { return "<figure>" + imgBlind(o) + '<figcaption class="ex-op" data-s="s4"><button type="button" data-v="' + i + '" aria-pressed="' + (X.s4 === i) + '">Imagen ' + (i + 1) + "</button></figcaption></figure>"; }).join("") + '</div><div class="ex-a" id="exa4">' + fields("x4_") + "</div></section>" +
    '<div class="row no-print"><button class="btn" id="exEnd2" type="button">Entregar y corregir</button><button class="btn ghost" type="button" id="exPr">Imprimir el enunciado</button><button class="linkbtn" type="button" id="exNo">Dejarlo para luego</button></div>';
  IDL.forEach(function (l) { var i = $("x4_" + l[0]); i.dataset.k = "4" + l[0]; i.value = X.a["4" + l[0]] || ""; }); $("x4_x").dataset.k = "4x"; $("x4_x").value = X.a["4x"] || ""; meter("x4_");
  function p3() {
    $("exa3").innerHTML = X.s3.map(function (i) { var e = ar[i]; return '<label for="x_s' + i + '"><b>' + esc(e.nombre) + "</b></label><textarea id=\"x_s" + i + '" data-k="s' + i + '" rows="7" placeholder="Época, características y obras">' + val("s" + i) + "</textarea>"; }).join("");
  }
  function sync() { $("exa2").classList.toggle("hidden", X.s2 == null); $("exa4").classList.toggle("hidden", X.s4 == null); }
  p3(); sync();
  $("exBox").oninput = function (ev) { var k = ev.target.dataset && ev.target.dataset.k; if (k) { X.a[k] = ev.target.value; xSave(); } };
  [].forEach.call($("exBox").querySelectorAll(".ex-op button"), function (b) { b.onclick = function () {
    var s = b.closest(".ex-op").dataset.s, v = +b.dataset.v;
    if (s === "s3") { var i = X.s3.indexOf(v); if (i >= 0) X.s3.splice(i, 1); else if (X.s3.length < 3) X.s3.push(v); p3(); } else X[s] = v;
    [].forEach.call($("exBox").querySelectorAll('.ex-op[data-s="' + s + '"] button'), function (z) { z.setAttribute("aria-pressed", s === "s3" ? X.s3.indexOf(+z.dataset.v) >= 0 : X[s] === +z.dataset.v); });
    sync(); xSave();
  }; });
  [].forEach.call($("exBox").querySelectorAll(".ex-bar nav button"), function (b) { b.onclick = function () { $("exq" + b.dataset.q).scrollIntoView({ block: "start" }); }; });
  $("exEnd").onclick = $("exEnd2").onclick = function () {
    var f = []; if (!X.p1.some(function (_, i) { return X.a["t" + i]; })) f.push("1"); if (X.s2 == null || !X.a.c && !X.a.o) f.push("2"); if (X.s3.filter(function (i) { return X.a["s" + i]; }).length < 3) f.push("3"); if (X.s4 == null || !X.a["4x"]) f.push("4");
    if (f.length && !$("exWarn")) { var w2 = document.createElement("p"); w2.id = "exWarn"; w2.className = "ex-w"; w2.setAttribute("role", "status"); w2.textContent = "Sin terminar: pregunta " + f.join(", ") + ". Pulsa otra vez «Entregar» para corregir lo que hay."; $("exEnd2").parentNode.before(w2); w2.scrollIntoView({ block: "center" }); return; }
    xEnd();
  };
  $("exPr").onclick = function () { window.print(); };
  $("exNo").onclick = function () { xSave(); clearInterval(xT); xIntro(); window.scrollTo(0, 0); };
  function tk() { var el = $("exT"); if (!el) return clearInterval(xT); var l = X.end - Date.now(); el.textContent = A.fmt(l); el.className = "timer" + (l < 0 ? " over" : l < 6e5 ? " warn" : ""); }
  tk(); xT = setInterval(tk, 1000);
}
function xEnd() {
  clearInterval(xT); X.done = true;
  var used = 90 * 6e4 - (X.end - Date.now()), a = X.a, h1 = "", h2 = "", h3 = "", h4 = "", n = [0, 0, 0, 0];
  X.p1.forEach(function (id, i) { var e = A.sById[id], tv = a["t" + i] || "", dv = a["d" + i] || "", g = A.p1grade(e, tv, dv); n[0] += g.tot; h1 += A.p1card({ e: e, tv: tv, dv: dv, g: g }, i); });
  if (X.s2 != null) { var e2 = A.T2[X.p2[X.s2]], g2 = A.t2grade(e2, a.c || "", a.o || ""); n[1] = g2.tot; h2 = '<div class="answer"><h4>' + esc(e2.t) + "</h4>" + g2.html + "</div>"; }
  X.s3.forEach(function (i) { var e = A.sById[X.p3[i]], t = a["s" + i] || "", g = A.p3grade(e, t); n[2] += g.total; h3 += A.p3card({ e: e, ans: t, g: g }); });
  if (X.s4 != null) { var c = A.comById[X.p4[X.s4]], g4 = grade(c, { t: a["4t"] || "", a: a["4a"] || "", f: a["4f"] || "", s: a["4s"] || "" }, a["4x"] || ""); n[3] = g4.tot; saveBest(c, g4.tot); h4 = card(c, g4); }
  var tot = Math.round(n.reduce(function (x, y) { return x + y; }, 0) * 20) / 20, H = store("exhist") || [];
  H.unshift({ d: new Date().toLocaleDateString("es-ES"), s: tot, p: n }); store("exhist", H.slice(0, 10)); xSave(); A.track("examen/entregado", "Examen entregado");
  var none = '<p class="stats">Sin responder.</p>', M = [2, 2, 3, 3], TT = ["Términos", "Tema", "Artistas", "Obra"], lo = 0; n.forEach(function (v, i) { if (v / M[i] < n[lo] / M[lo]) lo = i; });
  var go = ["#test", "#temas", "#semblanzas", "#comentario"];
  $("exBox").innerHTML = '<div class="ex-tot"><div class="ex-n"><b>' + num(tot) + "</b><span>/ 10</span></div><ul>" + n.map(function (v, i) { return "<li><span>" + (i + 1) + ". " + TT[i] + '</span><i class="ex-b"><u style="width:' + Math.round(100 * v / M[i]) + '%"></u></i><b>' + num(v) + " / " + M[i] + "</b></li>"; }).join("") + '</ul><p>Tiempo: ' + A.fmt(used) + ". " + (n[lo] / M[lo] < 0.8 ? 'Donde más puedes ganar: <a href="' + go[lo] + '">' + TT[lo].toLowerCase() + "</a>." : "") + '</p><div class="row no-print"><button class="btn" type="button" id="exNew">Otro examen</button><button class="btn ghost" type="button" onclick="window.print()">Imprimir la corrección</button></div></div>' +
    '<section class="ex-q"><h3>1. Términos</h3>' + h1 + '</section><section class="ex-q"><h3>2. Tema</h3>' + (h2 || none) + '</section><section class="ex-q"><h3>3. Artistas</h3>' + (h3 || none) + '</section><section class="ex-q"><h3>4. Obra</h3>' + (h4 || none) + "</section>" + NOTE;
  $("exNew").onclick = function () { xIntro(); window.scrollTo(0, 0); }; window.scrollTo(0, 0);
}
A.hooks.examen = function () { if (X && !X.done && $("exT")) return; xIntro(); };

/* ---------- Portada: progreso por preguntas ---------- */
var _ini = A.hooks.inicio;
A.hooks.inicio = function (p) {
  if (_ini) _ini(p); var box = $("ptsBox"); if (!box) return;
  var bx = A.boxAll(), b4 = store("p4best") || {}, cnt = function (f) { return Object.keys(bx).filter(function (k) { return bx[k] >= 3 && f(k); }).length; };
  var tg = {}; Object.keys(bx).forEach(function (k) { if (bx[k] >= 3 && /^(rt|rd|m2|m3):/.test(k)) tg[k.split(":")[1]] = 1; });
  var d = [[Object.keys(tg).length, A.GLOS.length, "términos"], [cnt(function (k) { return k.indexOf("t2:") === 0; }), window.ARTE_TEMAS.length, "temas"], [cnt(function (k) { return k.indexOf("r:") === 0; }), A.SEMB.length, "artistas"], [COM.filter(function (c) { return b4[c.id] >= 2.1; }).length, COM.length, "obras"]];
  [].forEach.call(box.querySelectorAll(".pt-b"), function (el, i) { var x = d[i]; el.innerHTML = '<span class="ex-b"><u style="width:' + (100 * x[0] / x[1]) + '%"></u></span><small>' + x[0] + " de " + x[1] + " " + x[2] + " dominad" + (i === 1 || i === 2 || i === 0 ? "os" : "as") + "</small>"; });
};
A.p4grade = grade;
})();

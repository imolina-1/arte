/* Historia del Arte — Pregunta 2: características generales por estilo y disciplina */
(function () {
"use strict";
var A = window.ARTE, esc = A.esc, norm = A.norm, $ = A.$, store = A.store;
var T = window.ARTE_TEMAS || [];
A.T2 = {}; T.forEach(function (e) { A.T2[e.id] = e; });
var DISC = { A: "Arquitectura", E: "Escultura", P: "Pintura", G: "General" };
var ST = { mode: "est", sim: null, tar: null, timer: null };

function artName(x) { return x.id ? (A.sById[x.id] ? A.sById[x.id].nombre : x.id) : x.n; }
function artChip(x) {
  if (x.id && A.sById[x.id]) return '<a class="semchip" href="#a-' + x.id + '">' + esc(A.sById[x.id].nombre) + "</a>";
  return '<span class="semchip plain">' + esc(artName(x)) + "</span>";
}
function filtered() {
  var t = $("t2Tema").value, d = $("t2Disc").value;
  return T.filter(function (e) { return A.inFilter(e.tema, t) && (d === "all" || e.d === d); });
}
function termChips(e) { return e.k.length ? '<p class="t2-k">' + A.termChips(e.k, 14) + "</p>" : ""; }
function obrasList(e) { return e.o.length ? '<ul class="t2-o">' + e.o.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul>" : ""; }
function badges(e) { return A.pauBadge ? A.pauBadge(e.id) : ""; }

/* ---------- Estudiar ---------- */
function estudio() {
  var list = filtered(), id = A.params.id, out = "", last = 0;
  if (!list.length) { $("t2Box").innerHTML = '<p class="lead">No hay fichas para ese filtro.</p>'; return; }
  list.forEach(function (e) {
    if (e.tema !== last) { out += (last ? "</div></section>" : "") + '<section class="tmt" id="tema' + e.tema + '" style="' + A.tsty(e.tema) + '"><div class="tmi">' + (A.lam(e.tema) ? "<figure><a href=\"#esquema?t=" + e.tema + '" tabindex="-1" aria-hidden="true">' + A.lam(e.tema) + "</a><figcaption>" + A.pie(e.tema) + "</figcaption></figure>" : "") + "<h2><span>Tema " + e.tema + "</span> " + esc(A.temaName[e.tema]) + '</h2><a class="lk" href="#esquema?t=' + e.tema + '">Hoja de repaso</a></div><div class="t2-l">'; last = e.tema; }
    var st = A.boxOf("t2:" + e.id), opn = id === e.id ? " open" : "";
    out += '<details class="t2-d" id="t2-' + e.id + '"' + opn + "><summary><span class=\"t2-dn\">" + esc(DISC[e.d]) + "</span><b>" + esc(e.t) + "</b><small>" + esc(e.cr) + "</small>" + badges(e) +
      (st >= 3 ? '<em class="t2-ok" title="La dominas">✓</em>' : "") + "</summary><div class=\"t2-body\">" +
      '<h4>Características generales</h4><ol class="t2-c">' + e.c.map(function (c) { return "<li>" + esc(c[0]) + "</li>"; }).join("") + "</ol>" +
      (e.a.length ? "<h4>Artistas</h4><p>" + e.a.map(artChip).join("") + "</p>" : "") +
      (e.o.length ? "<h4>Obras</h4>" + obrasList(e) : "") +
      (e.k.length ? "<h4>Términos</h4>" + termChips(e) : "") +
      '<p class="t2-act"><a class="btn ghost" href="#temas?m=tar&id=' + e.id + '">Repasar con tarjeta</a> <a class="btn ghost" href="#temas?m=sim&id=' + e.id + '">Escribirlo (simulacro)</a></p></div></details>';
  });
  $("t2Box").innerHTML = out + "</div></section>"; $("v-temas").style.cssText = A.tsty(list[0].tema);
  var tq = A.params.t; if (tq && !id) { var ts = document.getElementById("tema" + tq); if (ts) setTimeout(function () { ts.scrollIntoView({ block: "start" }); }, 60); }
  if (id) { var el = document.getElementById("t2-" + id); if (el) setTimeout(function () { el.scrollIntoView({ block: "start" }); }, 30); }
}

/* ---------- Tarjetas ---------- */
function nextCard(avoid) {
  var list = filtered(); if (!list.length) { ST.tar = null; return; }
  var forced = A.params.id && A.T2[A.params.id] && !ST.forcedDone ? A.T2[A.params.id] : null;
  if (forced) { ST.forcedDone = true; ST.tar = forced; } else ST.tar = A.weightedPick(list, function (e) { return "t2:" + e.id; }, avoid);
}
function tarjeta() {
  var e = ST.tar, list = filtered();
  if (!e) { $("t2Box").innerHTML = '<p class="lead">No hay fichas para ese filtro.</p>'; return; }
  var dom = A.mastered(list, function (x) { return "t2:" + x.id; });
  $("t2Box").innerHTML = '<p class="stats" role="status">Dominadas: ' + dom + " de " + list.length + '</p><div class="rp-card t2-card" id="t2Card" tabindex="-1"><p class="k">' + esc(DISC[e.d]) + ", " + esc(A.temaLabel(e.tema)) + "</p><h3>" + esc(e.t) + "</h3><p class=\"t2-q\">Di sus características generales, los artistas y las obras principales.</p>" +
    '<div class="t2-back hidden" id="t2Back"><h4>Características</h4><ol class="t2-c">' + e.c.map(function (c) { return "<li>" + esc(c[0]) + "</li>"; }).join("") + "</ol>" +
    (e.a.length ? "<h4>Artistas</h4><p>" + e.a.map(artChip).join("") + "</p>" : "") + (e.o.length ? "<h4>Obras</h4>" + obrasList(e) : "") + "</div></div>" +
    '<div class="row rp-act"><button class="btn" id="t2Flip" type="button">Girar la tarjeta</button><div id="t2Rate" class="row hidden"><button class="btn ghost" id="t2No" type="button">No me la sabía (1)</button><button class="btn" id="t2Yes" type="button">Me la sabía (2)</button></div></div>';
  $("t2Flip").onclick = flip; $("t2No").onclick = function () { rate(false); }; $("t2Yes").onclick = function () { rate(true); };
}
function flip() { $("t2Back").classList.remove("hidden"); $("t2Flip").classList.add("hidden"); $("t2Rate").classList.remove("hidden"); $("t2Yes").focus(); }
function rate(ok) { var e = ST.tar; A.setBox("t2:" + e.id, ok); A.stat("t2", ok); nextCard(e); tarjeta(); var c = $("t2Card"); if (c) c.focus(); }

/* ---------- Simulacro (pregunta 2: elegir 1 de 2) ---------- */
function twoOptions() {
  var list = filtered(), a;
  if (list.length < 2) list = T;
  a = A.params.id && A.T2[A.params.id] && !ST.forcedSim ? A.T2[A.params.id] : A.pick(list); ST.forcedSim = true;
  var rest = list.filter(function (e) { return e.id !== a.id && e.d !== a.d; }); if (!rest.length) rest = list.filter(function (e) { return e.id !== a.id; });
  return A.shuffle([a, A.pick(rest)]);
}
function simulacro() {
  if (!ST.sim) ST.sim = { opts: twoOptions(), pick: null, t0: 0 };
  var s = ST.sim;
  if (!s.pick) {
    $("t2Box").innerHTML = '<div class="jg-card"><h3>Elige uno</h3><div class="t2-opts">' +
      s.opts.map(function (e, i) { return '<button class="t2-opt" type="button" data-i="' + i + '"><b>' + esc(e.t) + "</b><small>" + esc(e.cr) + '</small></button>'; }).join("") + '</div><p><button class="linkbtn" id="t2Redo" type="button">Otros dos temas</button></p></div>';
    Array.prototype.forEach.call(document.querySelectorAll(".t2-opt"), function (b) { b.onclick = function () { s.pick = s.opts[+b.dataset.i]; s.t0 = Date.now(); simulacro(); }; });
    $("t2Redo").onclick = function () { ST.sim = null; simulacro(); };
    return;
  }
  var e = s.pick;
  $("t2Box").innerHTML = '<div class="jg-card"><p class="k">' + esc(A.temaLabel(e.tema)) + '</p><h3>' + esc(e.t) + '</h3>' +
    '<label for="t2A"><b>1. Características generales (1 punto)</b></label><textarea id="t2A" rows="9" placeholder="Contexto, rasgos, materiales y técnicas, temas…"></textarea>' +
    '<label for="t2B"><b>2. Artistas y obras (1 punto)</b></label><textarea id="t2B" rows="5" placeholder="Artistas más importantes y obras que los representan…"></textarea>' +
    '<div class="row"><button class="btn" id="t2Go" type="button">Corregir</button><button class="linkbtn" id="t2Back2" type="button">Cambiar de tema</button><span class="stats" id="t2Clock" role="timer"></span></div><div id="t2Res"></div></div>';
  clock();
  $("t2Go").onclick = corregir;
  $("t2Back2").onclick = function () { ST.sim = null; clearInterval(ST.timer); simulacro(); };
}
function clock() {
  clearInterval(ST.timer);
  ST.timer = setInterval(function () { var el = $("t2Clock"); if (!el || !ST.sim || !ST.sim.t0 || ST.sim.done) return clearInterval(ST.timer); el.textContent = "Tiempo recomendado: 22 min, llevas " + A.fmt(Date.now() - ST.sim.t0); }, 1000);
}
var STOP = { de: 1, la: 1, del: 1, los: 1, las: 1, van: 1, von: 1, el: 1, y: 1, san: 1, fray: 1 };
function nameHit(name, txt) {
  var n = norm(name); if (txt.indexOf(n) >= 0) return true;
  return n.split(" ").some(function (w) { return w.length >= 6 && !STOP[w] && txt.indexOf(w) >= 0; }) || (function () { var p = n.split(" "), l = p[p.length - 1]; return l.length >= 4 && !STOP[l] && txt.indexOf(l) >= 0; })();
}
function obraHit(o, txt) {
  var b = norm(o.replace(/\s*\(.*?\)\s*/g, " ")); if (!b) return false;
  if (txt.indexOf(b) >= 0) return true;
  var w = b.split(" ").filter(function (x) { return x.length >= 4 && !STOP[x]; });
  if (w.length < 2) return w.length === 1 && txt.indexOf(w[0]) >= 0;
  return w.filter(function (x) { return txt.indexOf(x) >= 0; }).length >= Math.ceil(w.length * 0.6);
}
function t2grade(e, ta, tb) {
  var a = norm(ta), b = norm(tb);
  var got = e.c.map(function (c) { return c[1].some(function (k) { return a.indexOf(norm(k)) >= 0; }); });
  var nGot = got.filter(Boolean).length, need = Math.ceil(e.c.length * 0.7), n1 = Math.min(1, nGot / need);
  var arts = e.a.map(function (x) { return { x: x, ok: nameHit(artName(x), b + " " + a) }; }), nA = arts.filter(function (r) { return r.ok; }).length;
  var obs = e.o.map(function (o) { return { o: o, ok: obraHit(o, b + " " + a) }; }), nO = obs.filter(function (r) { return r.ok; }).length;
  var mA = Math.min(2, e.a.length), mO = Math.min(mA ? 2 : 3, e.o.length), wA = mA ? (mO ? 0.6 : 1) : 0;   // hay fichas con un solo artista o sin nombres conocidos
  var n2 = (mA ? wA * Math.min(nA, mA) / mA : 0) + (mO ? (1 - wA) * Math.min(nO, mO) / mO : 0);
  var tot = n1 + n2;
  return { tot: tot, html: '<p class="t2-nota"><b>' + A.num(tot) + " / 2</b> características " + A.num(n1) + ", artistas y obras " + A.num(n2) + "</p>" +
    "<h4>Características (" + nGot + " de " + e.c.length + ")</h4><ul class=\"t2-r\">" + e.c.map(function (c, i) { return '<li class="' + (got[i] ? "y" : "n") + '"><span aria-hidden="true">' + (got[i] ? "✓" : "✗") + "</span> " + esc(c[0]) + "</li>"; }).join("") + "</ul>" +
    (arts.length ? "<h4>Artistas</h4><p>" + arts.map(function (r) { return '<span class="t2-t ' + (r.ok ? "y" : "n") + '">' + (r.ok ? "✓ " : "") + esc(artName(r.x)) + "</span>"; }).join("") + "</p>" : "") +
    "<h4>Obras</h4><p>" + obs.map(function (r) { return '<span class="t2-t ' + (r.ok ? "y" : "n") + '">' + (r.ok ? "✓ " : "") + esc(r.o) + "</span>"; }).join("") + "</p>" };
}
A.t2grade = t2grade;
function corregir() {
  var s = ST.sim, e = s.pick, ta = $("t2A").value, tb = $("t2B").value;
  if (norm(ta).length < 40 && norm(tb).length < 10) { $("t2Res").innerHTML = '<p class="stats">Escribe algo más antes de corregir.</p>'; return; }
  clearInterval(ST.timer); s.done = true;
  var g = t2grade(e, ta, tb), tot = g.tot;
  A.stat("t2sim", tot >= 1); A.track("t2/sim", "Simulacro P2");
  var h = store("p2hist") || []; h.unshift({ s: tot, t: e.id, d: Date.now() }); store("p2hist", h.slice(0, 30));
  $("t2Res").innerHTML = '<div class="answer"><p class="k">Nota orientativa</p>' + g.html +
    '<p class="disclaimer">Nota orientativa: busca ideas y nombres. No juzga la redacción.</p>' +
    '<p class="row"><button class="btn" id="t2Again" type="button">Otro tema</button><a class="btn ghost" href="#temas?id=' + e.id + '">Ver la ficha</a></p></div>';
  $("t2Again").onclick = function () { ST.sim = null; simulacro(); window.scrollTo(0, 0); };
  $("t2Res").scrollIntoView({ block: "nearest" });
}

/* ---------- Vista ---------- */
function setMode(m) {
  ST.mode = m; clearInterval(ST.timer);
  Array.prototype.forEach.call(document.querySelectorAll("#t2Tabs button"), function (b) { var on = b.dataset.m === m; b.setAttribute("aria-pressed", on); b.classList.toggle("on", on); });
  if (m === "est") estudio(); else if (m === "tar") { nextCard(); tarjeta(); } else simulacro();
  $("t2Sub").textContent = m === "est" ? "Una ficha por estilo y disciplina: características, artistas, obras y términos." : (m === "tar" ? "Gira la tarjeta y marca si te la sabías. Lo que fallas vuelve antes." : "Elige uno de dos temas y escríbelo como en el examen. Corrección orientativa.");
}
function initTemas() {
  $("t2Tema").innerHTML = A.temaOptions(18); $("t2Tema").onchange = function () { ST.sim = null; setMode(ST.mode); };
  $("t2Disc").onchange = function () { ST.sim = null; setMode(ST.mode); };
  Array.prototype.forEach.call(document.querySelectorAll("#t2Tabs button"), function (b) { b.onclick = function () { ST.sim = null; location.hash = "#temas?m=" + b.dataset.m; }; });
  document.addEventListener("keydown", function (ev) {
    if (ST.mode !== "tar" || $("v-temas").classList.contains("hidden") || /^(TEXTAREA|INPUT|SELECT)$/.test((ev.target.tagName || ""))) return;
    if (ev.key === " " && !$("t2Flip").classList.contains("hidden")) { ev.preventDefault(); flip(); }
    else if (ev.key === "1" && !$("t2Rate").classList.contains("hidden")) rate(false);
    else if (ev.key === "2" && !$("t2Rate").classList.contains("hidden")) rate(true);
  });
}
A.hooks.temas = function (p) {
  var m = { est: 1, tar: 1, sim: 1 }[p.m] ? p.m : "est";
  if (p.t) $("t2Tema").value = p.t;
  ST.forcedDone = false; ST.forcedSim = false; ST.sim = null;
  if (p.id && A.T2[p.id]) { $("t2Tema").value = "all"; $("t2Disc").value = "all"; }
  setMode(m);
};
A.inits.push(initTemas);
})();

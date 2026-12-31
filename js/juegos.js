/* Historia del Arte — juegos rápidos: detalle de obra, ¿Quién soy?, ordena la cronología y reconoce el estilo */
(function () {
"use strict";
var A = window.ARTE, esc = A.esc, norm = A.norm, $ = A.$, store = A.store;
var N = 5, ST = null;
var GAMES = {
  detalle: { n: "Detalle de obra", d: "Un recorte ampliado de una obra: ¿de cuál es?", ic: "🔍" },
  quien: { n: "¿Quién soy?", d: "Una semblanza sin nombre: adivina al artista.", ic: "🎭" },
  orden: { n: "Ordena la cronología", d: "Cinco artistas desordenados: del más antiguo al más reciente.", ic: "⏳" },
  estilo: { n: "¿De qué estilo es?", d: "Una característica y cuatro estilos: ¿a cuál corresponde?", ic: "🏛️" }
};
var ORDER = ["detalle", "quien", "orden", "estilo"];
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function sample(a, n) { return A.shuffle(a.slice()).slice(0, n); }
function best() { return store("jg_best") || {}; }
function setBest(k, s) { var b = best(); if (s > (b[k] || 0)) { b[k] = s; store("jg_best", b); } }

/* ---------- generadores de preguntas ---------- */
function distract(list, good, key, n, nearTema, clash) {
  var seen = {}; seen[key(good)] = 1; clash = clash || function () { return false; };
  var near = A.shuffle(list.filter(function (e) { return e !== good && Math.abs((+e.tema || 0) - (+good.tema || 0)) <= (nearTema || 1); })), out = [];
  near.concat(A.shuffle(list.slice())).forEach(function (e) {
    var k = key(e); if (out.length >= n || seen[k] || clash(good, e) || out.some(function (o) { return clash(o, e); })) return; seen[k] = 1; out.push(e);
  });
  return out;
}
function qDetalle() {
  var pool = A.imgs.filter(function (e) { return e.pie && e.img && e.u !== false; }), e = pick(pool);
  var opts = A.shuffle([e].concat(distract(pool, e, function (x) { return x.pie; }, 3, 1, A.sameWork)));
  var zoom = 170 + Math.floor(Math.random() * 60), px = 25 + Math.floor(Math.random() * 50), py = 25 + Math.floor(Math.random() * 50);
  return {
    tag: "Detalle de obra", prompt: "¿De qué obra es este detalle?", key: e.id, kind: "detalle",
    media: '<div class="jg-crop" role="img" aria-label="Recorte ampliado de una obra" style="background-image:url(\'' + e.img + '\');background-size:' + zoom + '%;background-position:' + px + '% ' + py + '%"></div>',
    opts: opts.map(function (o) { return { t: o.pie, ok: o === e }; }),
    why: function () { return "<p><strong>" + esc(e.pie) + "</strong>" + (e.nombre ? ", " + esc(e.nombre) : "") + ".</p>" + '<p class="jg-full">' + A.img(e, true) + "</p>"; }
  };
}
var MAPA = { a: "[aáàäâ]", e: "[eéèëê]", i: "[iíìïî]", o: "[oóòöô]", u: "[uúùüû]", n: "[nñ]", c: "[cç]" };
function maskRe(nombre) {
  var toks = norm(nombre).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4; });
  if (!toks.length) return null;
  return new RegExp("(" + toks.map(function (w) { return w.replace(/[aeiounc]/g, function (c) { return MAPA[c]; }); }).join("|") + ")", "gi");
}
function snippet(e) {
  var t = (e.texto || "").replace(/\*\*/g, "").replace(/\*/g, ""), re = maskRe(e.nombre);
  if (re) t = t.replace(re, "···");
  t = t.replace(/^\s*Época\.\s*/, "").replace(/\s*(Época|Características|Obras|Términos)\.\s+/g, " ");
  var cut = t.slice(0, 430), i = cut.lastIndexOf(". ");
  return i > 160 ? cut.slice(0, i + 1) : cut;
}
function qQuien() {
  var pool = A.SEMB.filter(function (e) { return !e.compl && e.texto; }), e = pick(pool);
  var opts = A.shuffle([e].concat(distract(pool, e, function (x) { return x.id; }, 3, 0, function (a, b) { return A.nameClash(a.nombre || "", b.nombre || ""); })));
  var seg = (e.cab || "").split(" · "), style = seg[seg.length - 1];
  return {
    tag: "¿Quién soy?", prompt: "Esta semblanza no lleva nombre. ¿De quién es?", key: e.id, kind: "quien",
    media: '<blockquote class="jg-txt">' + esc(snippet(e)) + "</blockquote>" + (style ? '<p class="stats">Pista: ' + esc(style) + "</p>" : ""),
    opts: opts.map(function (o) { return { t: o.nombre, ok: o === e }; }),
    why: function () { return "<p><strong>" + esc(e.nombre) + "</strong> " + esc(e.yl || "") + ', <a href="#a-' + e.id + '">Leer su semblanza</a></p>'; }
  };
}
function qOrden() {
  var pool = A.SEMB.filter(function (e) { return !e.compl && typeof e.y0 === "number"; }), set = null, tries = 0;
  while (!set && tries++ < 60) {
    var c = sample(pool, N).sort(function (a, b) { return a.y0 - b.y0; }), okk = true;
    for (var i = 1; i < c.length; i++) if (c[i].y0 - c[i - 1].y0 < 18) okk = false;
    if (okk) set = c;
  }
  if (!set) set = sample(pool, N).sort(function (a, b) { return a.y0 - b.y0; });
  return { type: "orden", tag: "Cronología", prompt: "Pulsa los artistas del más antiguo al más reciente.", key: set[0].id, kind: "orden", right: set, shown: A.shuffle(set.slice()) };
}
function qEstilo() {
  var T = window.ARTE_TEMAS || [], e = pick(T), p = pick(e.c);
  var kw = p[1].map(norm), same = T.filter(function (x) { return x.d === e.d; }), pool = same.length >= 5 ? same : T;
  pool = pool.filter(function (x) {                  // un estilo que comparte palabras clave con la característica también podría ser válido: se descarta
    return x === e || !x.c.some(function (c) { return c[1].some(function (k) { return kw.indexOf(norm(k)) >= 0; }); });
  });
  if (pool.length < 4) pool = T;
  var opts = A.shuffle([e].concat(distract(pool, e, function (x) { return x.t; }, 3, 3, function (a, b) { return A.clash(a.t, b.t); })));
  return {
    tag: "Estilo", prompt: "¿A qué estilo corresponde esta característica?", key: "t2:" + e.id, kind: "estilo",
    media: '<blockquote class="jg-txt">' + esc(p[0].split(" @@ ")[0]) + "</blockquote>",
    opts: opts.map(function (o) { return { t: o.t, ok: o === e }; }),
    why: function () { return "<p><strong>" + esc(e.t) + "</strong> " + esc(e.cr) + ', <a href="#temas?id=' + e.id + '">Ver la ficha</a></p>'; }
  };
}
var MAKE = { detalle: qDetalle, quien: qQuien, orden: qOrden, estilo: qEstilo };

/* ---------- pantallas ---------- */
function menu() {
  var b = best();
  /* cada juego enseña una muestra de sí mismo, distinta cada vez */
  var o = pick(A.OBRAS.filter(function (x) { return x.img; })), q = pick(A.SEMB.filter(function (e) { return !e.compl && e.ret; })), T = pick(pick(window.ARTE_TEMAS || []).c)[0].split(" @@ ")[0];
  var y = sample(A.SEMB.filter(function (e) { return !e.compl && typeof e.y0 === "number" && e.nombre.length < 26; }), 4);
  function im(s) { return '<img src="' + esc(s) + '" alt="" loading="lazy" decoding="async">'; }
  var MU = { detalle: '<span class="jv zm" style="--z:' + Math.round(25 + Math.random() * 50) + "% " + Math.round(25 + Math.random() * 45) + '%">' + im(o.img) + "</span>", quien: '<span class="jv bl">' + im(q.ret) + "<u>?</u></span>", orden: '<span class="jv od">' + y.map(function (e) { return "<i>" + esc(e.nombre) + "</i>"; }).join("") + "</span>", estilo: '<span class="jv tx"><i>' + esc(T.slice(0, 220)) + "</i></span>" };
  $("jgBox").innerHTML = '<ul class="jgs dos2">' + ORDER.map(function (k) {
    var g = GAMES[k], mx = (k === "orden" ? 3 : N) * 10;
    return '<li><button class="jg-g" type="button" data-k="' + k + '">' + MU[k] + "<b>" + esc(g.n) + "</b><span>" + esc(g.d) + "</span>" + (b[k] ? "<em>Tu mejor marca, " + b[k] + " de " + mx + "</em>" : "") + "</button></li>";
  }).join("") + "</ul>";
  Array.prototype.forEach.call(document.querySelectorAll(".jg-g"), function (x) { x.onclick = function () { start(x.dataset.k); }; });
}
function start(k) {
  var n = k === "orden" ? 3 : N, qs = [], tries = 0;
  while (qs.length < n && tries++ < 40) {
    var q = MAKE[k](); if (!q || (q.key && qs.some(function (x) { return x.key === q.key; }))) continue; qs.push(q);
  }
  ST = { k: k, qs: qs, i: 0, pts: 0, done: false, picked: [] };
  A.track("juego/" + k, "Juego: " + GAMES[k].n); draw();
}
function head() {
  var g = GAMES[ST.k];
  return '<div class="jg-head"><button class="linkbtn" id="jgExit" type="button">Partidas</button><span class="stats" role="status">' + esc(g.n) + ", " + Math.min(ST.i + 1, ST.qs.length) + " / " + ST.qs.length + ", " + ST.pts + " puntos</span></div>" +
    '<div class="rp-prog" aria-hidden="true"><div style="width:' + Math.round(100 * ST.i / ST.qs.length) + '%"></div></div>';
}
function draw() {
  if (ST.i >= ST.qs.length) return end();
  var q = ST.qs[ST.i]; ST.done = false; ST.picked = [];
  var h = head() + '<div class="card jg-q"><p class="k">' + esc(q.tag) + "</p><h3>" + esc(q.prompt) + "</h3>";
  if (q.type === "orden") {
    h += '<div class="jg-ord" id="jgOrd">' + q.shown.map(function (e) { return '<button type="button" class="opt" data-id="' + esc(e.id) + '"><span class="jg-n"></span>' + esc(e.nombre) + "</button>"; }).join("") + '</div><div class="row"><button class="btn ghost" id="jgUndo" type="button">Deshacer</button></div><div id="jgFb"></div></div>';
    $("jgBox").innerHTML = h; wireExit();
    Array.prototype.forEach.call(document.querySelectorAll("#jgOrd .opt"), function (b) { b.onclick = function () { ordPick(b); }; });
    $("jgUndo").onclick = ordUndo; return;
  }
  h += q.media + '<div class="opts jg-opts" id="jgOpts" role="group" aria-label="Respuestas">' + q.opts.map(function (o, i) { return '<button type="button" class="opt" data-i="' + i + '"><b class="jg-k">' + (i + 1) + "</b> " + esc(o.t) + "</button>"; }).join("") + '</div><div id="jgFb"></div></div>';
  $("jgBox").innerHTML = h; wireExit();
  Array.prototype.forEach.call(document.querySelectorAll("#jgOpts .opt"), function (b) { b.onclick = function () { answer(+b.dataset.i, b); }; });
}
function wireExit() { var x = $("jgExit"); if (x) x.onclick = function () { ST = null; menu(); }; }
function finish(q, ok, extra) {
  ST.done = true; if (ok) ST.pts += 10;
  A.stat("juego_" + q.kind, ok); A.setBox(q.key, ok);
  var last = ST.i + 1 >= ST.qs.length;
  $("jgFb").innerHTML = '<div class="fb' + (ok ? "" : " bad") + '"><p><strong>' + (ok ? "Correcto" : "No era esa") + ".</strong></p>" + extra + '</div><div class="row"><button class="btn" id="jgNext" type="button">' + (last ? "Ver resultado" : "Siguiente") + "</button></div>";
  $("jgNext").onclick = function () { ST.i++; draw(); window.scrollTo({ top: 0 }); }; $("jgNext").focus();
}
function answer(i, btn) {
  if (ST.done) return; var q = ST.qs[ST.i], ok = q.opts[i].ok;
  Array.prototype.forEach.call(document.querySelectorAll("#jgOpts .opt"), function (b, j) { b.disabled = true; if (q.opts[j].ok) b.classList.add("right"); else if (b === btn) b.classList.add("wrong"); });
  finish(q, ok, q.why());
}
function ordPick(b) {
  if (ST.done || b.dataset.p) return; ST.picked.push(b.dataset.id); b.dataset.p = ST.picked.length; b.classList.add("sel"); b.querySelector(".jg-n").textContent = ST.picked.length + ". ";
  if (ST.picked.length === ST.qs[ST.i].right.length) ordCheck();
}
function ordUndo() {
  if (ST.done || !ST.picked.length) return; var id = ST.picked.pop(), b = document.querySelector('#jgOrd [data-id="' + id + '"]');
  b.removeAttribute("data-p"); b.classList.remove("sel"); b.querySelector(".jg-n").textContent = "";
}
function ordCheck() {
  var q = ST.qs[ST.i], ok = q.right.every(function (e, i) { return e.id === ST.picked[i]; });
  Array.prototype.forEach.call(document.querySelectorAll("#jgOrd .opt"), function (b) { b.disabled = true; });
  finish(q, ok, "<p>Orden correcto:</p><ol class=\"jg-sol\">" + q.right.map(function (e) { return '<li><a href="#a-' + e.id + '">' + esc(e.nombre) + "</a>, " + esc(e.yl || "") + "</li>"; }).join("") + "</ol>");
}
function end() {
  var k = ST.k, mx = ST.qs.length * 10, pct = ST.pts / mx; setBest(k, ST.pts);
  var msg = pct >= 0.8 ? "Muy buena partida." : (pct >= 0.5 ? "Vas bien." : "Repasa y vuelve a probar.");
  $("jgBox").innerHTML = '<div class="card jg-end"><p class="k">' + esc(GAMES[k].n) + '</p><h3>' + ST.pts + " / " + mx + "</h3><p>" + msg + '</p><div class="row"><button class="btn" id="jgAgain" type="button">Otra partida</button><button class="btn ghost" id="jgMenu" type="button">Otros juegos</button></div></div>';
  if (pct >= 0.8 && A.fx && A.fx.confetti) A.fx.confetti(document.body);
  $("jgAgain").onclick = function () { start(k); }; $("jgMenu").onclick = function () { ST = null; menu(); };
}
document.addEventListener("keydown", function (ev) {
  if (!ST || ST.done || $("v-juegos").classList.contains("hidden") || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  var q = ST.qs[ST.i]; if (!q || q.type === "orden") return;
  if (/^[1-4]$/.test(ev.key)) { var b = document.querySelectorAll("#jgOpts .opt")[+ev.key - 1]; if (b) { ev.preventDefault(); b.click(); } }
});
document.addEventListener("keydown", function (ev) {
  if (!ST || !ST.done || $("v-juegos").classList.contains("hidden") || ev.key !== "Enter") return;
  var n = $("jgNext"); if (n && document.activeElement !== n) { ev.preventDefault(); n.click(); }
});
A.hooks.juegos = function (p) {
  if (p.g && GAMES[p.g]) { start(p.g); return; }
  ST = null; menu();
};
})();

/* Historia del Arte — juego: experiencia, racha, sesión diaria, estadísticas, álbum de cromos y clasificación anónima.
   Todo se guarda en el navegador del alumno (arte_g). Lo único que sale es, solo si el alumno lo decide, una fila anónima
   (identificador aleatorio + cifras) en la clasificación. */
(function () {
"use strict";
var A = window.ARTE, esc = A.esc, $ = A.$;
var LB_URL = "https://historiapau.pages.dev/api/lb?b=arte";
var AL_XP = 30, HOY_N = 8, HOY_XP = 25, HOY_FIC = 5, HOY_TEMA = 5;
/* polvo: cada cromo repetido da polvo según su rareza; se gasta en la forja */
var DUST = { 1: 5, 2: 20, 3: 60 }, COST = { 1: 30, 2: 100, 3: 300 }, FORJA = { elegir: COST, azar: { 1: 20, 2: 70, 3: 200 }, sobre: 80 };
var PASS_XP = 40, PASS_N = 25, RARN = ["", "común", "rara", "legendaria"], MESES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" ");
var SEASONS = [{ id: 1, ini: "2026-11-30", fin: "2027-01-31" }, { id: 2, ini: "2027-02-01", fin: "2027-03-31" }, { id: 3, ini: "2027-04-01", fin: "2027-05-31" }];

/* ---------- tiempo ---------- */
function dayNum(t) { var d = new Date(t || Date.now()); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
function dayKey(n) { var d = new Date(n * 864e5); return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0"); }
function todayKey() { return dayKey(dayNum()); }
function nf(x) { return (x || 0).toLocaleString("es-ES"); }
function fmtMin(m) { m = Math.round(m); return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") + " min"; }

/* ---------- estado ---------- */
var G = (function () {
  var g = A.store("arte_g"); if (!g || typeof g !== "object") g = {};
  g.xp = +g.xp || 0;
  ["act", "sec", "bt", "snap", "day", "vis", "hoy", "lb"].forEach(function (k) { if (!g[k] || typeof g[k] !== "object") g[k] = {}; });
  var a = g.album; if (!a || typeof a !== "object") a = g.album = {};
  if (!a.own || typeof a.own !== "object") a.own = {};
  a.opened = +a.opened || 0; a.bonus = a.bonus == null ? 1 : +a.bonus; a.day = a.day || ""; a.dust = +a.dust || 0;
  if (!a.pass || typeof a.pass !== "object") a.pass = {}; if (!a.pass.c || typeof a.pass.c !== "object") a.pass.c = {}; if (!Array.isArray(a.pass.pend)) a.pass.pend = [];
  return g;
})();
function prune() {
  var n = dayNum(), keep = function (o, days) { Object.keys(o).forEach(function (k) { var p = k.split("-"); if (p.length === 3 && n - Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5) > days) delete o[k]; }); };
  keep(G.act, 400); keep(G.sec, 400); keep(G.snap, 400); keep(G.day, 60); keep(G.vis, 60);
}
var rkT = 0;
function save() { try { G.snap[todayKey()] = G.xp; prune(); A.store("arte_g", G); } catch (e) {} clearTimeout(rkT); rkT = setTimeout(function () { try { rankUp(); } catch (e) {} }, 600); }
function addXP(n) { G.xp += n; }
function act(n) { var k = todayKey(); G.act[k] = (G.act[k] || 0) + (n || 1); }
function dayRec() { var k = todayKey(); return G.day[k] || (G.day[k] = { n: 0, ok: 0, rep: 0, fic: 0, tm: {} }); }
function streak() {
  var n = 0, d = dayNum(), has = function (x) { return (G.act[dayKey(x)] || 0) > 0; };
  if (!has(d)) d--; while (has(d)) { n++; d--; } return n;
}
var RANKS = [[0, "Visitante"], [100, "Aprendiz de taller"], [300, "Copista"], [700, "Discípulo"], [1400, "Oficial de taller"], [2500, "Maestro de taller"], [4000, "Académico"], [6500, "Mecenas"]];
function rankInfo() {
  var r = RANKS[0], nx = null, ix = 0;
  for (var i = 0; i < RANKS.length; i++) if (G.xp >= RANKS[i][0]) { r = RANKS[i]; nx = RANKS[i + 1] || null; ix = i; }
  return { name: r[1], from: r[0], next: nx, i: ix };
}

/* efectos: cuenta animada y confeti (se omiten con «reducir movimiento») */
function reduced() { return window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches; }
function fxCount(el, to) {
  if (!el || !to || reduced()) return; var t0 = performance.now(), D = Math.min(900, 300 + to * 12); el.textContent = "0";
  (function f(t) { var k = Math.min(1, (t - t0) / D); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1 && el.isConnected) requestAnimationFrame(f); })(t0);
}
function fxConfetti(host) {
  if (!host || reduced()) return; var fixed = host === document.body;
  var W = fixed ? innerWidth : (host.clientWidth || innerWidth), H = fixed ? innerHeight : (host.clientHeight || innerHeight), dpr = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement("canvas");
  cv.width = W * dpr; cv.height = H * dpr; cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:" + (fixed ? "fixed" : "absolute") + ";left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:99";
  host.appendChild(cv); var x = cv.getContext("2d"); x.scale(dpr, dpr);
  var col = ["#ffffff", "#0c5a44", "#052a20", "#dcece6", "#d9a653"], P = [], i;
  for (i = 0; i < 90; i++) { var a = (Math.random() - 0.5) * Math.PI * 0.9 - Math.PI / 2, v = 7 + Math.random() * 9; P.push({ x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * (fixed ? 0.7 : 0.55), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3 + Math.random() * 4, c: col[i % col.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4 }); }
  var t0 = performance.now(), T = 2200;
  (function f(t) { var e = t - t0; x.clearRect(0, 0, W, H);
    P.forEach(function (p) { p.vy += 0.28; p.vx *= 0.992; p.x += p.vx; p.y += p.vy; p.rot += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.globalAlpha = Math.max(0, 1 - e / T); x.fillStyle = p.c; x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore(); });
    if (e < T && cv.isConnected) requestAnimationFrame(f); else cv.remove(); })(t0);
}
A.fx = { count: fxCount, confetti: fxConfetti };
/* subida de rango: se avisa una sola vez por rango (la primera lectura solo anota el rango actual) */
function rankUp() {
  var r = rankInfo(); if (G.rk == null) { G.rk = r.i; A.store("arte_g", G); return; } if (r.i <= G.rk) return;
  var prev = RANKS[G.rk][1]; G.rk = r.i; A.store("arte_g", G); rkShow(r, prev);
}
function rkShow(r, prev) {
  var d = $("rku"); if (!d) { d = document.createElement("dialog"); d.id = "rku"; d.className = "rku"; d.setAttribute("aria-label", "Nuevo rango"); document.body.appendChild(d); }
  d.innerHTML = '<div class="rkw"><p>Nuevo rango</p><h2>' + esc(r.name) + '</h2></div><div class="rkb"><p>' + nf(G.xp) + " puntos." + (r.next ? " Te faltan " + nf(r.next[0] - G.xp) + " para ser " + esc(r.next[1]) + "." : " Es el rango más alto.") + '</p><div class="row"><button class="btn" id="rkok" type="button">Seguir</button><button class="btn ghost" type="button" data-sharep>Compartir</button></div></div>';
  d.onclose = function () { if (A.route.last === "inicio") renderHoy(); };
  $("rkok").onclick = function () { close(d); };
  if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute("open", "");
  $("rkok").focus({ preventScroll: true }); fxConfetti(d); try { navigator.vibrate && navigator.vibrate(40); } catch (e) {}
}
function minTot() { var s = 0; Object.keys(G.sec).forEach(function (k) { s += G.sec[k]; }); return Math.round(s / 60); }

/* ---------- registro de respuestas ---------- */
function temaOfKey(k) {
  var i = k.indexOf(":"), pre = i < 0 ? "" : k.slice(0, i), id = i < 0 ? k : k.slice(i + 1), o;
  if (pre === "rt" || pre === "rd" || pre === "m2" || pre === "m3") { o = A.GLOS[id]; return o ? +o.tema : 0; }
  o = A.sById[id]; return o ? +o.tema : 0;
}
var pend = null, _stat = A.stat, _box = A.setBox;
A.stat = function (k) { pend = { k: k, t: Date.now() }; return _stat.apply(A, arguments); };
A.setBox = function (key, ok) {
  _box.apply(A, arguments);
  var kind = pend && Date.now() - pend.t < 500 ? pend.k : "rep"; pend = null;
  record(kind, String(key), !!ok);
};
function record(kind, key, ok) {
  var t = temaOfKey(key), d = dayRec();
  d.n++; if (ok) d.ok++; if (kind === "rep") d.rep++; if (kind === "fichas") d.fic++;
  if (t) { d.tm[t] = (d.tm[t] || 0) + 1; var b = G.bt[t] || (G.bt[t] = [0, 0]); b[1]++; if (ok) b[0]++; }
  if (window.PULSO) { PULSO.add("q"); if (ok) PULSO.add("qo"); if (t) { PULSO.add("t" + t + "a"); if (ok) PULSO.add("t" + t + "o"); } }
  act(); addXP(ok ? (kind === "rep" ? 4 : 6) : 1);
  after();
}
/* simulacros: se guardan en localStorage con estas claves; el primer elemento es el último intento */
var HIST = { p1hist: 2, p2hist: 2, pau3hist: 3, pau1hist: 1, p4hist: 3, exhist: 10 };
(function () {
  var set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    var prev = null;
    if (HIST[k] && this === window.localStorage) { try { prev = (JSON.parse(this.getItem(k) || "[]") || [])[0]; } catch (e) {} }
    set.apply(this, arguments);
    if (HIST[k] && this === window.localStorage) {
      try { var cur = (JSON.parse(v) || [])[0]; if (cur && JSON.stringify(cur) !== JSON.stringify(prev)) { act(2); addXP(10 + Math.round(20 * Math.max(0, Math.min(1, (+cur.s || 0) / HIST[k])))); after(); } } catch (e) {}
    }
  };
})();
/* visitas a fichas de artista */
var _ficha = A.hooks.ficha;
A.hooks.ficha = function (p) {
  if (_ficha) _ficha(p);
  if (p && p.id && A.sById[p.id]) {
    var k = todayKey(), v = G.vis[k] || (G.vis[k] = []);
    if (v.indexOf(p.id) < 0) { v.push(p.id); if (v.length > 40) v.shift(); act(); addXP(2); after(); }
  }
};
/* minutos de estudio: se cuentan solo con la pestaña visible y con actividad en el último minuto y medio */
var lastIn = Date.now();
["pointerdown", "keydown", "scroll", "touchstart"].forEach(function (ev) { window.addEventListener(ev, function () { lastIn = Date.now(); }, { passive: true }); });
setInterval(function () {
  if (document.hidden || Date.now() - lastIn > 90000) return;
  var k = todayKey(); G.sec[k] = (G.sec[k] || 0) + 15; if (G.sec[k] % 60 === 0) { act(); A.store("arte_g", G); if (window.PULSO) PULSO.add("mn"); }
}, 15000);
window.addEventListener("pagehide", function () { save(); });

var lbTimer = null;
function after() {
  hoyCheck(); save(); if (SES) sesDraw();
  if (A.route.last === "inicio") renderHoy();
  if (G.lb.on) { clearTimeout(lbTimer); lbTimer = setTimeout(function () { lbPush(); }, 45000); }
}

/* ============================================================
   PARA HOY, sesión diaria adaptativa
   ============================================================ */
var FACES = A.SEMB.filter(function (e) { return e.ret && e.rth; });
function hoyPick() {
  var k = todayKey(), h = G.hoy, d = new Date(), seed = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate();
  if (h.d !== k || !h.w) {
    var rows = []; for (var n = 1; n <= 18; n++) { var b = G.bt[n] || [0, 0]; rows.push({ n: n, m: b[1], p: b[1] ? b[0] / b[1] : null }); }
    var weak = rows.filter(function (r) { return r.m >= 5; }).sort(function (a, b) { return a.p - b.p; })[0];
    if (weak && weak.p < 0.9) { h.w = weak.n; h.why = "Tu punto más débil: " + Math.round(weak.p * 100) + " % de aciertos"; }
    else {
      var pool = rows.slice();
      pool.sort(function (a, b) { return a.m - b.m || ((a.n + seed) % 7) - ((b.n + seed) % 7); });
      h.w = pool[0].n; h.why = pool[0].m ? "El tema que menos has practicado" : "Un tema que aún no has tocado";
    }
    h.d = k;
  }
  /* el artista es del tema que se repasa o del más cercano que tenga artistas con nombre */
  var ds = function (e) { return Math.abs(+e.tema - h.w); }, mn = Math.min.apply(null, FACES.map(ds)), FT = FACES.filter(function (e) { return ds(e) === mn; }), face = FT[(seed * 7919) % FT.length];
  return { face: face, w: h.w, why: h.why || "" };
}
function hoyState() {
  var P = hoyPick(), d = G.day[todayKey()] || { fic: 0, rep: 0, tm: {} }, v = G.vis[todayKey()] || [];
  var vis = !!P.face && v.indexOf(P.face.id) >= 0;
  return { P: P, vis: vis, fic: d.fic || 0, rep: d.rep || 0, tm: (d.tm || {})[P.w] || 0, done: [vis, (d.fic || 0) >= HOY_FIC, (d.rep || 0) >= HOY_N, ((d.tm || {})[P.w] || 0) >= HOY_TEMA] };
}
function hoyCheck() {
  var S = hoyState(), k = todayKey();
  if (S.done.every(Boolean) && G.hoy.paid !== k) {
    G.hoy.paid = k; G.hoy.n = (G.hoy.n || 0) + 1; if (window.PULSO) PULSO.add("hy"); addXP(HOY_XP); G.album.bonus++;
    toast("Los cuatro pasos de hoy: " + HOY_XP + " puntos y un sobre");
  }
}
var HOY_M = [3, 2, 3, 2], SES = null;
function hoyLks() { var P = hoyPick(); return [P.face ? "#a-" + P.face.id : "#semblanzas", "#fichas", "#repaso", "#repaso?t=" + P.w + "&m=term"]; }
function renderHoy() {
  var el = $("hoySec"); if (!el) return;
  var S = hoyState(), P = S.P, d = S.done, n = d.filter(Boolean).length, f = P.face, o = obraHoy(), L = hoyLks(), q = 0; HOY_M.forEach(function (m, i) { if (!d[i]) q += m; });
  function li(i, t, sub, vis) { return '<li class="' + (d[i] ? "ok" : "") + '"><a href="' + esc(L[i]) + '">' + vis + "<span><b>" + t + "</b><small>" + sub + "</small></span><em>" + (d[i] ? "Hecho" : HOY_M[i] + " min") + "</em></a></li>"; }
  function de(v, m) { return v && v < m ? "Llevas " + v + " de " + m : ""; }
  function im(src, k) { return '<i class="pv' + (k || "") + '"><img src="' + esc(src) + '" alt="" decoding="async"></i>'; }
  el.innerHTML = '<ol class="pasos">' +
    li(0, f ? "Lee sobre " + esc(f.nombre.replace(/\s*\(.*?\)/g, "")) : "Lee sobre un artista", f ? esc(A.temaName[f.tema] || "") : "", f ? im(f.rth || f.ret || f.img, " rt") : "") +
    li(1, "Adivina cinco obras", de(S.fic, HOY_FIC) || "Ves la obra y dices de quién es", o ? im(o.th || o.img, " zm") : "") +
    li(2, "Repasa " + HOY_N + " tarjetas", de(S.rep, HOY_N) || "Artistas y términos", '<i class="pv n">' + HOY_N + "</i>") +
    li(3, "Repasa los términos del tema " + P.w, de(S.tm, HOY_TEMA) || esc(A.temaName[P.w] || ""), '<i class="pv" style="' + A.tsty(P.w) + '">' + A.lam(P.w) + "</i>") +
    '</ol><div class="row pas-r"><button type="button" class="btn" id="hoygo">' + (n === 4 ? "Repetir el repaso" : n ? "Seguir" : "Empezar") + '</button><p class="stats">' + (n === 4 ? "Con esto basta por hoy." : n ? "Te quedan unos " + q + " minutos." : "Unos diez minutos. Si completas los cuatro, ganas un sobre.") + "</p></div>";
}
/* sesión: una barra lleva de un paso al siguiente; se puede saltar o cerrar */
function sesGo(skip) {
  if (!SES) SES = { i: -1, sk: {} }; if (skip && SES.i >= 0) SES.sk[SES.i] = 1;
  var D = hoyState().done, i = -1; D.some(function (x, j) { if (!x && !SES.sk[j]) { i = j; return true; } }); SES.i = i < 0 ? 4 : i;
  if (i >= 0) location.hash = hoyLks()[i]; sesDraw();
}
function sesDraw() {
  var b = $("ses"); document.body.classList.toggle("con-ses", !!SES); if (!SES) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement("div"); b.id = "ses"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Sesión de hoy"); document.body.appendChild(b); }
  var S = hoyState(), D = S.done, i = SES.i, sig = -1, NM = ["lee la ficha", "adivina cinco obras", "repasa " + HOY_N + " tarjetas", "repasa los términos del tema " + S.P.w], t, bt = "";
  D.some(function (x, j) { if (!x && !SES.sk[j] && j !== i) { sig = j; return true; } });
  var fin = i > 3 || (D[i] && sig < 0 && i > 0), de = i === 1 ? [S.fic, HOY_FIC] : i === 2 ? [S.rep, HOY_N] : [S.tm, HOY_TEMA];
  if (fin) { t = D.every(Boolean) ? "Has hecho los cuatro pasos. Hasta mañana." : "Con esto basta por hoy."; bt = '<button type="button" data-ses="x">Cerrar</button>'; }
  else if (i === 0) { t = "Paso 1 de 4. Lee la ficha y sigue cuando acabes."; bt = '<button type="button" data-ses="s">Seguir</button>'; }
  else if (D[i]) { t = "Paso " + (i + 1) + " hecho. Ahora, " + NM[sig] + "."; bt = '<button type="button" data-ses="s">Seguir</button>'; }
  else { t = "Paso " + (i + 1) + " de 4: " + NM[i] + ". Llevas " + de[0] + " de " + de[1] + "."; bt = '<button type="button" data-ses="p">Saltar</button>'; }
  b.innerHTML = '<div class="wrap"><p>' + t + "</p>" + bt + (fin ? "" : '<button type="button" class="x" data-ses="x" aria-label="Terminar la sesión">✕</button>') + "</div>";
}
document.addEventListener("click", function (ev) {
  var c = ev.target.closest("[data-ses]"); if (c) { if (c.dataset.ses === "x") { SES = null; sesDraw(); } else sesGo(c.dataset.ses === "p"); return; }
  if (ev.target.closest("#hoygo")) { if (hoyState().done.every(Boolean)) location.hash = hoyLks()[3]; else { SES = null; sesGo(); } }
});
function obraHoy() { var L = A.OBRAS.filter(function (x) { return x.img; }); return L[dayNum() * 37 % L.length]; }
/* tres cromos (los últimos conseguidos o, si no hay, tres del día) y la clase en cifras */
function renderAbn() {
  var el = $("abnSec"); if (!el) return; var own = G.album.own, L = CARDS.filter(function (e) { return own[e.id]; }), k = L.length, n = alPacks(), s = dayNum();
  if (k >= 3) L.sort(function (a, b) { return (own[b.id] || 0) - (own[a.id] || 0); }); else { L = CARDS.filter(function (e) { return e.ret && rar(e) > 1; }); L = [0, 1, 2].map(function (i) { return L[(s * 7 + i * 11) % L.length]; }); }
  el.innerHTML = '<div class="abn"><div class="abano">' + L.slice(0, 3).map(function (e) { return cromo(e, { owned: true, tag: "span" }); }).join("") + "</div><div><h2>" + (k ? k + " de " + CARDS.length + " cromos" : "Un álbum de " + CARDS.length + " artistas") + "</h2><p>" + (n ? "Tienes " + n + (n === 1 ? " sobre" : " sobres") + " por abrir." : "Consigues un sobre cada " + AL_XP + " puntos.") + '</p><a class="btn" href="#album">' + (n ? "Abrir" : "Ver el álbum") + '</a></div></div><div class="cls" id="clsx"></div>';
  if (window.PULSO && PULSO.mini) PULSO.mini($("clsx"));
}
var _inicio = A.hooks.inicio;
A.hooks.inicio = function (p) { if (_inicio) _inicio(p); renderHoy(); renderAbn(); };

/* ============================================================
   ESTADÍSTICAS (dentro de «Mi progreso»)
   ============================================================ */
function statsHTML() {
  var today = dayNum(), wk = 0, i, r = rankInfo(), s = streak(), days = 0;
  for (i = 0; i < 7; i++) wk += (G.sec[dayKey(today - i)] || 0) / 60;
  /* calendario: 26 semanas, de lunes a domingo, con el nombre de cada mes */
  var mon = today - ((today + 3) % 7), W = 26, cells = "", mes = "", pm = -1, lastC = -9;
  for (var c = 0; c < W; c++) {
    var d0 = new Date((mon - (W - 1 - c) * 7) * 864e5), mm = d0.getUTCMonth();
    if (mm !== pm) { if (c - lastC > 2) { mes += '<span style="grid-column:' + (c + 1) + '">' + d0.toLocaleDateString("es-ES", { month: "short", timeZone: "UTC" }) + "</span>"; lastC = c; } pm = mm; }
    for (var rr = 0; rr < 7; rr++) {
      var d = mon - (W - 1 - c) * 7 + rr, k = dayKey(d);
      if (d > today) { cells += '<i class="hz"></i>'; continue; }
      var m = (G.sec[k] || 0) / 60, a = (G.act[k] || 0) > 0, l = 0;
      if (m > 0 || a) l = m > 45 ? 4 : m > 25 ? 3 : m > 8 ? 2 : 1; if (l) days++;
      cells += '<i class="hl' + l + '" title="' + esc(new Date(d * 864e5).toLocaleDateString("es-ES", { day: "numeric", month: "short", timeZone: "UTC" })) + ": " + (m >= 1 ? Math.round(m) + " min" : (a ? "actividad" : "sin actividad")) + '"></i>';
    }
  }
  /* puntos de los últimos 30 días */
  var keys = [], last = null, xp = ""; for (i = 29; i >= 0; i--) keys.push(dayKey(today - i));
  var pr = Object.keys(G.snap).filter(function (k) { return k < keys[0]; }).sort().pop(); if (pr) last = G.snap[pr];
  var pts = keys.map(function (k) { if (G.snap[k] != null) last = G.snap[k]; return last; }), con = pts.filter(function (v) { return v != null; });
  if (con.length >= 2) {
    var vs = pts.map(function (v) { return v == null ? con[0] : v; }), mn = Math.min.apply(null, vs), rg = Math.max(1, Math.max.apply(null, vs) - mn);
    var ln = vs.map(function (v, i) { return (i ? "L" : "M") + (i * 600 / 29).toFixed(1) + " " + (150 - (v - mn) / rg * 130).toFixed(1); }).join("");
    xp = '<div><h3>Tus puntos en un mes</h3><svg class="lin" viewBox="0 0 600 160" preserveAspectRatio="none" role="img" aria-label="Tus puntos en los últimos 30 días, de ' + vs[0] + " a " + vs[29] + '"><path class="a" d="' + ln + 'L600 160L0 160Z"/><path class="l" d="' + ln + '"/></svg><p class="ejes"><span>Hace 30 días, ' + nf(vs[0]) + "</span><span>Hoy, <b>" + nf(vs[29]) + "</b></span></p></div>";
  }
  var ok = 0, tot = 0, rows = [], w = []; for (var n = 1; n <= 18; n++) { var b = G.bt[n] || [0, 0]; ok += b[0]; tot += b[1]; rows.push({ n: n, o: b[0], m: b[1] }); if (b[1] >= 5 && b[0] / b[1] < 0.8) w.push({ n: n, p: b[0] / b[1] }); }
  var weak = w.sort(function (x, y) { return x.p - y.p; })[0], nx = r.next ? Math.min(100, Math.round(100 * (G.xp - r.from) / (r.next[0] - r.from))) : 100, own = G.album.own;
  function bar(l, o, m, st, tx) { return "<li" + (st ? ' style="' + st + '"' : "") + "><span>" + l + '</span><span class="br"><i style="width:' + (m ? Math.round(100 * o / m) : 0) + '%"></i></span><b>' + (tx || (m ? Math.round(100 * o / m) + " %" : "")) + "</b></li>"; }
  function cb(l, L, st) { var h = L.filter(function (e) { return own[e.id]; }).length; return bar(l, h, L.length, st, h + " de " + L.length); }
  var JN = { detalle: ["Detalle de obra", 50], quien: ["¿Quién soy?", 50], orden: ["Ordena la cronología", 30], estilo: ["¿De qué estilo es?", 50] }, jb = A.store("jg_best") || {}, jg = Object.keys(JN).filter(function (k) { return jb[k]; });
  var rg = '<div class="rgo"><div><p>Tu rango</p><h2>' + esc(r.name) + "</h2></div><div><p>" + (G.xp ? nf(G.xp) + " puntos. " : "") + (r.next ? "Con " + nf(r.next[0]) + " serás " + esc(r.next[1]) + "." : "Has llegado al último rango.") + '</p><div class="pbar" role="progressbar" aria-label="Hasta el siguiente rango" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + nx + '"><i style="width:' + nx + '%"></i></div></div><button class="btn ghost" type="button" data-sharep>Compartir mi perfil</button></div>';
  return '<section class="ss est"><h2>Mis estadísticas</h2><dl class="nums"><div><dd>' + s + "</dd><dt>" + (s === 1 ? "día seguido" : "días seguidos") + "</dt></div><div><dd>" + fmtMin(wk) + "</dd><dt>de estudio esta semana</dt></div><div><dd>" + fmtMin(minTot()) + "</dd><dt>en total</dt></div><div><dd>" + (tot ? Math.round(100 * ok / tot) + " %" : nf(G.xp)) + "</dd><dt>" + (tot ? "de aciertos en " + nf(tot) + (tot === 1 ? " pregunta" : " preguntas") : "puntos") + "</dt></div></dl>" +
    '<div class="est-g"><div class="ancho"><h3>' + (days === 1 ? "Un día" : days + " días") + ' de estudio en medio año</h3><div class="hmw"><div class="hmm">' + mes + '</div><div class="hm" role="img" aria-label="Veintiséis semanas: ' + days + ' días con estudio">' + cells + "</div></div></div>" + xp +
    '<div><h3>Tus cromos</h3><ul class="brs">' + [1, 2, 3].map(function (q) { return cb(["", "Comunes", "Raras", "Legendarias"][q], CARDS.filter(function (e) { return rar(e) === q; })); }).join("") + '</ul><details class="more"><summary>Por temas</summary><div class="more-b"><ul class="brs">' + rows.map(function (x) { var L = CARDS.filter(function (e) { return e.tema === x.n; }); return L.length ? cb("<i>" + x.n + "</i>" + esc(A.temaName[x.n] || ""), L, A.tsty(x.n)) : ""; }).join("") + "</ul></div></details></div>" +
    (jg.length ? '<div><h3>Tu mejor marca en cada juego</h3><ul class="brs">' + jg.map(function (k) { return bar(esc(JN[k][0]), jb[k], JN[k][1], "", jb[k] + " de " + JN[k][1]); }).join("") + "</ul></div>" : "") +
    (tot ? '<div class="ancho"><h3>Aciertos por tema</h3>' + (weak ? '<p>El que más te cuesta es <a class="lk" href="#repaso?t=' + weak.n + '&m=term">' + esc(A.temaName[weak.n] || "") + "</a>.</p>" : "") + '<ul class="brs dosc">' + rows.map(function (x) { return bar("<i>" + x.n + "</i>" + esc(A.temaName[x.n] || ""), x.o, x.m, A.tsty(x.n)); }).join("") + "</ul></div>" : "") + "</div></section>" + '<section class="ss">' + rg + "</section>";
}
var _prog = A.hooks.progreso;
A.hooks.progreso = function (p) { if (_prog) _prog(p); var b = $("pgBox"); if (b) { b.insertAdjacentHTML("afterbegin", statsHTML()); var h = b.querySelector(".hmw"); if (h) h.scrollLeft = h.scrollWidth; } };

/* ============================================================
   ÁLBUM DE ARTISTAS
   ============================================================ */
var LEG = "fidias leonardo-da-vinci miguel-angel-buonarroti rafael-sanzio diego-velazquez francisco-de-goya rembrandt-van-rijn vincent-van-gogh claude-monet pablo-picasso antoni-gaudi gian-lorenzo-bernini".split(" ");
var RARA = "giotto-di-bondone jan-van-eyck el-bosco filippo-brunelleschi donatello sandro-botticelli tiziano-vecellio el-greco caravaggio pedro-pablo-rubens bartolome-esteban-murillo francisco-de-zurbaran jose-de-ribera antonio-canova jacques-louis-david eugene-delacroix gustave-courbet edouard-manet auguste-rodin paul-cezanne paul-gauguin edvard-munch henri-matisse vasili-kandinsky joan-miro salvador-dali frida-kahlo le-corbusier frank-lloyd-wright frank-gehry piet-mondrian marcel-duchamp andrea-palladio donato-bramante francesco-borromini juan-de-herrera".split(" ");
var CARDS = A.SEMB.filter(function (e) { return !e.compl; });
var ALN = {}; CARDS.slice().sort(function (a, b) { return (a.y0 == null ? 9999 : a.y0) - (b.y0 == null ? 9999 : b.y0); }).forEach(function (e, i) { ALN[e.id] = i + 1; });
function rar(e) { return LEG.indexOf(e.id) >= 0 ? 3 : (RARA.indexOf(e.id) >= 0 ? 2 : 1); }
function alCount() { return Object.keys(G.album.own).filter(function (id) { return ALN[id]; }).length; }
function alPacks() { return Math.max(0, Math.floor(G.xp / AL_XP) + G.album.bonus - G.album.opened); }
function pad(n) { return String(n).padStart(3, "0"); }
var RN = ["", "común", "rara", "legendaria"];
/* Datos reales del dossier para la carta: posición, siglo, nº de obras, años de vida, disciplinas y ciudades. Ninguna cifra inventada;
   la nota (OVR) es solo de juego: rareza + obras citadas + extensión de la semblanza. */
var ROMAN = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII", 8: "VIII", 9: "IX", 10: "X", 11: "XI", 12: "XII", 13: "XIII", 14: "XIV", 15: "XV", 16: "XVI", 17: "XVII", 18: "XVIII", 19: "XIX", 20: "XX", 21: "XXI" };
var POSK = [["arquitectura", "ARQ"], ["escultura", "ESC"], ["pintura", "PIN"], ["miniatura", "MIN"], ["jardiner", "JAR"], ["ready", "ART"], ["ingenier", "ING"]];
var _cd = {};
function cdata(e) {
  if (_cd[e.id]) return _cd[e.id];
  var p = (e.cab || "").split(" · "), disc = (p[2] || ""), dl = disc.toLowerCase(), pos = "ART", best = 1e9;
  POSK.forEach(function (k) { var ix = dl.indexOf(k[0]); if (ix >= 0 && ix < best) { best = ix; pos = k[1]; } });
  var obr = Math.min(99, (e.obras || "").split(/,\s| y /).filter(function (x) { return x.trim(); }).length);
  var sg = (e.cab || "").match(/siglo ([IVXL]+)( a\. C\.)?/), sig = sg ? sg[1] + (sg[2] ? " aC" : "") : "";
  if (!sig && e.y0 != null) { var c = e.y0 > 0 ? Math.ceil(e.y0 / 100) : -Math.ceil(-e.y0 / 100); sig = c > 0 ? (ROMAN[c] || "") : (ROMAN[-c] || "") + " aC"; }
  var vid = (e.y0 != null && e.y1 != null && e.y1 > e.y0 && e.y1 - e.y0 < 110 && e.y0 > 0) ? e.y1 - e.y0 : "";
  var dis = disc.split(/,| y | e |\(|\)/).filter(function (x) { return x.trim(); }).length;
  var ciu = (p[1] || "").split(/,| y |\(/).filter(function (x) { return x.trim() && !/\)$/.test(x.trim()); }).length;
  var r = rar(e), ovr = [0, 60, 76, 88][r] + Math.min([0, 14, 12, 11][r], Math.max(0, (obr - 1) * 2 + Math.floor(((e.texto || "").length - 600) / 70)));
  return (_cd[e.id] = { pos: pos, obr: obr, sig: sig, vid: vid, dis: dis || 1, ciu: ciu || 1, ovr: ovr, mov: (p[3] || "").replace(/\s*\(.*$/, "").split(",")[0] });
}
function cromo(e, o) {
  o = o || {}; var r = rar(e), n = pad(ALN[e.id]), T = o.tag || "button", at = T === "button" ? ' type="button" data-id="' + e.id + '"' : "";
  if (!o.owned) return "<" + T + ' class="cro lock r' + r + '"' + at + ' aria-label="Cromo ' + n + ' por descubrir"><span class="cin"><span class="cn">Nº ' + n + '</span><span class="cq" aria-hidden="true">?</span><span class="ct"><b>Por descubrir</b><small>' + esc(A.temaLabel(e.tema).split(". ")[0]) + "</small></span></span></" + T + ">";
  var im = e.rth || e.th || e.img, d = cdata(e), nl = e.nombre.length > 26 ? " nl2" : (e.nombre.length > 16 ? " nl1" : "");
  var st = [["OBR", d.obr || "–"], ["TEM", e.tema], ["SIG", d.sig || "–"], ["VID", d.vid || "–"], ["DIS", d.dis], ["CIU", d.ciu]];
  return "<" + T + ' class="cro r' + r + '"' + at + ' aria-label="' + esc(e.nombre + ", " + RN[r] + ", nota " + d.ovr) + '"><span class="cin"><span class="bgp"></span>' +
    '<span class="cim"><img src="' + esc(im) + '" alt="" loading="lazy" decoding="async"></span>' +
    '<span class="ovr"><b data-v="' + d.ovr + '">' + d.ovr + "</b><i>" + d.pos + '</i><u class="crest">T' + e.tema + '</u><s class="cr">' + "★".repeat(r) + "</s></span>" +
    '<span class="cn">Nº ' + n + "</span>" +
    '<span class="nm' + nl + '">' + esc(e.nombre) + '</span><span class="yl">' + esc(e.yl) + "</span>" +
    '<span class="stg">' + st.map(function (x) { return "<span><b>" + x[1] + "</b>" + x[0] + "</span>"; }).join("") + "</span>" +
    '<span class="mv">' + esc(d.mov) + '</span><span class="sh"></span></span></' + T + ">";
}
/* Cada apertura da siempre 3 cromos. Abrir 5 sobres de golpe los gasta y también da 3, pero con probabilidades mejoradas:
   40 % legendaria, 45 % rara, 15 % común, con al menos 1 legendaria y 2 raras o mejores (un sobre suelto: 10 / 28 / 62 %). */
var PK_N = 3, PK_LOTE = 5, PK_MIN = 2;
function alOpen(np) {
  np = np || 1; var lote = np >= PK_LOTE, a = G.album, out = [], wants = [], pl = lote ? 0.40 : 0.10, pr = lote ? 0.85 : 0.38;
  for (var q = 0; q < PK_N; q++) { var rl = Math.random(); wants.push(rl < pl ? 3 : (rl < pr ? 2 : 1)); }
  if (lote) {
    if (wants.indexOf(3) < 0) wants[wants.indexOf(Math.min.apply(null, wants))] = 3;
    var hi = wants.filter(function (w) { return w > 1; }).length;
    for (var j = 0; j < PK_N && hi < PK_MIN; j++) if (wants[j] === 1) { wants[j] = 2; hi++; }
    wants.sort(function (x, y) { return x - y; });
  }
  wants.forEach(function (want) {
    var ok = function (e) { return !out.some(function (o) { return o.e.id === e.id; }); };
    var cand = CARDS.filter(function (e) { return rar(e) === want && ok(e); }); if (!cand.length) cand = CARDS.filter(ok);
    var un = cand.filter(function (e) { return !a.own[e.id]; }), from = (un.length && Math.random() < 0.85) ? un : cand;
    out.push({ e: from[Math.floor(Math.random() * from.length)] });
  });
  out.forEach(function (o) { if (a.own[o.e.id]) { o.isNew = false; o.dust = DUST[rar(o.e)]; a.dust += o.dust; } else { o.isNew = true; o.dust = 0; a.own[o.e.id] = Date.now(); } });
  out.lote = lote; a.opened += np; act(); save();
  if (window.PULSO) { PULSO.add("pk", np); var nw = out.filter(function (o) { return o.isNew; }), lg = nw.filter(function (o) { return rar(o.e) === 3; }).length; if (nw.length) PULSO.add("nw", nw.length); if (lg) PULSO.add("lg", lg); }
  return out;
}
var PK = null;
function pkEnsure() {
  var d = $("pk"); if (d) return d;
  d = document.createElement("dialog"); d.id = "pk"; d.className = "pk"; d.setAttribute("aria-label", "Abrir un sobre");
  d.innerHTML = '<button class="pkx" id="pkx" type="button" aria-label="Cerrar">×</button><div id="pkb"></div><p class="pkfb" id="pkfb" role="status"></p>';
  document.body.appendChild(d);
  d.addEventListener("click", function (e) { if (e.target === d || e.target.id === "pkx") close(d); });
  d.addEventListener("cancel", function (e) { var z = d.querySelector(".pkzoom"); if (z) { e.preventDefault(); z.remove(); } });
  d.addEventListener("close", function () { PK = null; ALD.v = null; ALD.act = 0; [].slice.call(d.querySelectorAll(".dfx")).forEach(function (x) { x.remove(); }); if (A.route.last === "album") renderAlbum(); else if (A.route.last === "inicio") { renderHoy(); renderPzs(); } });
  return d;
}
initTilt();
function close(d) { if (d.close) d.close(); else d.removeAttribute("open"); }
function pkShow(np) { var d = pkEnsure(); if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute("open", ""); pkSealed(); if (np > 1 && alPacks() >= np) pkTear(np); }
function pkSealed() {
  var n = alPacks(), a = G.album; $("pkfb").textContent = ""; $("pkb").removeAttribute("data-best");
  $("pkb").innerHTML = n > 0
    ? '<div class="pkh"><span>Sobre nº ' + (a.opened + 1) + "</span><small>" + n + (n === 1 ? " sobre" : " sobres") + ' por abrir</small></div><button class="sobre" id="pkgo" type="button" aria-label="Abrir el sobre"><span class="sb"><span class="flap"></span><span class="sl"><i class="dots"></i><i class="band"></i><b>ARTE</b><em>Álbum de artistas</em><u>★ ★ ★</u></span></span></button><p class="pkn">Toca el sobre para abrirlo (' + PK_N + ' cromos).</p>' + (n >= PK_LOTE ? '<div class="row pkact" style="margin-top:12px;justify-content:center"><button class="btn ghost" id="pk5" type="button">Abrir ' + PK_LOTE + " de golpe (" + PK_N + ' cromos mejorados)</button></div><p class="pkn" style="margin-top:8px">Gastas ' + PK_LOTE + " sobres y salen " + PK_N + " cromos, con muchas más probabilidades de raras y legendarias: al menos 1 legendaria y " + PK_MIN + " raras o mejores.</p>" : "")
    : '<div class="pkh"><span>No te quedan sobres</span><small>' + alCount() + " de " + CARDS.length + ' cromos</small></div><p class="pkn">Ganas un sobre por cada ' + AL_XP + ' puntos de experiencia: tests, fichas, repaso y simulacros. Cada día hay uno de regalo, y el pase de batalla da más.</p><div class="row pkact" style="margin-top:16px;justify-content:center"><button class="btn" id="pkclose" type="button">Volver al álbum</button></div>';
  var g = $("pkgo"); if (g) { g.onclick = function () { pkTear(1); }; g.focus({ preventScroll: true }); } var g5 = $("pk5"); if (g5) g5.onclick = function () { pkTear(PK_LOTE); };
  var c = $("pkclose"); if (c) c.onclick = function () { close($("pk")); };
}
function pkTear(np) {
  var sb = $("pkgo"); if (!sb || sb.classList.contains("tear") || alPacks() < (np || 1)) return;
  var res = alOpen(np || 1); sb.classList.add("tear"); sb.disabled = true; var b5 = $("pk5"); if (b5) b5.disabled = true;
  var quick = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  Promise.all([new Promise(function (ok) { setTimeout(ok, quick ? 60 : 900); }), pkWarm(res)]).then(function () { if ($("pk").open) pkDeal(res); });
}
/* ---------- efectos: cuenta de la nota, chispas y ampliación ---------- */
function countUp(pc, ms) {
  var nodes = [].slice.call(pc.querySelectorAll(".ovr b, .stg b")); if (!nodes.length) return;
  var t0 = null;
  nodes.forEach(function (b) { b._v = b.dataset.v ? +b.dataset.v : parseInt(b.textContent, 10); b._f = b.dataset.v ? Math.max(0, b._v - 38) : 0; b._ok = !isNaN(b._v); });
  if (!ms) { nodes.forEach(function (b) { if (b._ok) b.textContent = b._v; }); return; }
  nodes.forEach(function (b, i) { if (b._ok) b.textContent = b._f; b._d = i === 0 ? 0 : 160 + (i - 1) * 70; });
  function step(t) {
    if (t0 === null) t0 = t; var all = true;
    nodes.forEach(function (b) { if (!b._ok) return; var k = Math.min(1, Math.max(0, (t - t0 - b._d) / ms)); if (k < 1) all = false; b.textContent = Math.round(b._f + (b._v - b._f) * (1 - Math.pow(1 - k, 3))); });
    if (!all) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function burst(pc, rr) {
  var n = [0, 12, 22, 40][rr], box = document.createElement("span"); box.className = "bst t" + rr; box.setAttribute("aria-hidden", "true");
  for (var i = 0; i < n; i++) {
    var a = Math.random() * 6.283, d = (rr === 3 ? 90 : 70) + Math.random() * (rr === 3 ? 130 : 90), q = document.createElement("i");
    q.style.cssText = "--dx:" + Math.round(Math.cos(a) * d) + "px;--dy:" + Math.round(Math.sin(a) * d - 20) + "px;--r:" + Math.round(Math.random() * 540 - 270) + "deg;--s:" + (0.6 + Math.random() * 0.9).toFixed(2) + ";--h:" + Math.round(Math.random() * 360);
    box.appendChild(q);
  }
  pc.appendChild(box); pc.classList.add("hit");
  if (rr === 3) { var d0 = $("pk"); if (d0) { d0.classList.add("quake"); setTimeout(function () { d0.classList.remove("quake"); }, 700); } }
  setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); pc.classList.remove("hit"); }, 1500);
}
function zoom(e) {
  var d = $("pk"), z = d.querySelector(".pkzoom"); if (z) z.remove();
  z = document.createElement("div"); z.className = "pkzoom"; z.setAttribute("role", "dialog"); z.setAttribute("aria-label", e.nombre);
  z.innerHTML = '<div class="zc g' + rar(e) + '">' + cromo(e, { owned: 1, tag: "div" }) + '</div><p><a class="btn" href="#a-' + esc(e.id) + '">Ver la ficha</a> <button class="btn ghost" type="button">Cerrar</button></p>';
  d.appendChild(z); countUp(z, 0);
  z.onclick = function (ev) { if (ev.target.tagName === "A") { close(d); return; } if (ev.target.closest(".zc") && ev.target.tagName !== "BUTTON") return; z.remove(); };
  var b = z.querySelector("button"); if (b) b.focus({ preventScroll: true });
}
function initTilt() {
  if (window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var raf = 0, cur = null;
  function reset() { if (cur) { cur.style.transform = ""; cur = null; } }
  document.addEventListener("pointermove", function (e) {
    var t = e.target.closest && (e.target.closest(".pkc .fl") || e.target.closest(".cro:not(.lock)"));
    if (!t) { if (cur) { cancelAnimationFrame(raf); reset(); } return; }
    if (e.pointerType === "touch" && !e.buttons) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () {
      if (cur && cur !== t) reset(); cur = t; var r = t.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      t.style.setProperty("--mx", (x * 100).toFixed(0) + "%"); t.style.setProperty("--my", (y * 100).toFixed(0) + "%");
      t.style.transform = "perspective(700px) rotateX(" + ((0.5 - y) * 18).toFixed(1) + "deg) rotateY(" + ((x - 0.5) * 20).toFixed(1) + "deg) scale(1.04)";
    });
  }, { passive: true });
  document.addEventListener("pointerup", function (e) { if (e.pointerType === "touch") { cancelAnimationFrame(raf); reset(); } });
  document.addEventListener("pointerleave", function () { cancelAnimationFrame(raf); reset(); }, true);
}
function pkDeal(res) {
  var gd0 = res.reduce(function (t, r) { return t + (r.dust || 0); }, 0);
  PK = { res: res, n: 0, pend: res.filter(function (r) { return r.dust > 0; }).length }; ALD.act = 0; ALD.v = gd0 > 0 ? G.album.dust - gd0 : null;
  $("pkb").setAttribute("data-best", Math.max.apply(null, res.map(function (r) { return rar(r.e); })));
  $("pkb").innerHTML = '<div class="pkstage">' + (gd0 > 0 ? '<div class="pkdust" id="pkdust" aria-hidden="true">✦ <b data-dust>' + ALD.v + '</b> polvo</div>' : "") + '<div class="pkrow' + (res.lote ? " boost" : "") + (res.length === 1 ? " one" : "") + '">' + res.map(function (r, i) {
    return '<div class="pkc g' + rar(r.e) + '" style="--i:' + i + '"><div class="fl" data-i="' + i + '" role="button" tabindex="0" aria-label="Voltear el cromo ' + (i + 1) + '"><div class="in"><div class="face back"><div class="cback"><b>A</b><i class="dots"></i><em>ARTE</em></div></div><div class="face front">' + cromo(r.e, { owned: 1, tag: "div" }) + "</div></div></div>" + (r.isNew ? '<span class="nw">¡Nuevo!</span>' : '<span class="nw rp">Repetido, +' + r.dust + " ✦</span>") + "</div>";
  }).join("") + '</div></div><div class="row pkact" style="justify-content:center"><button class="btn ghost" id="pkall" type="button">Voltear todos</button></div>';
  function flip(el) {
    if (el.classList.contains("on")) return; el.classList.add("on"); el.setAttribute("aria-label", "Ver grande"); PK.n++;
    var r = PK.res[+el.dataset.i], rr = rar(r.e), pc = el.parentNode;
    $("pkfb").textContent = "★".repeat(rr) + " " + RN[rr].charAt(0).toUpperCase() + RN[rr].slice(1) + ": " + r.e.nombre + ".";
    var quick = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (r.dust) setTimeout(function () { if (!PK || !pc.isConnected) return; dustFx(el, r.dust, function () { if (PK) PK.pend--; }); }, [0, 560, 950, 1400][rr]);
    if (quick) { countUp(pc, 0); } else setTimeout(function () { countUp(pc, 750); burst(pc, rr); }, [0, 560, 740, 1150][rr]);
    if (PK.n >= 3) setTimeout(pkDone, quick ? 650 : 1400 + (rar(PK.res[PK.res.length - 1].e) === 3 ? 600 : 0));
  }
  [].slice.call($("pkb").querySelectorAll(".fl")).forEach(function (el) { el.onclick = function () { if (el.classList.contains("on")) zoom(PK.res[+el.dataset.i].e); else flip(el); }; el.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.onclick(); } }; });
  $("pkall").onclick = function () { [].slice.call($("pkb").querySelectorAll(".fl")).forEach(function (el, i) { setTimeout(function () { flip(el); }, i * 260); }); };
  var f = $("pkb").querySelector(".fl"); if (f) f.focus({ preventScroll: true });
}
function pkDone() {
  if (!PK) return; var nw = PK.res.filter(function (r) { return r.isNew; }).length, gd = PK.res.reduce(function (t, r) { return t + (r.dust || 0); }, 0), n = alPacks();
  $("pkfb").innerHTML = (nw ? "<b>" + nw + (nw === 1 ? " cromo nuevo" : " cromos nuevos") + "</b>" : "Ninguno nuevo esta vez") + (gd ? ", +" + gd + " de polvo" : "") + ". Llevas " + alCount() + " de " + CARDS.length + ".";
  $("pkb").querySelector(".pkact").innerHTML = (n > 0 ? '<button class="btn" id="pknext" type="button">Abrir otro sobre (' + n + ')</button>' : "") + (n >= PK_LOTE ? '<button class="btn ghost" id="pknext5" type="button">Abrir ' + PK_LOTE + " de golpe</button>" : "") + '<button class="btn ghost" id="pkend" type="button">Ver el álbum</button>';
  var x = $("pknext"); if (x) { x.onclick = pkSealed; x.focus({ preventScroll: true }); } var x5 = $("pknext5"); if (x5) x5.onclick = function () { pkSealed(); pkTear(PK_LOTE); };
  $("pkend").onclick = function () { close($("pk")); };
}
/* ---------- polvo: forja y pase de batalla ---------- */
var ALD = { v: null, act: 0 };
function alMiss(r) { return CARDS.filter(function (e) { return rar(e) === r && !G.album.own[e.id]; }); }
function alGrant(e) { if (G.album.own[e.id]) return false; G.album.own[e.id] = Date.now(); act(); if (window.PULSO) { PULSO.add("nw", 1); if (rar(e) === 3) PULSO.add("lg", 1); } return true; }
function dustSet(v) { [].slice.call(document.querySelectorAll("[data-dust]")).forEach(function (e) { e.textContent = v; }); }
function dustFx(from, n, done) {
  if (!(n > 0)) { if (done) done(); return; }
  var pk = $("pk"), pkO = pk && pk.open, host = pkO ? pk : document.body, red = reduced();
  var tg = pkO ? $("pkdust") : [].slice.call(document.querySelectorAll("[data-dust]")).filter(function (e) { return e.getClientRects().length; })[0];
  function fin() { ALD.act--; if (done) done(); if (ALD.act > 0 || (PK && PK.pend > 0)) return; ALD.v = null; dustSet(G.album.dust); }
  ALD.act++; if (ALD.v == null) ALD.v = G.album.dust - n; dustSet(ALD.v);
  var fr = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null, sx = fr ? fr.left + fr.width / 2 : (from && from.x) || innerWidth / 2, sy = fr ? fr.top + fr.height / 2 : (from && from.y) || innerHeight / 2;
  var lab = document.createElement("div"); lab.className = "dplus"; lab.textContent = "+" + n + " ✦"; lab.style.left = sx + "px"; lab.style.top = (fr ? fr.top + 14 : sy) + "px";
  var ov = host.querySelector(":scope>.dfx"); if (!ov) { ov = document.createElement("div"); ov.className = "dfx"; host.appendChild(ov); }
  ov.appendChild(lab); lab.addEventListener("animationend", function () { lab.remove(); });
  if (red || !tg || !lab.animate) { setTimeout(function () { ALD.v += n; dustSet(ALD.v); fin(); }, 500); return; }
  var tr = tg.getBoundingClientRect(), tx = Math.min(innerWidth - 12, Math.max(12, tr.left + tr.width / 2)), ty = Math.min(innerHeight - 12, Math.max(12, tr.top + tr.height / 2));
  var m = Math.min(14, Math.max(4, Math.round(n / 4))), base = Math.floor(n / m), left = m;
  for (var i = 0; i < m; i++) (function (i) {
    var e = document.createElement("i"); e.className = "dm"; ov.appendChild(e);
    var ang = Math.random() * Math.PI * 2, rad = 24 + Math.random() * 44, bx = sx + Math.cos(ang) * rad, by = sy + Math.sin(ang) * rad - 18, share = i === m - 1 ? n - base * (m - 1) : base;
    var an = e.animate([{ transform: "translate(" + sx + "px," + sy + "px) scale(.3)", opacity: 0 }, { transform: "translate(" + bx + "px," + by + "px) scale(1)", opacity: 1, offset: 0.3 }, { transform: "translate(" + tx + "px," + ty + "px) scale(.55)", opacity: 0.95 }], { duration: 820 + Math.random() * 340, delay: 260 + i * 55, easing: "cubic-bezier(.55,.05,.35,1)", fill: "both" });
    an.onfinish = function () {
      e.remove(); ALD.v += share; dustSet(ALD.v);
      try { tg.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 220 }); } catch (x) {}
      if (--left === 0) setTimeout(fin, 120);
    };
  })(i);
}
/* ventana de confirmación y selector de cromos */
function alConfirm(h, html, ok, cb) {
  var dl = $("alcf"); if (!dl) { dl = document.createElement("dialog"); dl.id = "alcf"; dl.className = "alcf"; document.body.appendChild(dl); }
  dl.innerHTML = '<form method="dialog"><h3>' + h + "</h3>" + html + '<div class="row"><button class="btn" value="ok" id="alcok">' + ok + '</button><button class="btn ghost" value="no">Cancelar</button></div></form>';
  dl.onclose = function () { if (dl.returnValue === "ok") cb(); };
  dl.returnValue = ""; dl.showModal(); $("alcok").focus();
}
function alPicker(o) {
  var pool = alMiss(o.r).sort(function (x, y) { return ALN[x.id] - ALN[y.id]; }); if (!pool.length) { toast("Ya tienes todos los cromos de esa rareza"); return; }
  var dl = $("alpk"); if (!dl) { dl = document.createElement("dialog"); dl.id = "alpk"; dl.className = "alpk"; document.body.appendChild(dl); }
  var tema = "";
  function paint() {
    var L = pool.filter(function (e) { return !tema || String(e.tema) === tema; }), ts = [];
    pool.forEach(function (e) { if (ts.indexOf(e.tema) < 0) ts.push(e.tema); }); ts.sort(function (a, b) { return a - b; });
    dl.innerHTML = '<div class="alpkh"><div><span class="alpke">' + "★".repeat(o.r) + " " + RARN[o.r] + "</span><h3>" + esc(o.title) + "</h3><p>" + esc(o.sub) + '</p></div><button class="pkpx2" type="button" data-x aria-label="Cerrar">✕</button></div>' +
      '<label class="alpkf"><span>Tema</span><select id="alpkc"><option value="">Todos (' + pool.length + ")</option>" + ts.map(function (t) { return '<option value="' + t + '"' + (tema === String(t) ? " selected" : "") + ">" + esc(A.temaLabel(t).split(". ")[0]) + " (" + pool.filter(function (e) { return e.tema === t; }).length + ")</option>"; }).join("") + "</select></label>" +
      '<div class="al-grid alpkg">' + L.map(function (e) { return cromo(e, { owned: true }); }).join("") + "</div>";
    $("alpkc").onchange = function (ev) { tema = ev.target.value; paint(); };
    dl.querySelector("[data-x]").onclick = function () { dl.close(); };
    [].slice.call(dl.querySelectorAll(".cro")).forEach(function (b) {
      b.onclick = function () {
        var e = A.sById[b.dataset.id]; if (!e) return; dl.close();
        alConfirm(esc(o.btn || "Elegir"), '<p class="alcn"><b>' + esc(e.nombre) + "</b><span>" + "★".repeat(rar(e)) + " " + RARN[rar(e)] + '</span></p><p class="jg-note">' + o.ask + "</p>", o.btn || "Elegir", function () { o.onPick(e); });
      };
    });
  }
  paint(); dl.showModal();
}
/* decodifica los retratos antes de repartir: el giro no se frena cargando imágenes */
function pkWarm(res) {
  return Promise.all(res.map(function (r) { return new Promise(function (ok) { var u = r.e.rth || r.e.th || r.e.img; if (!u) { ok(); return; } var im = new Image(); im.src = u; (im.decode ? im.decode() : Promise.reject()).then(ok, ok); setTimeout(ok, 2200); }); }));
}
/* forja: un crisol breve y el cromo se revela con el mismo giro que los sobres */
function alReveal(cards) {
  var res = cards.map(function (e) { return { e: e, isNew: true, dust: 0 }; }); res.lote = false;
  var pk = pkEnsure(); if (!pk.open) pk.showModal();
  var q = reduced(), html = '<div class="crisol" aria-hidden="true"><i class="cg"></i>';
  for (var i = 0; i < 12; i++) html += '<i class="cm" style="--a:' + (i * 30) +"deg;--d:" + ((i % 4) * 0.09) + 's"></i>';
  $("pkb").innerHTML = html + '<i class="cf"></i></div><p class="pkn" style="margin-top:32px">Forjando…</p>'; $("pkfb").textContent = "";
  Promise.all([new Promise(function (ok) { setTimeout(ok, q ? 60 : 1300); }), pkWarm(res)]).then(function () { if (pk.open) pkDeal(res); });
}
function craftOne(e, c) { var b = G.album; if (b.own[e.id] || b.dust < c) return; b.dust -= c; alGrant(e); b.crafted = (b.crafted || 0) + 1; save(); alReveal([e]); }
/* canje desde una casilla gris del álbum */
function alCraftAsk(e) {
  var a = G.album, r = rar(e), c = COST[r];
  if (a.dust < c) { toast("Te faltan " + (c - a.dust) + " de polvo"); return; }
  alConfirm("Forjar con polvo", "<p><b>" + esc(e.nombre) + "</b> " + "★".repeat(r) + " " + RARN[r] + '</p><p class="jg-note">' + c + " ✦, te quedan " + (a.dust - c) + "</p>", "Forjar", function () { craftOne(e, c); });
}
function forjaElegir(r) {
  var a = G.album, c = FORJA.elegir[r]; if (a.dust < c) { toast("Te faltan " + (c - a.dust) + " de polvo"); return; }
  alPicker({ title: "Forjar un cromo " + RARN[r], sub: c + " ✦, tienes " + a.dust, r: r, btn: "Forjar", ask: c + " ✦, te quedan " + (a.dust - c), onPick: function (e) { craftOne(e, c); } });
}
function forjaAzar(r) {
  var a = G.album, c = FORJA.azar[r], pool = alMiss(r); if (!pool.length) { toast("Ya los tienes todos"); return; } if (a.dust < c) { toast("Te faltan " + (c - a.dust) + " de polvo"); return; }
  alConfirm("Forja al azar", "<p><b>Un cromo " + RARN[r] + '</b> que no tengas</p><p class="jg-note">' + c + " ✦, te quedan " + (a.dust - c) + "</p>", "Forjar", function () { var pl = alMiss(r); if (!pl.length) return; craftOne(pl[Math.floor(Math.random() * pl.length)], c); });
}
function forjaSobre() {
  var a = G.album, c = FORJA.sobre; if (a.dust < c) { toast("Te faltan " + (c - a.dust) + " de polvo"); return; }
  alConfirm("Forjar un sobre", "<p><b>Un sobre</b> de " + PK_N + ' cromos</p><p class="jg-note">' + c + " ✦, te quedan " + (a.dust - c) + "</p>", "Forjar", function () { var b = G.album; if (b.dust < c) return; b.dust -= c; b.bonus++; b.crafted = (b.crafted || 0) + 1; save(); toast("Sobre forjado"); renderAlbum(); });
}
/* temporadas del pase: cada una empieza de cero; sobres cada pocos niveles y cromos a elegir en el 8, 15, 22 y 25 */
var PASS = (function () { var t = [], S = { 3: 1, 6: 1, 10: 2, 13: 1, 17: 1, 20: 2 }, P = { 8: 2, 15: 2, 22: 3, 25: 3 }; for (var n = 1; n <= PASS_N; n++) t.push(P[n] ? { n: n, k: "pick", r: P[n] } : S[n] ? { n: n, k: "pack", q: S[n] } : { n: n, k: "dust", q: 10 + 5 * Math.floor((n - 1) / 7) }); return t; })();
function pDate(s, end) { var p = s.split("-").map(Number); return end ? new Date(p[0], p[1] - 1, p[2], 23, 59, 59) : new Date(p[0], p[1] - 1, p[2]); }
function pFmt(s) { var p = s.split("-").map(Number); return p[2] + " " + MESES[p[1] - 1].slice(0, 3); }
function passPhase() {
  var now = Date.now(), i; for (i = 0; i < SEASONS.length; i++) if (now >= pDate(SEASONS[i].ini) && now <= pDate(SEASONS[i].fin, 1)) return { k: "on", S: SEASONS[i] };
  for (i = 0; i < SEASONS.length; i++) if (now < pDate(SEASONS[i].ini)) return { k: "before", S: SEASONS[i] };
  return { k: "after", S: SEASONS[SEASONS.length - 1] };
}
function passDays(S) { return Math.max(1, Math.ceil((pDate(S.fin, 1) - Date.now()) / 864e5)); }
function passFrac(S) { return Math.min(1, Math.max(0, (Date.now() - pDate(S.ini)) / (pDate(S.fin, 1) - pDate(S.ini)))); }
function passLbl(t) { return t.k === "dust" ? t.q + " de polvo" : t.k === "pack" ? t.q + (t.q === 1 ? " sobre" : " sobres") : RARN[t.r].charAt(0).toUpperCase() + RARN[t.r].slice(1) + " a elegir"; }
/* al cambiar de temporada se entregan solos los premios que quedaron sin reclamar (los cromos a elegir quedan pendientes) */
function passSync() {
  try {
    var ph = passPhase(); if (ph.k !== "on") return null; var S = ph.S, a = G.album, p = a.pass, x = G.xp;
    if (p.s !== S.id) {
      if (p.s) {
        var l = Math.min(PASS_N, Math.max(0, Math.floor(((p.last || p.x0 || 0) - (p.x0 || 0)) / PASS_XP))), d = 0, sb = 0, pk = 0;
        PASS.forEach(function (t) { if (t.n > l || p.c[t.n]) return; if (t.k === "pick") { p.pend.push(t.r); pk++; } else if (t.k === "dust") d += t.q; else sb += t.q; });
        a.dust += d; a.bonus += sb;
        var bits = [d ? d + " de polvo" : "", sb ? sb + (sb === 1 ? " sobre" : " sobres") : "", pk ? pk + (pk === 1 ? " cromo" : " cromos") + " a elegir" : ""].filter(Boolean);
        p.note = bits.length ? "Los premios que dejaste sin reclamar te los hemos entregado: " + bits.join(", ") + "." : "";
      }
      p.s = S.id; p.x0 = x; p.c = {}; p.seen = 0; save();
    }
    p.last = x; return S;
  } catch (e) { return null; }
}
function passXP() { return Math.max(0, G.xp - (G.album.pass.x0 || 0)); }
function passLvl() { return passSync() ? Math.min(PASS_N, Math.floor(passXP() / PASS_XP)) : 0; }
function passRdy() { try { var l = passLvl(), p = G.album.pass; return PASS.filter(function (t) { return t.n <= l && !p.c[t.n]; }).length + p.pend.length; } catch (e) { return 0; } }
function passPick(r, done) {
  if (!alMiss(r).length) { done(false); return; }
  alPicker({ title: "Cromo " + RARN[r] + " a elegir", sub: "Premio del pase", r: r, ask: "Premio del pase", onPick: function (e) { if (G.album.own[e.id]) return; alGrant(e); done(true); save(); alReveal([e]); } });
}
function passClaim(n, src) {
  var a = G.album, t = PASS[n - 1], p = a.pass; if (!t || passLvl() < n || p.c[n]) return;
  if (t.k === "pick") {
    if (!alMiss(t.r).length) { p.c[n] = Date.now(); a.dust += COST[t.r]; save(); toast("Ya los tienes todos: " + COST[t.r] + " de polvo"); renderAlbum(); return; }
    passPick(t.r, function (ok) { if (ok) p.c[n] = Date.now(); }); return;
  }
  var r = src && src.getBoundingClientRect ? src.getBoundingClientRect() : null, pt = r ? { x: r.left + r.width / 2, y: r.top + r.height * 0.35 } : null;
  p.c[n] = Date.now();
  if (t.k === "dust") { a.dust += t.q; save(); ALD.v = a.dust - t.q; renderAlbum(); dustFx(pt, t.q); }
  else { a.bonus += t.q; save(); renderAlbum(); var e = document.querySelector('.pz-t[data-n="' + n + '"] .pz-c'); if (e) { e.classList.add("pop"); setTimeout(function () { e.classList.remove("pop"); }, 800); } toast("+" + t.q + (t.q === 1 ? " sobre" : " sobres")); }
}
function passPend(i) { var a = G.album, r = a.pass.pend[i]; if (!r) return; passPick(r, function (ok) { if (ok) a.pass.pend.splice(i, 1); }); }
function passClaimAll() {
  var a = G.album, p = a.pass, l = passLvl(), d = 0, sb = 0, picks = 0;
  PASS.forEach(function (t) { if (t.n > l || p.c[t.n]) return; if (t.k === "pick") { picks++; return; } p.c[t.n] = Date.now(); if (t.k === "dust") d += t.q; else sb += t.q; });
  a.dust += d; a.bonus += sb; save(); ALD.v = d ? a.dust - d : null; renderAlbum();
  if (sb) toast("+" + sb + (sb === 1 ? " sobre" : " sobres") + (d ? " y " + d + " de polvo" : ""));
  if (d) { var g = document.querySelector(".alds"), r = g && g.getBoundingClientRect(); dustFx(r ? { x: innerWidth / 2, y: r.bottom + 160 } : null, d); }
  else if (picks && !sb) toast("Te queda un cromo por elegir");
}
/* aviso de temporada nueva (una vez por temporada) */
function passIntro() {
  try {
    var ph = passPhase(); if (ph.k !== "on") return; var S = passSync(), p = G.album.pass; if (!S || p.seen === S.id) return;
    if (document.querySelector("dialog[open]") || A.route.last !== "album") { setTimeout(passIntro, 4000); return; }
    var dl = $("pzi"); if (!dl) { dl = document.createElement("dialog"); dl.id = "pzi"; dl.className = "pzi"; dl.setAttribute("aria-label", "Pase de batalla"); document.body.appendChild(dl); }
    var d = passDays(S);
    dl.innerHTML = '<form method="dialog"><span class="pz-tag">Temporada ' + S.id + "</span><h2>" + (S.id === 1 ? "Empieza el pase de batalla" : "Nuevo pase de batalla") + '</h2><p class="pzi-d">' + pFmt(S.ini) + " – " + pFmt(S.fin) + '</p><p class="pzi-c"><b>' + d + "</b> " + (d === 1 ? "día" : "días") + ' restantes</p><p class="pzi-r">' + PASS_N + " niveles, uno cada " + PASS_XP + " XP</p>" + (p.note ? '<p class="pzi-x">' + esc(p.note) + "</p>" : "") +
      '<div class="row"><button class="btn" value="go">Ver el pase</button><button class="btn ghost" value="no">Luego</button></div></form>';
    dl.onclose = function () { p.seen = S.id; p.note = ""; save(); if (dl.returnValue === "go") { ALT = "pass"; if (A.route.last === "album") renderAlbum(); else location.hash = "#album"; } };
    dl.returnValue = ""; dl.showModal();
  } catch (e) {}
}

/* ---------- la página del álbum ---------- */
var ALT = "col", ALF = { e: "", r: "" };
function stars(r) { return "★".repeat(r); }
function passArt(t) { return t.k === "dust" ? '<span class="pz-a dust"><i>✦</i></span>' : t.k === "pack" ? '<span class="pz-a pack"><i class="pz-sb"></i>' + (t.q > 1 ? "<em>×" + t.q + "</em>" : "") + "</span>" : '<span class="pz-a pick"><i class="pz-cb">?</i></span>'; }
function passOff(ph) { var S = ph.S, b = ph.k === "before"; return '<section class="pz-hero"><div class="pz-top"><div class="pz-id"><span class="pz-tag">Temporada ' + S.id + '</span><h2>Pase de batalla</h2><p class="pz-dt">' + (b ? "Empieza el " + pFmt(S.ini) : "Temporada terminada") + "</p></div></div></section>"; }
function passHTML() {
  var ph = passPhase(); if (ph.k !== "on") return passOff(ph);
  var S = ph.S, a = G.album, p = a.pass, c = p.c, l = passLvl(), x = passXP(), into = x - l * PASS_XP, full = l >= PASS_N, rd = passRdy(), d = passDays(S), nx = PASS.filter(function (t) { return t.n > l; })[0];
  function tile(t) {
    var st = c[t.n] ? "done" : t.n <= l ? "rdy" : t.n === l + 1 ? "nxt" : "lock", lb = passLbl(t), sm = st === "done" ? "Reclamado" : st === "rdy" ? "Reclamar" : (t.n * PASS_XP - x) + " XP";
    return '<div class="pz-t ' + st + '" data-n="' + t.n + '"><span class="pz-nd">' + (st === "done" ? "✓" : t.n) + '</span><button type="button" class="pz-c" data-pn="' + t.n + '"' + (st === "rdy" ? "" : " disabled") + ' aria-label="Nivel ' + t.n + ": " + lb + ". " + sm + '">' + passArt(t) + "<b>" + lb + "</b><small>" + sm + "</small>" + (t.k === "pick" ? '<span class="pz-st">' + stars(t.r) + "</span>" : "") + "</button></div>";
  }
  return '<section class="pz-hero"><div class="pz-top"><div class="pz-id"><span class="pz-tag">Temporada ' + S.id + '</span><h2>Pase de batalla</h2><p class="pz-dt">' + pFmt(S.ini) + " – " + pFmt(S.fin) + '</p></div><div class="pz-cd"><b>' + d + "</b><span>" + (d === 1 ? "día" : "días") + "<br>restantes</span></div></div>" +
    '<div class="pz-tb" role="img" aria-label="Tiempo de la temporada"><i style="width:' + (passFrac(S) * 100).toFixed(1) + '%"></i></div>' +
    '<div class="pz-lv"><div class="pz-n"><small>Nivel</small><b>' + l + "</b><em>/ " + PASS_N + '</em></div><div class="pz-xp"><div class="pz-xb"><i style="width:' + (full ? 100 : into / PASS_XP * 100).toFixed(1) + '%"></i></div><p>' + (full ? "Completado" : "<b>" + into + "</b> / " + PASS_XP + " XP") + (nx ? ", Nivel " + nx.n + ": " + passLbl(nx) : "") + "</p></div>" +
    (rd ? '<button class="btn pz-claim" id="passall" type="button">Reclamar ' + rd + "</button>" : "") + "</div></section>" +
    (p.pend.length ? '<div class="pz-pend"><span class="pz-tag y">Por elegir</span>' + p.pend.map(function (r, i) { return '<button type="button" class="btn jg-sm" data-pp="' + i + '">' + stars(r) + " " + RARN[r] + "</button>"; }).join("") + "</div>" : "") +
    '<div class="pz-railw"><button class="pz-arr" type="button" data-ra="-1" aria-label="Niveles anteriores">‹</button><div class="pz-rail" id="pzrail">' + PASS.map(tile).join("") + '</div><button class="pz-arr" type="button" data-ra="1" aria-label="Niveles siguientes">›</button></div>';
}
var SVGI = {
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="m9 12 2 2 4-4"/></svg>',
  dice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r=".9" fill="currentColor"/><circle cx="15" cy="15" r=".9" fill="currentColor"/><circle cx="12" cy="12" r=".9" fill="currentColor"/><circle cx="15" cy="9" r=".9" fill="currentColor"/><circle cx="9" cy="15" r=".9" fill="currentColor"/></svg>',
  pk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="1.8"/><path d="M5 6.5h14M9 12h6"/></svg>',
  pass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4M5 5h12l-2.5 3.5L17 12H5"/></svg>',
  forja: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h11a4 4 0 0 0 4-4H8M6 9v3a3 3 0 0 0 3 3h2v3H8v3h8v-3h-3v-3"/></svg>',
  col: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="11" height="15" rx="1.8"/><path d="M17 8.5 19.5 9l-2 11"/></svg>'
};
function forjaHTML() {
  var a = G.album, d = a.dust, m = [0, alMiss(1).length, alMiss(2).length, alMiss(3).length];
  function gem(at, r, cost) { var no = !m[r], low = d < cost; return '<button type="button" class="fj-b" ' + at + '="' + r + '"' + (no || low ? " disabled" : "") + '><span class="fj-s">' + stars(r) + '</span><span class="fj-rn">' + RARN[r].charAt(0).toUpperCase() + RARN[r].slice(1) + '</span><span class="fj-c"><b>' + cost + "</b> ✦</span>" + (no ? "<small>Completa</small>" : low ? "<small>Faltan " + (cost - d) + "</small>" : "") + "</button>"; }
  var sb = d < FORJA.sobre;
  return '<section class="pz-hero fj-hero"><div class="pz-top"><div class="pz-id"><span class="pz-tag">Forja</span><div class="fj-pile"><b data-dust>' + (ALD.v != null ? ALD.v : d) + '</b><span>de polvo</span></div></div><div class="fj-rate"><small>Cada repetido da</small><p><span><b>' + DUST[1] + "</b>" + stars(1) + "</span><span><b>" + DUST[2] + "</b>" + stars(2) + "</span><span><b>" + DUST[3] + "</b>" + stars(3) + "</span></p></div></div></section>" +
    '<div class="fj-g"><section class="fj"><span class="fj-ic">' + SVGI.ok + "</span><h3>Elegir</h3><div class=\"fj-r\">" + [1, 2, 3].map(function (r) { return gem("data-fe", r, FORJA.elegir[r]); }).join("") + "</div></section>" +
    '<section class="fj"><span class="fj-ic">' + SVGI.dice + "</span><h3>Al azar</h3><div class=\"fj-r\">" + [1, 2, 3].map(function (r) { return gem("data-fa", r, FORJA.azar[r]); }).join("") + "</div></section>" +
    '<section class="fj"><span class="fj-ic">' + SVGI.pk + '</span><h3>Sobre</h3><div class="fj-r one"><button type="button" class="fj-b sb1" id="fjs"' + (sb ? " disabled" : "") + '><span class="fj-s"><i class="pz-sb"></i></span><span class="fj-rn">' + PK_N + ' cromos</span><span class="fj-c"><b>' + FORJA.sobre + "</b> ✦</span>" + (sb ? "<small>Faltan " + (FORJA.sobre - d) + "</small>" : "") + "</button></div></section></div>";
}
var ALX = {};
function renderAlbum() {
  var V = $("v-album"); if (!V) return;
  var a = G.album, own = a.own, tot = CARDS.length, k = alCount(), n = alPacks(), t = todayKey(), canDaily = a.day !== t, pr = passRdy();
  var by = function (r) { var all = CARDS.filter(function (e) { return rar(e) === r; }); return [all.filter(function (e) { return own[e.id]; }).length, all.length]; };
  var c1 = by(1), c2 = by(2), c3 = by(3), dv = ALD.v != null ? ALD.v : a.dust;
  var L = CARDS.filter(function (e) { return (!ALF.e || (ALF.e === "si" ? own[e.id] : !own[e.id])) && (!ALF.r || String(rar(e)) === ALF.r); });
  var temas = {}; L.forEach(function (e) { (temas[e.tema] = temas[e.tema] || []).push(e); });
  var groups = Object.keys(temas).map(Number).sort(function (x, y) { return x - y; }).map(function (tn) {
    var all = CARDS.filter(function (e) { return e.tema === tn; }), got = all.filter(function (e) { return own[e.id]; }).length;
    return '<div class="alt" style="' + A.tsty(tn) + '">' + A.lam(tn) + "<h3><span>Tema " + tn + "</span> " + esc(A.temaName[tn]) + "</h3><p>" + (got === all.length ? "Completo" : got + " de " + all.length) + "</p></div>" + (function () {
      var T = temas[tn].sort(function (x, y) { return ALN[x.id] - ALN[y.id]; }), v = !ALF.e && !ALF.r && !ALX[tn] ? T.filter(function (e) { return own[e.id]; }) : T, f = T.length - v.length;
      return (v.length ? '<div class="al-grid" style="' + A.tsty(tn) + '">' + v.map(function (e) { return cromo(e, { owned: !!own[e.id] }); }).join("") + "</div>" : "") + (f ? '<button class="btn ghost alx" type="button" data-alx="' + tn + '">Ver ' + (f === 1 ? "el que falta" : "los " + f + " que faltan") + "</button>" : "");
    })();
  }).join("");
  var body = ALT === "pass" ? passHTML() : ALT === "forja" ? forjaHTML() :
    '<div class="al-f"><label>Mostrar<select id="ale"><option value="">Todos</option><option value="si">Conseguidos</option><option value="no">Por descubrir</option></select></label><label>Rareza<select id="alr"><option value="">Todas</option><option value="1">★ Común</option><option value="2">★★ Rara</option><option value="3">★★★ Legendaria</option></select></label>' + (ALF.e || ALF.r ? '<span class="jg-note">' + L.length + (L.length === 1 ? " cromo" : " cromos") + "</span>" : "") + "</div>" +
    (groups || '<p class="lead">Ningún cromo con esos filtros.</p>') +
    '<details class="more"><summary>Cómo funcionan los sobres</summary><div class="more-b"><p>Cada sobre trae ' + PK_N + " cromos. Con " + PK_LOTE + " sobres puedes abrirlos de golpe: salen también " + PK_N + ", con al menos una legendaria y " + PK_MIN + ' raras o mejores. Un repetido se convierte en polvo, que se gasta en la Forja.</p><p>En cada carta: obras citadas (OBR), tema (TEM), siglo (SIG), años de vida (VID), disciplinas (DIS) y ciudades (CIU).</p></div></details>';
  V.innerHTML = '<div class="vh"><h2 id="h-al">Álbum</h2></div>' +
    '<div class="alsum al-sum"><div class="al1"><p class="gr"><b>' + k + "</b> de " + tot + ' cromos</p><ul class="brs">' + [["Comunes", c1], ["Raras", c2], ["Legendarias", c3]].map(function (x) { return "<li><span>" + x[0] + '</span><span class="br"><i style="width:' + (x[1][0] / x[1][1] * 100).toFixed(1) + '%"></i></span><b>' + x[1][0] + " de " + x[1][1] + "</b></li>"; }).join("") + "</ul></div>" +
    '<div class="al2"><div class="mini"><span class="sb" aria-hidden="true"><i class="pz-sb"></i></span><div><h2><b>' + n + "</b> " + (n === 1 ? "sobre" : "sobres") + ' por abrir</h2><p>Uno cada ' + AL_XP + ' XP y otro de regalo al día.</p></div></div><div class="row"><button class="btn" id="alopen" type="button"' + (n ? "" : " disabled") + '>Abrir un sobre</button>' + (n >= PK_LOTE ? '<button class="btn ghost" id="alopen5" type="button">Abrir ' + PK_LOTE + " de golpe</button>" : "") + (canDaily ? '<button class="btn ghost" id="aldaily" type="button">Sobre del día</button>' : '<span class="jg-note">Hoy ya has cogido el de regalo.</span>') + "</div></div></div>" +
    '<div class="alseg" role="tablist" aria-label="Secciones del álbum"><span class="tabs"><button type="button" role="tab" data-at="col" aria-selected="' + (ALT === "col") + '">' + SVGI.col + 'Colección</button><button type="button" role="tab" data-at="pass" aria-selected="' + (ALT === "pass") + '">' + SVGI.pass + "Pase de batalla" + (pr ? '<i class="dot" aria-label="' + pr + ' por reclamar"></i>' : "") + '</button><button type="button" role="tab" data-at="forja" aria-selected="' + (ALT === "forja") + '">' + SVGI.forja + 'Forja</button></span><span class="alds"><b data-dust>' + dv + "</b> polvo</span></div>" + body;
  [].slice.call(V.querySelectorAll("[data-at]")).forEach(function (b) { b.onclick = function () { ALT = b.dataset.at; renderAlbum(); var tb = V.querySelector(".alseg"); if (tb && scrollY > tb.offsetTop) scrollTo(0, Math.max(0, tb.offsetTop - 60)); }; });
  if (ALT === "col") {
    $("ale").value = ALF.e; $("alr").value = ALF.r;
    ["ale", "alr"].forEach(function (i) { $(i).onchange = function () { ALF.e = $("ale").value; ALF.r = $("alr").value; renderAlbum(); }; });
  } else if (ALT === "pass") {
    [].slice.call(V.querySelectorAll("[data-pn]")).forEach(function (b) { b.onclick = function () { passClaim(+b.dataset.pn, b); }; });
    [].slice.call(V.querySelectorAll("[data-pp]")).forEach(function (b) { b.onclick = function () { passPend(+b.dataset.pp); }; });
    var pa = $("passall"); if (pa) pa.onclick = passClaimAll;
    var rl = $("pzrail"); if (rl) {
      var cur = rl.querySelector('.pz-t[data-n="' + Math.min(PASS_N, Math.max(1, passLvl())) + '"]'); if (cur) rl.scrollLeft = Math.max(0, cur.offsetLeft - (rl.clientWidth - cur.offsetWidth) / 2);
      [].slice.call(V.querySelectorAll("[data-ra]")).forEach(function (b) { b.onclick = function () { rl.scrollBy({ left: +b.dataset.ra * rl.clientWidth * 0.8, behavior: "smooth" }); }; });
    }
  } else {
    [].slice.call(V.querySelectorAll("[data-fe]")).forEach(function (b) { b.onclick = function () { forjaElegir(+b.dataset.fe); }; });
    [].slice.call(V.querySelectorAll("[data-fa]")).forEach(function (b) { b.onclick = function () { forjaAzar(+b.dataset.fa); }; });
    var fs = $("fjs"); if (fs) fs.onclick = forjaSobre;
  }
  [].slice.call(V.querySelectorAll("[data-alx]")).forEach(function (b) { b.onclick = function () { ALX[b.dataset.alx] = 1; var y = scrollY; renderAlbum(); scrollTo(0, y); }; });
  $("alopen").onclick = function () { pkShow(); }; var o5 = $("alopen5"); if (o5) o5.onclick = function () { pkShow(PK_LOTE); };
  var dd = $("aldaily"); if (dd) dd.onclick = function () { if (G.album.day === t) return; G.album.day = t; G.album.bonus++; save(); toast("Sobre del día añadido"); renderAlbum(); };
  [].slice.call(V.querySelectorAll(".al-grid .cro")).forEach(function (b) {
    b.onclick = function () { var e = A.sById[b.dataset.id]; if (!e) return; if (G.album.own[e.id]) location.hash = "#a-" + e.id; else alCraftAsk(e); };
  });
}

/* ---------- compartir mi perfil como imagen (rango, racha, álbum y legendarias) ---------- */
function loadImg(src) { return new Promise(function (res) { if (!src) return res(null); var i = new Image(); i.crossOrigin = "anonymous"; i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; }); }
function wrapTxt(x, t, maxW, maxL) { var ws = String(t).split(" "), L = [], l = ""; ws.forEach(function (w) { var q = l ? l + " " + w : w; if (x.measureText(q).width > maxW && l) { L.push(l); l = w; } else l = q; }); if (l) L.push(l); if (L.length > maxL) { L.length = maxL; L[maxL - 1] = L[maxL - 1].replace(/\s*\S*$/, "") + "…"; } return L; }
async function perfilCanvas() {
  try{await Promise.all(["900 60px Archivo","700 30px Archivo","600 30px Archivo"].map(function(f){return document.fonts.load(f)}))}catch(e){}
  var r = rankInfo(), own = G.album.own, tot = CARDS.length, got = alCount(), todas = CARDS.filter(function (e) { return own[e.id] && rar(e) === 3; }), NLEG = todas.length, leg = todas.sort(function (a, b) { return own[b.id] - own[a.id]; }).slice(0, 4);
  var W=1080,H=1350,M=72,cv=document.createElement("canvas");cv.width=W;cv.height=H;var x=cv.getContext("2d");
  var F=function(w,s,an){x.font=w+(an?" extra-condensed ":" ")+s+"px Archivo, Arial, sans-serif"};
  x.fillStyle="#0c5a44";x.fillRect(0,0,W,H);x.fillStyle="#fff";x.textAlign="left";x.textBaseline="alphabetic";
  F(600,34);x.fillText("Historia del Arte, PAU Madrid",M,110);
  var fs=230;F(900,fs,1);while(x.measureText(r.name).width>W-2*M&&fs>70){fs-=6;F(900,fs,1)}
  x.fillText(r.name,M-4,170+fs*.84);var y=170+fs*.84+76;
  F(600,38);x.fillText(nf(G.xp)+" XP",M,y);
  y=600;x.fillRect(M,y,W-2*M,6);
  [[String(streak()), "días seguidos"], [got + "/" + tot, "cromos"], [String(G.hoy.n || 0), "sesiones"]].forEach(function(c,i){var px=M+i*(W-2*M)/3;F(900,118,1);x.fillText(c[0],px,y+128,(W-2*M)/3-24);F(500,28);x.fillText(c[1],px,y+172)});
  y=836;x.globalAlpha=.3;x.fillRect(M,y,W-2*M,12);x.globalAlpha=1;x.fillRect(M,y,Math.max(12,(W-2*M)*got/Math.max(1,tot)),12);
  F(700,30);x.fillText(NLEG?"Mis legendarias: "+NLEG:"Todavía sin cromos legendarios",M,908);
  var gap=20,cw=(W-2*M-3*gap)/4,chh=290,y0=938;
  for(var i=0;i<4;i++){var p=leg[i],ax=M+i*(cw+gap);
    if(!p){x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=2;x.strokeRect(ax+1,y0+1,cw-2,chh-2);continue}
    x.save();x.beginPath();x.rect(ax,y0,cw,chh);x.clip();x.fillStyle="#000";x.fillRect(ax,y0,cw,chh);
    var im=await loadImg(p.ret || p.img);if(im){var s=Math.max(cw/im.width,chh/im.height);x.drawImage(im,ax+(cw-im.width*s)/2,y0,im.width*s,im.height*s)}else{F(900,110,1);x.fillStyle="#fff";x.fillText(p.nombre.charAt(0),ax+16,y0+120)}
    F(700,24);var L=wrapTxt(x,p.nombre,cw-24,2),al=L.length*28+22;x.fillStyle="#fff";x.fillRect(ax,y0+chh-al,cw,al);x.fillStyle="#000";
    L.forEach(function(t,k){x.fillText(t,ax+12,y0+chh-al+32+k*28)});x.restore();x.fillStyle="#fff"}
  F(600,28);x.fillText("artepau.pages.dev",M,H-56);
  return cv
}
async function compartirPerfil(btn) {
  if (btn) { btn.disabled = true; btn.dataset.t = btn.textContent; btn.textContent = "Preparando…"; }
  try {
    var cv = await perfilCanvas(), r = rankInfo(), blob = await new Promise(function (res) { cv.toBlob(res, "image/png"); }); if (!blob) throw 0;
    var f = new File([blob], "mi-perfil-arte.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: "Historia del Arte, PAU", text: "Soy " + r.name + " en Historia del Arte, PAU" }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    toast("Perfil guardado como imagen");
  } catch (e) { toast("No se ha podido crear la imagen."); }
  finally { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.t || "Compartir mi perfil"; } }
}
A.perfilCanvas = perfilCanvas;
document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-sharep]"); if (b) { e.preventDefault(); compartirPerfil(b); } });
A.hooks.album = renderAlbum;

/* ============================================================
   CLASIFICACIÓN ANÓNIMA
   ============================================================ */
var LBS = { d: null, tab: "xpT", busy: false, err: "", t: 0 };
function lbId() { if (!G.lb.id) { var a = new Uint8Array(12); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.floor(Math.random() * 256); }); G.lb.id = [].slice.call(a).map(function (x) { return x.toString(16).padStart(2, "0"); }).join(""); save(); } return G.lb.id; }
function lbPayload() { return { id: lbId(), xp: G.xp, streak: streak(), cards: alCount(), badges: G.hoy.n || 0, mins: minTot() }; }
var LB_CK = "arte_lbcache";
function lbCacheGet() { try { var o = JSON.parse(localStorage.getItem(LB_CK) || "null"); return o && o.d && o.t ? o : null; } catch (e) { return null; } }
function lbCacheSet(d) { try { localStorage.setItem(LB_CK, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {} }
function lbAgo(t) { var m = Math.max(1, Math.round((Date.now() - t) / 6e4)); return m < 60 ? m + " min" : (m < 1440 ? Math.round(m / 60) + " h" : Math.round(m / 1440) + " d"); }
function lbCall(method, q, body, hdr) {
  var c = window.AbortController ? new AbortController() : null, to = setTimeout(function () { c && c.abort(); }, 8000);
  var h = Object.assign(body ? { "content-type": "application/json" } : {}, hdr || {});
  return fetch(LB_URL + (q || ""), { method: method, signal: c ? c.signal : undefined, headers: h, body: body ? JSON.stringify(body) : undefined })
    .then(function (r) { return r.json().catch(function () { return null; }); })
    .then(function (j) { return j || { ok: false, error: "Respuesta no válida del servidor." }; })
    .catch(function () { return { ok: false, net: true, error: "No se pudo conectar con el servidor de la clasificación. A veces tu operador lo bloquea los días de partido; el resto de la web sigue funcionando." }; })
    .then(function (j) { clearTimeout(to); return j; });
}
function lbLoad() {
  LBS.busy = true; LBS.err = "";
  if (!LBS.d) { var cc = lbCacheGet(); if (cc) { LBS.d = cc.d; LBS.stale = cc.t; } }
  if (A.route.last === "clasif") renderClasif();
  var q = G.lb.on ? "&id=" + G.lb.id : "";
  return lbCall("GET", q).then(function (j) { return !j.ok && j.net ? lbCall("GET", q) : j; }).then(function (j) {
    LBS.busy = false; if (j.ok) { LBS.d = j; LBS.t = Date.now(); LBS.stale = 0; lbCacheSet(j); } else LBS.err = j.error || "Error";
    if (A.route.last === "clasif") renderClasif();
  });
}
function lbPush() { if (!G.lb.on) return Promise.resolve(null); return lbCall("POST", "", lbPayload()).then(function (j) { if (j.ok) { LBS.d = j; LBS.t = Date.now(); LBS.stale = 0; lbCacheSet(j); } return j; }); }
function lbRow(r, i, tab, me) {
  var mine = !!(me && r.xp === me.xp && r.streak === me.streak && r.cards === me.cards && r.mins === me.mins && r.wxp === me.wxp), d = r.streak + (r.streak === 1 ? " día" : " días");
  var m = { xpT: nf(r.xp) + " XP", wk: nf(r.wxp) + " XP", streak: d, cards: r.cards + " cromos" }[tab], sub = { xpT: d + " seguidos, " + r.cards + " cromos", wk: nf(r.xp) + " en total", streak: nf(r.xp) + " XP", cards: nf(r.xp) + " XP" }[tab];
  return "<li" + (mine ? ' class="me"' : "") + "><b>" + (i + 1) + "</b><span>" + m + (mine ? ", tú" : "") + "</span><small>" + sub + "</small></li>";
}
function renderClasif() {
  var V = $("v-clasif"); if (!V) return;
  var on = !!G.lb.on, d = LBS.d, tab = LBS.tab, me = d && d.me, list = (d && d[tab]) || [];
  var tabs = [["xpT", "Total"], ["wk", "Esta semana"], ["streak", "Racha"], ["cards", "Cromos"]];
  var rk = { xpT: me && me.rank, wk: me && me.rankW, streak: me && me.rankS, cards: me && me.rankC }[tab];
  var vt = function (x) { return { xpT: nf(x.xp) + " XP", wk: nf(x.wxp) + " XP", streak: x.streak + (x.streak === 1 ? " día" : " días"), cards: x.cards + " cromos" }[tab]; };
  var yo = function (r) { return !!(me && r.xp === me.xp && r.streak === me.streak && r.cards === me.cards && r.mins === me.mins && r.wxp === me.wxp); };
  var pod = list.length >= 3 ? '<ol class="pod">' + [1, 0, 2].map(function (i) { var m = yo(list[i]); return '<li class="p' + (i + 1) + (m ? " me" : "") + '"><b>' + vt(list[i]) + "</b><span>" + (m ? "Tú" : (i + 1) + ".º") + "</span></li>"; }).join("") + "</ol>" : "";
  V.innerHTML = '<div class="vh"><h2 id="h-cl">La clase</h2></div><section class="ss" id="pulso"></section><section class="ss"><h2>' + (on && me ? "Vas " + me.rank + ".º en el ranking" : "El ranking") + "</h2><div>" +
    (on ? '<div class="line"><p>' + (me ? "De " + d.n + ", con " + nf(me.xp) + " puntos. Esta semana, " + nf(me.wxp) + "." : (LBS.busy ? "Cargando…" : "Aún sin sincronizar.")) + '</p><div class="row"><button class="btn ghost" id="lbup" type="button">Actualizar</button><button class="btn ghost" id="lbout" type="button">Salir</button></div></div>'
      : '<div class="line"><p>Es voluntario y anónimo: se publican tus puntos, tu racha y tus cromos, sin nombre. Puedes salir cuando quieras.</p><button class="btn" id="lbjoin" type="button">Entrar en el ranking</button></div><p class="stats" id="lbmsg" role="alert"></p>') +
    (LBS.err && (!d || LBS.stale) ? '<p class="stats">' + esc(LBS.err) + (d ? " Datos de hace " + lbAgo(LBS.stale) + "." : "") + ' <button class="linkbtn" id="lbretry" type="button">Reintentar</button></p>' : "") +
    (d || LBS.busy ? '<div class="jg-seg" role="tablist" aria-label="Ordenar por">' + tabs.map(function (t) { return '<button type="button" role="tab" data-lt="' + t[0] + '" aria-current="' + (tab === t[0]) + '">' + t[1] + "</button>"; }).join("") + "</div>" +
      (list.length ? '<div class="rkg">' + pod + '<ol class="rk"' + (pod ? ' start="4"' : "") + ">" + list.slice(pod ? 3 : 0).map(function (r, i) { return lbRow(r, i + (pod ? 3 : 0), tab, me); }).join("") + "</ol></div>" : '<p class="stats">' + (LBS.busy ? "Cargando…" : "Todavía no hay nadie.") + "</p>") : "") +
    '<details class="more cl-mod"><summary>Moderación, para el profesor</summary><div class="more-b"><div class="form"><div class="field"><label for="mdt">Clave</label><input id="mdt" type="password" autocomplete="off"></div><button class="btn ghost" id="mdgo" type="button">Cargar filas</button><button class="btn ghost" id="mdall" type="button">Vaciar clasificación</button></div><div id="mdl"></div></div></details></div></section>';
  if (window.PULSO) PULSO.render($("pulso"));
  [].slice.call(V.querySelectorAll("[data-lt]")).forEach(function (b) { b.onclick = function () { LBS.tab = b.dataset.lt; renderClasif(); }; });
  var rt = $("lbretry"); if (rt) rt.onclick = function () { lbLoad(); };
  var up = $("lbup"); if (up) up.onclick = function () { up.disabled = true; lbPush().then(function (j) { toast(j && !j.ok ? (j.error || "No se pudo actualizar.") : "Puntos actualizados"); lbLoad(); }); };
  var out = $("lbout"); if (out) out.onclick = function () {
    if (!out.dataset.sure) { out.dataset.sure = "1"; out.textContent = "¿Seguro? Pulsa otra vez"; return; }
    lbCall("DELETE", "&id=" + lbId()).then(function (j) { if (j.ok) { G.lb.on = 0; save(); LBS.d = null; toast("Has salido del ranking"); lbLoad(); } else toast(j.error || "No se pudo salir."); });
  };
  var jn = $("lbjoin"); if (jn) jn.onclick = function () {
    jn.disabled = true; $("lbmsg").textContent = "Entrando…"; lbId(); G.lb.on = 1;
    lbCall("POST", "", lbPayload()).then(function (j) {
      if (j.ok) { save(); LBS.d = j; LBS.t = Date.now(); toast("Estás en el ranking"); lbLoad(); }
      else { G.lb.on = 0; jn.disabled = false; $("lbmsg").textContent = j.error || "No se pudo entrar."; }
    });
  };
  modInit();
}
function modInit() {
  var t = $("mdt"), L = $("mdl"); if (!t) return;
  try { t.value = sessionStorage.getItem("arte_mod") || ""; } catch (e) {}
  var hd = function () { return { "x-admin": t.value }; };
  $("mdgo").onclick = function () {
    try { sessionStorage.setItem("arte_mod", t.value); } catch (e) {}
    lbCall("GET", "", null, hd()).then(function (j) {
      if (!j.ok) { L.textContent = j.error; return; }
      if (!j.xpT.length || !j.xpT[0].id) { L.textContent = j.xpT.length ? "Clave incorrecta." : "No hay filas."; return; }
      L.innerHTML = '<table class="jg-tbl"><thead><tr><th>Puesto</th><th>XP</th><th>Racha</th><th>Cromos</th><th>Estudio</th><th></th></tr></thead><tbody>' + j.xpT.map(function (r, i) { return "<tr><td>" + (i + 1) + "</td><td>" + nf(r.xp) + "</td><td>" + r.streak + "</td><td>" + r.cards + "</td><td>" + fmtMin(r.mins) + '</td><td><button class="btn ghost jg-sm" data-x="' + esc(r.id) + '" type="button">Retirar</button></td></tr>'; }).join("") + "</tbody></table>";
      [].slice.call(L.querySelectorAll("[data-x]")).forEach(function (b) {
        b.onclick = function () {
          if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "¿Seguro?"; return; }
          lbCall("DELETE", "&id=" + encodeURIComponent(b.dataset.x), null, hd()).then(function (k) { if (k.ok) { b.closest("tr").remove(); toast("Fila retirada"); } else toast(k.error || "No autorizado"); });
        };
      });
    });
  };
  $("mdall").onclick = function () {
    var b = this; if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "¿Seguro? Pulsa otra vez"; return; }
    lbCall("DELETE", "&all=1", null, hd()).then(function (k) { b.dataset.sure = ""; b.textContent = "Vaciar clasificación"; toast(k.ok ? "Clasificación vaciada" : (k.error || "No autorizado")); });
  };
}
A.hooks.clasif = function () { if (!LBS.d || Date.now() - LBS.t > 20000) lbLoad(); else renderClasif(); };

/* ---------- aviso ---------- */
function toast(m) {
  var t = $("jgToast"); if (!t) { t = document.createElement("div"); t.id = "jgToast"; t.className = "jg-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = m; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("on"); }, 2800);
}
A.jg = { G: G, toast: toast, renderHoy: renderHoy, hoyState: hoyState, rankInfo: rankInfo, streak: streak };
A.inits.push(function () { save(); setTimeout(passIntro, 1800); });
})();

(function () {
  'use strict';

  /* ---------- producten ---------- */
  var PRODUCTS = [
    { id: 'o05', group: 'olie', name: '0,5 liter', full: 'Olijfolie extra vergine, blik 0,5 L', chip: 'Olie 0,5 L', price: 20 },
    { id: 'o1', group: 'olie', name: '1 liter', full: 'Olijfolie extra vergine, blik 1 L', chip: 'Olie 1 L', price: 30 },
    { id: 'o2', group: 'olie', name: '2 liter', full: 'Olijfolie extra vergine, blik 2 L', chip: 'Olie 2 L', price: 55 },
    { id: 'o3', group: 'olie', name: '3 liter', full: 'Olijfolie extra vergine, blik 3 L', chip: 'Olie 3 L', price: 75 },
    { id: 'w1', group: 'wijn', name: 'Primitivo', sub: 'rood', full: 'Primitivo (rood), doos', chip: 'Primitivo', dot: '#5E1020' },
    { id: 'w2', group: 'wijn', name: 'Negroamaro', sub: 'rood', full: 'Negroamaro (rood), doos', chip: 'Negroamaro', dot: '#4A0E1A' },
    { id: 'w3', group: 'wijn', name: 'Susumaniello', sub: 'rood', full: 'Susumaniello (rood), doos', chip: 'Susumaniello', dot: '#7A1A2E' },
    { id: 'w4', group: 'wijn', name: 'Verdeca', sub: 'wit', full: 'Verdeca (wit), doos', chip: 'Verdeca', dot: '#E3D38A' },
    { id: 'w5', group: 'wijn', name: 'Negroamaro', sub: 'rosé', full: 'Negroamaro (rosé), doos', chip: 'Negroamaro rosé', dot: '#E9A9A2' },
    { id: 'lc', group: 'limoncello', name: 'Limoncello', sub: 'uit Puglia', full: 'Limoncello', chip: 'Limoncello' }
  ];
  var PAGES = ['home', 'assortiment', 'verhaal', 'lijst'];
  var ALIAS = { contact: 'lijst', bestellen: 'assortiment', puglia: 'verhaal' };
  var WA = 'https://wa.me/31682670111?text=';
  var MAIL = 'juupbiesboer@gmail.com';

  var state = { qty: {}, anders: false, name: '', wishes: '' };
  try {
    var saved = JSON.parse(localStorage.getItem('cv-lijst') || 'null');
    if (saved && typeof saved === 'object') { state.qty = saved.qty || {}; state.anders = !!saved.anders; }
  } catch (e) {}
  function save() { try { localStorage.setItem('cv-lijst', JSON.stringify({ qty: state.qty, anders: state.anders })); } catch (e) {} }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function euro(n) { return '€ ' + n + ',-'; }
  function q(id) { return state.qty[id] || 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function stepper(id, full) {
    var n = q(id);
    return '<div class="step' + (n ? ' on' : '') + '">' +
      '<button type="button" data-dec="' + id + '"' + (n ? '' : ' disabled') + ' aria-label="Eén ' + esc(full) + ' eraf">−</button>' +
      '<span aria-live="polite">' + n + '</span>' +
      '<button type="button" data-inc="' + id + '" aria-label="Eén ' + esc(full) + ' erbij">+</button></div>';
  }
  function menuRow(p) {
    var name = '<span class="mrow-name">' + (p.dot ? '<span class="dot" style="background:' + p.dot + '"></span>' : '') +
      '<b>' + esc(p.name) + '</b>' + (p.sub ? '<small>' + esc(p.sub) + '</small>' : '') + '</span>';
    var price = p.price ? '<span class="mrow-price">' + euro(p.price) + '</span>' : '<span class="mrow-price ask">op aanvraag</span>';
    return '<div class="mrow">' + name + '<span class="mrow-dots" aria-hidden="true"></span>' + price + stepper(p.id, p.full) + '</div>';
  }

  function chosen() {
    var items = PRODUCTS.filter(function (p) { return q(p.id) > 0; }).map(function (p) {
      var n = q(p.id);
      return { id: p.id, p: p, n: n, name: p.full, chip: n + '× ' + p.chip, price: p.price ? euro(p.price * n) : 'prijs volgt' };
    });
    if (state.anders) items.push({ id: 'anders', name: 'Iets anders (zie opmerking)', chip: 'Iets anders', price: '' });
    return items;
  }
  function oilTotal() { return PRODUCTS.reduce(function (s, p) { return s + (p.price ? p.price * q(p.id) : 0); }, 0); }
  function listRow(it) {
    return '<div class="lrow"><b>' + esc(it.name) + '</b>' + (it.p ? stepper(it.id, it.name) : '') +
      '<span class="pr">' + esc(it.price) + '</span>' +
      '<button type="button" class="x" data-remove="' + it.id + '" aria-label="' + esc(it.name) + ' van je lijst verwijderen">✕</button></div>';
  }
  function chipRow(it) {
    return '<button type="button" class="chip" data-remove="' + it.id + '" aria-label="' + esc(it.name) + ' van je lijst verwijderen">' + esc(it.chip) + '<span aria-hidden="true">✕</span></button>';
  }

  function message() {
    var items = chosen(), name = state.name.trim(), wishes = state.wishes.trim();
    var msg = name ? 'Hallo Casa Vinolio! Ik ben ' + name + '.' : 'Hallo Casa Vinolio!';
    if (items.length) {
      msg += '\n\nIk wil graag bestellen:';
      items.forEach(function (it) {
        msg += it.p ? '\n- ' + it.n + '× ' + it.p.full + (it.p.price ? ' (' + euro(it.p.price * it.n) + ')' : '') : '\n- Iets anders (zie hieronder)';
      });
      var t = oilTotal();
      if (t > 0) msg += '\n\nTotaal olijfolie: ' + euro(t);
    }
    if (wishes) msg += '\n\n' + wishes;
    if (!items.length && !wishes) msg += '\n\nIk wil graag iets bestellen.';
    if (name) msg += '\n\nGroeten, ' + name;
    return msg;
  }

  function render() {
    var items = chosen(), total = oilTotal();
    var flags = { hasList: items.length > 0, noList: items.length === 0, hasOilTotal: total > 0 };
    document.querySelectorAll('[data-if]').forEach(function (el) { var k = el.getAttribute('data-if'); if (k in flags) el.hidden = !flags[k]; });
    document.querySelectorAll('[data-list]').forEach(function (el) {
      var k = el.getAttribute('data-list');
      if (k === 'chosen') el.innerHTML = items.map(listRow).join('');
      else if (k === 'chips') el.innerHTML = items.map(chipRow).join('');
      else el.innerHTML = PRODUCTS.filter(function (p) { return p.group === k; }).map(menuRow).join('');
    });
    document.querySelectorAll('[data-bind="listCount"]').forEach(function (el) { el.textContent = items.length; });
    document.querySelectorAll('[data-bind="oilTotal"]').forEach(function (el) { el.textContent = euro(total); });
    document.querySelectorAll('[data-action="anders"]').forEach(function (el) {
      el.setAttribute('aria-pressed', String(state.anders));
      el.textContent = state.anders ? '✓ Iets anders op je lijst' : '+ Iets anders';
    });
    var msg = message();
    document.querySelectorAll('[data-href="wa"]').forEach(function (el) { el.href = WA + encodeURIComponent(msg); });
    document.querySelectorAll('[data-href="mail"]').forEach(function (el) {
      el.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Bestelling Casa Vinolio') + '&body=' + encodeURIComponent(msg);
    });
  }

  /* ---------- pagina's ---------- */
  var current = 'home';
  function showPage(page) {
    page = ALIAS[page] || page;
    if (PAGES.indexOf(page) < 0) page = 'home';
    current = page;
    document.querySelectorAll('.page').forEach(function (el) { el.hidden = el.getAttribute('data-page') !== page; });
    document.querySelectorAll('[data-tab]').forEach(function (el) {
      if (el.getAttribute('data-tab') === page) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
    var titles = { home: 'Casa Vinolio · Olijfolie van eigen bomen uit Puglia', assortiment: 'Assortiment · Casa Vinolio', verhaal: 'Het verhaal · Casa Vinolio', lijst: 'Mijn lijst · Casa Vinolio' };
    document.title = titles[page];
    window.scrollTo(0, 0);
    requestAnimationFrame(onScroll);
  }
  function route() {
    var h = (location.hash || '#home').slice(1);
    if (h === 'bestel') { showPage('home'); setTimeout(function () { scrollToId('bestel'); }, 50); return; }
    showPage(h);
  }
  function scrollToId(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.scrollY - 70;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a');
    if (!t) return;
    var go = t.getAttribute('data-go');
    if (go) { e.preventDefault(); if (location.hash === '#' + go) showPage(go); else location.hash = go; return; }
    var st = t.getAttribute('data-scrollto');
    if (st) {
      e.preventDefault();
      if (current !== 'home') { history.replaceState(null, '', '#home'); showPage('home'); setTimeout(function () { scrollToId(st); }, 60); }
      else scrollToId(st);
      return;
    }
    var inc = t.getAttribute('data-inc'), dec = t.getAttribute('data-dec'), rem = t.getAttribute('data-remove');
    if (inc) state.qty[inc] = Math.min(99, q(inc) + 1);
    else if (dec) state.qty[dec] = Math.max(0, q(dec) - 1);
    else if (rem) { if (rem === 'anders') state.anders = false; else state.qty[rem] = 0; }
    else if (t.getAttribute('data-action') === 'anders') state.anders = !state.anders;
    else if (t.getAttribute('data-gate') === 'yes') {
      try { localStorage.setItem('cv-18', '1'); } catch (err) {}
      document.querySelectorAll('[data-if="showGate"]').forEach(function (el) { el.hidden = true; });
      document.documentElement.style.overflow = '';
      return;
    } else if (t.getAttribute('data-gate') === 'no') {
      document.querySelectorAll('[data-if="gateDenied"]').forEach(function (el) { el.hidden = false; });
      return;
    } else return;
    save();
    render();
  });

  var naam = document.getElementById('naam'), wensen = document.getElementById('wensen');
  if (naam) naam.addEventListener('input', function () { state.name = naam.value; render(); });
  if (wensen) wensen.addEventListener('input', function () { state.wishes = wensen.value; render(); });

  /* ---------- scroll-effecten ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vh = window.innerHeight;
  function progress(el) {
    var r = el.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
  }

  // woorden
  var wordsP = document.querySelector('[data-words] p');
  var words = [];
  if (wordsP) {
    wordsP.innerHTML = wordsP.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join(' ');
    words = wordsP.querySelectorAll('.w');
  }

  // kaart
  var META = {"views": {"italia": [186.5, 482.8, 665.1, 781.6], "puglia": [594.1, 839.4, 257.3, 184], "ostuni": [721, 883.9, 90, 112], "europa": [0, 0, 1000, 1250]}, "points": {"ostuni": [766, 939.9], "texel": [175.6, 110.7], "denhelder": [173.6, 117.2], "bari": [728.1, 916.6], "lecce": [798.4, 962.8], "brindisi": [785, 944.9]}, "km": 1674};
  var V = META.views;
  var OP = META.points.ostuni;
  V.ostuni = [OP[0] - 85, OP[1] - 62, 170, 124];
  V.europa = [110, 70, 790, 1190];
  var mapSvg = document.querySelector('[data-map]');
  var mapSec = document.querySelector('[data-mapstory]');
  var mapArc = mapSvg ? mapSvg.querySelector('.mp-arc') : null;
  var cards = document.querySelectorAll('.map-card');
  var dots = document.querySelectorAll('[data-dot]');
  var markers = document.querySelectorAll('.mk');
  var KF = [[0, 'italia'], [0.16, 'italia'], [0.3, 'puglia'], [0.44, 'puglia'], [0.58, 'ostuni'], [0.7, 'ostuni'], [0.86, 'europa'], [1, 'europa']];
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function lerpView(a, b, t) {
    var ca = [a[0] + a[2] / 2, a[1] + a[3] / 2], cb = [b[0] + b[2] / 2, b[1] + b[3] / 2];
    var w = Math.exp(Math.log(a[2]) + (Math.log(b[2]) - Math.log(a[2])) * t);
    var h = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * t);
    var cx = ca[0] + (cb[0] - ca[0]) * t, cy = ca[1] + (cb[1] - ca[1]) * t;
    return [cx - w / 2, cy - h / 2, w, h];
  }
  function viewAt(p) {
    for (var i = 0; i < KF.length - 1; i++) {
      if (p <= KF[i + 1][0]) {
        var t = (p - KF[i][0]) / Math.max(0.0001, KF[i + 1][0] - KF[i][0]);
        return lerpView(V[KF[i][1]], V[KF[i + 1][1]], ease(clamp(t, 0, 1)));
      }
    }
    return V.europa.slice();
  }
  function placeMap(p) {
    if (!mapSvg) return;
    var t = viewAt(p);
    var cw = mapSvg.clientWidth, ch = mapSvg.clientHeight;
    // vrije ruimte naast (desktop) of boven (mobiel) de tekstkaart
    var ax, ay, aw, ah;
    if (cw > 980) { ax = cw * 0.42; ay = ch * 0.1; aw = cw * 0.52; ah = ch * 0.8; }
    else { ax = cw * 0.05; ay = ch * 0.08; aw = cw * 0.9; ah = ch * 0.44; }
    var sc = Math.min(aw / t[2], ah / t[3]);
    var tcx = t[0] + t[2] / 2, tcy = t[1] + t[3] / 2;
    var v = [tcx - (ax + aw / 2) / sc, tcy - (ay + ah / 2) / sc, cw / sc, ch / sc];
    mapSvg.setAttribute('viewBox', v.map(function (n) { return n.toFixed(2); }).join(' '));
    var s = sc, ox = 0, oy = 0;
    var step = p < 0.23 ? 0 : p < 0.51 ? 1 : p < 0.78 ? 2 : 3;
    markers.forEach(function (m) {
      var k = m.getAttribute('data-pt'), pt = META.points[k];
      m.style.left = ((pt[0] - v[0]) * s + ox) + 'px';
      m.style.top = ((pt[1] - v[1]) * s + oy) + 'px';
      var vis = k === 'ostuni' ? step >= 1 : k === 'texel' ? p > 0.8 : (step === 1 || step === 2);
      m.style.opacity = vis ? 1 : 0;
    });
    cards.forEach(function (c) { c.classList.toggle('on', +c.getAttribute('data-step') === step); });
    dots.forEach(function (d) { d.classList.toggle('on', +d.getAttribute('data-dot') <= step); });
    if (mapArc) mapArc.style.setProperty('--arc', String(1 - clamp((p - 0.76) / 0.16, 0, 1)));
  }

  var heroImg = document.querySelector('[data-hero-img]'), heroIn = document.querySelector('[data-hero-in]');
  var reveal = document.querySelector('[data-reveal]');
  var wordsSec = document.querySelector('[data-words]');
  var closeImg = document.querySelector('[data-par]');
  var ticking = false;

  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (current === 'home') {
      if (heroImg && !reduce && y < vh * 1.2) {
        heroImg.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0)';
        heroIn.style.transform = 'translate3d(0,' + (y * 0.35).toFixed(1) + 'px,0)';
        heroIn.style.opacity = String(clamp(1 - y / (vh * 0.8), 0, 1));
      }
      if (reveal) {
        var p = reduce ? 1 : progress(reveal);
        var g = clamp(p / 0.62, 0, 1), ge = 1 - Math.pow(1 - g, 3);
        reveal.style.setProperty('--rx', ((1 - ge) * 30).toFixed(2) + '%');
        reveal.style.setProperty('--ry', ((1 - ge) * 24).toFixed(2) + '%');
        reveal.style.setProperty('--rs', (1.25 - 0.25 * ge).toFixed(3));
        reveal.style.setProperty('--rd', (0.38 * clamp((p - 0.45) / 0.3, 0, 1)).toFixed(3));
        reveal.style.setProperty('--rt', clamp((p - 0.55) / 0.22, 0, 1).toFixed(3));
      }
      if (wordsSec && words.length) {
        var r = wordsSec.getBoundingClientRect();
        var wp = reduce ? 1 : clamp((vh * 0.82 - r.top) / (r.height * 0.75), 0, 1);
        var nOn = Math.round(wp * words.length);
        for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < nOn);
      }
      if (closeImg && !reduce) {
        var cr = closeImg.parentElement.getBoundingClientRect();
        var cp = clamp((vh - cr.top) / (vh + cr.height), 0, 1);
        closeImg.style.transform = 'translate3d(0,' + ((cp - 0.5) * 12).toFixed(2) + '%,0)';
      }
    }
    if (current === 'verhaal' && mapSec) placeMap(progress(mapSec));
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; onScroll(); });

  // binnenkomen bij scrollen
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add(en.target.hasAttribute('data-teaser') ? 'seen' : 'in'); io.unobserve(en.target); } });
    }, { threshold: 0.18 });
    document.querySelectorAll('.rv, [data-teaser]').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 18+ ---------- */
  var ok18 = false;
  try { ok18 = localStorage.getItem('cv-18') === '1'; } catch (e) {}
  document.querySelectorAll('[data-if="showGate"]').forEach(function (el) { el.hidden = ok18; });
  document.querySelectorAll('[data-if="gateDenied"]').forEach(function (el) { el.hidden = true; });
  if (!ok18) document.documentElement.style.overflow = 'hidden';

  window.addEventListener('hashchange', route);
  route();
  render();
})();

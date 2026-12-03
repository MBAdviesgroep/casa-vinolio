(function () {
  'use strict';

  /* ---------- assortiment ---------- */
  var OIL = [
    { id: 'o05', size: '0,5 liter', price: 20 },
    { id: 'o1', size: '1 liter', price: 30 },
    { id: 'o2', size: '2 liter', price: 55 },
    { id: 'o3', size: '3 liter', price: 75 }
  ];
  var WINES = [
    { id: 'w1', name: 'Primitivo', type: 'Rood', dot: '#5E1020', img: 'p-primitivo.jpg', text: 'De bekendste rode druif van Puglia.' },
    { id: 'w2', name: 'Negroamaro', type: 'Rood', dot: '#4A0E1A', img: 'p-negroamaro.jpg', text: 'Donkere druif uit de Salento, de hak van de laars.' },
    { id: 'w3', name: 'Susumaniello', type: 'Rood', dot: '#7A1A2E', img: 'p-susumaniello.jpg', text: 'Een oude, zeldzame druif uit de omgeving van Brindisi.' },
    { id: 'w4', name: 'Verdeca', type: 'Wit', dot: '#E3D38A', img: 'p-verdeca.jpg', text: 'Witte druif uit het hart van Puglia, rond de Itria-vallei.' },
    { id: 'w5', name: 'Negroamaro rosé', type: 'Rosé', dot: '#E9A9A2', img: 'p-rosato.jpg', text: 'Rosé van Negroamaro, een klassieker uit de Salento.' }
  ];
  var ITEMS = {};
  OIL.forEach(function (o) { ITEMS[o.id] = { name: 'Olijfolie extra vergine', sub: 'Blik ' + o.size, price: o.price, img: 'p-olie.jpg', msg: 'Olijfolie extra vergine, blik ' + o.size.replace(' liter', ' L') }; });
  WINES.forEach(function (w) { ITEMS[w.id] = { name: w.name, sub: w.type + ' · per doos', img: w.img, msg: w.name + ' (' + w.type.toLowerCase() + '), doos' }; });
  ITEMS.lc = { name: 'Limoncello', sub: 'Uit Puglia', img: 'p-limoncello.jpg', msg: 'Limoncello' };
  var ORDER = OIL.map(function (o) { return o.id; }).concat(WINES.map(function (w) { return w.id; }), ['lc']);

  var PAGES = ['home', 'assortiment', 'verhaal', 'winkelwagen'];
  var ALIAS = { contact: 'winkelwagen', lijst: 'winkelwagen', bestellen: 'assortiment', puglia: 'verhaal' };
  var WA = 'https://wa.me/31682670111?text=';
  var MAIL = 'juupbiesboer@gmail.com';

  var state = { qty: {}, anders: false, size: 'o1', ship: 'bezorgen' };
  try {
    var saved = JSON.parse(localStorage.getItem('cv-lijst') || 'null');
    if (saved && typeof saved === 'object') { state.qty = saved.qty || {}; state.anders = !!saved.anders; }
  } catch (e) {}
  function save() { try { localStorage.setItem('cv-lijst', JSON.stringify({ qty: state.qty, anders: state.anders })); } catch (e) {} }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function euro(n) { return '€ ' + n + ',-'; }
  function q(id) { return state.qty[id] || 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function $(s) { return document.querySelector(s); }
  function $$(s) { return document.querySelectorAll(s); }

  function stepper(id, label) {
    var n = q(id);
    return '<div class="step on"><button type="button" data-dec="' + id + '" aria-label="Eén ' + esc(label) + ' eraf">−</button>' +
      '<span aria-live="polite">' + n + '</span><button type="button" data-inc="' + id + '" aria-label="Eén ' + esc(label) + ' erbij">+</button></div>';
  }
  function buy(id, label) {
    return q(id) ? '<div class="incart">' + stepper(id, label) + '<span>in je winkelwagen</span></div>'
      : '<button type="button" class="btn" data-add="' + id + '">In winkelwagen</button>';
  }

  function cartItems() {
    var list = ORDER.filter(function (id) { return q(id) > 0; }).map(function (id) {
      var it = ITEMS[id], n = q(id);
      return { id: id, it: it, n: n, line: it.price ? euro(it.price * n) : 'op aanvraag' };
    });
    return list;
  }
  function oilTotal() { return OIL.reduce(function (s, o) { return s + o.price * q(o.id); }, 0); }
  function countAll() { return ORDER.reduce(function (s, id) { return s + q(id); }, 0) + (state.anders ? 1 : 0); }

  function cartRow(c) {
    return '<div class="crow"><img src="assets/' + c.it.img + '" alt="">' +
      '<div class="crow-name"><b>' + esc(c.it.name) + '</b><span>' + esc(c.it.sub) + (c.it.price ? ' · ' + euro(c.it.price) + ' per stuk' : '') + '</span>' +
      '<button type="button" class="crow-x" data-remove="' + c.id + '">Verwijderen</button></div>' +
      stepper(c.id, c.it.name + ' ' + c.it.sub) + '<b class="crow-sum">' + esc(c.line) + '</b></div>';
  }
  function andersRow() {
    return '<div class="crow"><span class="crow-ph" aria-hidden="true">?</span><div class="crow-name"><b>Iets anders uit Puglia</b><span>Beschrijf het in je opmerking</span>' +
      '<button type="button" class="crow-x" data-remove="anders">Verwijderen</button></div><span></span><b class="crow-sum">op aanvraag</b></div>';
  }

  function message() {
    var g = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
    var name = g('naam'), contact = g('contact'), adres = g('adres'), wishes = g('wensen');
    var items = cartItems();
    var msg = 'Hallo Casa Vinolio! Ik wil graag bestellen:';
    if (!items.length && !state.anders) msg = 'Hallo Casa Vinolio! Ik heb een vraag.';
    items.forEach(function (c) { msg += '\n- ' + c.n + '× ' + c.it.msg + (c.it.price ? ' (' + euro(c.it.price * c.n) + ')' : ''); });
    if (state.anders) msg += '\n- Iets anders (zie opmerking)';
    var t = oilTotal();
    if (t) msg += '\n\nTotaal olijfolie: ' + euro(t);
    if (items.length || state.anders) msg += '\n\nOntvangen: ' + (state.ship === 'ophalen' ? 'ophalen' : 'bezorgen');
    if (state.ship !== 'ophalen' && adres) msg += '\nAdres: ' + adres;
    if (name) msg += '\nNaam: ' + name;
    if (contact) msg += '\nContact: ' + contact;
    if (wishes) msg += '\n\nOpmerking: ' + wishes;
    return msg;
  }

  function render() {
    var items = cartItems(), total = oilTotal(), count = countAll();
    var hasList = items.length > 0 || state.anders;
    var flags = { hasList: hasList, noList: !hasList, hasOilTotal: total > 0, showBar: hasList && current !== 'winkelwagen' };
    $$('[data-if]').forEach(function (el) { var k = el.getAttribute('data-if'); if (k in flags) el.hidden = !flags[k]; });

    var sizes = $('[data-sizes]');
    if (sizes) sizes.innerHTML = OIL.map(function (o) {
      var on = state.size === o.id;
      return '<button type="button" role="radio" aria-checked="' + on + '" class="size' + (on ? ' on' : '') + '" data-size="' + o.id + '"><b>' + o.size + '</b><span>' + euro(o.price) + '</span>' + (q(o.id) ? '<i>' + q(o.id) + '×</i>' : '') + '</button>';
    }).join('');
    var bo = $('[data-buy="oil"]');
    if (bo) bo.innerHTML = buy(state.size, 'blik ' + OIL.filter(function (o) { return o.id === state.size; })[0].size);
    var bl = $('[data-buy="lc"]');
    if (bl) bl.innerHTML = buy('lc', 'limoncello');
    var wines = $('[data-wines]');
    if (wines) wines.innerHTML = WINES.map(function (w) {
      return '<article class="wcard"><div class="wcard-img"><img src="assets/' + w.img + '" alt="Wijn: ' + esc(w.name) + '" loading="lazy"></div>' +
        '<div class="wcard-body"><p class="wtype"><span class="dot" style="background:' + w.dot + '"></span>' + w.type + ' · per doos</p>' +
        '<h3>' + esc(w.name) + '</h3><p>' + esc(w.text) + '</p><div class="wcard-buy"><span class="muted">Prijs op aanvraag</span>' + buy(w.id, w.name) + '</div></div></article>';
    }).join('');

    var cart = $('[data-list="cart"]');
    if (cart) cart.innerHTML = items.map(cartRow).join('') + (state.anders ? andersRow() : '');

    $$('[data-bind="cartCount"]').forEach(function (el) { el.textContent = count; });
    $$('[data-bind="oilTotal"]').forEach(function (el) { el.textContent = euro(total); });
    var asks = items.filter(function (c) { return !c.it.price; }).length + (state.anders ? 1 : 0);
    $$('[data-bind="askNote"]').forEach(function (el) { el.textContent = asks ? 'prijs volgt' : '–'; });
    $$('[data-action="anders"]').forEach(function (el) {
      el.setAttribute('aria-pressed', String(state.anders));
      el.textContent = state.anders ? '✓ In je winkelwagen' : '+ Iets anders';
    });
    var addr = $('[data-addr]');
    if (addr) addr.hidden = state.ship === 'ophalen';
    updateLinks();
  }
  function updateLinks() {
    var msg = message();
    $$('[data-href="wa"]').forEach(function (el) { el.href = WA + encodeURIComponent(msg); });
    $$('[data-href="mail"]').forEach(function (el) {
      el.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Bestelling Casa Vinolio') + '&body=' + encodeURIComponent(msg);
    });
  }

  var toastT;
  function toast(txt) {
    var t = $('[data-toast]');
    if (!t) return;
    t.textContent = txt;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  /* ---------- pagina's ---------- */
  var current = 'home';
  function showPage(page, anchor) {
    page = ALIAS[page] || page;
    if (PAGES.indexOf(page) < 0) page = 'home';
    current = page;
    $$('.page').forEach(function (el) { el.hidden = el.getAttribute('data-page') !== page; });
    $$('[data-tab]').forEach(function (el) {
      if (el.getAttribute('data-tab') === page) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
    var titles = { home: 'Casa Vinolio · Olijfolie, wijn en limoncello uit Puglia', assortiment: 'Assortiment · Casa Vinolio', verhaal: 'Het verhaal · Casa Vinolio', winkelwagen: 'Winkelwagen · Casa Vinolio' };
    document.title = titles[page];
    render();
    if (anchor) setTimeout(function () { scrollToId(anchor); }, 40);
    else window.scrollTo(0, 0);
    requestAnimationFrame(onScroll);
  }
  var pendingAnchor = null;
  function route() {
    var h = (location.hash || '#home').slice(1);
    var a = pendingAnchor; pendingAnchor = null;
    if (['olijfolie', 'wijn', 'limoncello'].indexOf(h) >= 0) { showPage('assortiment', h); return; }
    showPage(h, a);
  }
  function scrollToId(id) {
    var el = document.getElementById(id);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a');
    if (!t) return;
    var go = t.getAttribute('data-go'), anchor = t.getAttribute('data-anchor');
    if (go) {
      e.preventDefault();
      if (location.hash === '#' + go) showPage(go, anchor);
      else { pendingAnchor = anchor; location.hash = go; }
      return;
    }
    if (anchor) { e.preventDefault(); scrollToId(anchor); return; }
    var add = t.getAttribute('data-add'), inc = t.getAttribute('data-inc'), dec = t.getAttribute('data-dec'), rem = t.getAttribute('data-remove'), size = t.getAttribute('data-size');
    if (size) { state.size = size; render(); return; }
    if (add) { state.qty[add] = q(add) + 1; toast(ITEMS[add].name + ' toegevoegd aan je winkelwagen'); }
    else if (inc) state.qty[inc] = Math.min(99, q(inc) + 1);
    else if (dec) state.qty[dec] = Math.max(0, q(dec) - 1);
    else if (rem) { if (rem === 'anders') state.anders = false; else state.qty[rem] = 0; }
    else if (t.getAttribute('data-action') === 'anders') { state.anders = !state.anders; if (state.anders) toast('Iets anders toegevoegd aan je winkelwagen'); }
    else if (t.getAttribute('data-gate') === 'yes') {
      try { localStorage.setItem('cv-18', '1'); } catch (err) {}
      $$('[data-if="showGate"]').forEach(function (el) { el.hidden = true; });
      document.documentElement.style.overflow = '';
      return;
    } else if (t.getAttribute('data-gate') === 'no') {
      $$('[data-if="gateDenied"]').forEach(function (el) { el.hidden = false; });
      return;
    } else return;
    save();
    render();
  });
  document.addEventListener('input', function (e) { if (e.target.closest('.summary')) updateLinks(); });
  document.addEventListener('change', function (e) {
    if (e.target.name === 'ship') { state.ship = e.target.value; render(); }
  });

  /* ---------- scroll-effecten ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vh = window.innerHeight;
  function progress(el) { var r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - vh), 0, 1); }

  var META = {"views": {"italia": [186.5, 482.8, 665.1, 781.6], "puglia": [594.1, 839.4, 257.3, 184], "ostuni": [721, 883.9, 90, 112], "europa": [0, 0, 1000, 1250]}, "points": {"ostuni": [766, 939.9], "nl": [191.8, 170.3], "bari": [728.1, 916.6], "lecce": [798.4, 962.8], "brindisi": [785, 944.9]}, "km": 1581};
  var V = META.views;
  var OP = META.points.ostuni;
  V.ostuni = [OP[0] - 85, OP[1] - 62, 170, 124];
  V.europa = [110, 70, 790, 1190];
  var mapSvg = $('[data-map]'), mapSec = $('[data-mapstory]');
  var mapArc = mapSvg ? mapSvg.querySelector('.mp-arc') : null;
  var cards = $$('.map-card'), dots = $$('[data-dot]'), markers = $$('.mk');
  var KF = [[0, 'italia'], [0.16, 'italia'], [0.3, 'puglia'], [0.44, 'puglia'], [0.58, 'ostuni'], [0.7, 'ostuni'], [0.86, 'europa'], [1, 'europa']];
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function lerpView(a, b, t) {
    var ca = [a[0] + a[2] / 2, a[1] + a[3] / 2], cb = [b[0] + b[2] / 2, b[1] + b[3] / 2];
    var w = Math.exp(Math.log(a[2]) + (Math.log(b[2]) - Math.log(a[2])) * t);
    var h = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * t);
    return [ca[0] + (cb[0] - ca[0]) * t - w / 2, ca[1] + (cb[1] - ca[1]) * t - h / 2, w, h];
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
    var cw = mapSvg.clientWidth, ch = mapSvg.clientHeight, ax, ay, aw, ah;
    if (cw > 980) { ax = cw * 0.42; ay = ch * 0.1; aw = cw * 0.52; ah = ch * 0.8; }
    else { ax = cw * 0.05; ay = ch * 0.08; aw = cw * 0.9; ah = ch * 0.44; }
    var sc = Math.min(aw / t[2], ah / t[3]);
    var v = [t[0] + t[2] / 2 - (ax + aw / 2) / sc, t[1] + t[3] / 2 - (ay + ah / 2) / sc, cw / sc, ch / sc];
    mapSvg.setAttribute('viewBox', v.map(function (n) { return n.toFixed(2); }).join(' '));
    var step = p < 0.23 ? 0 : p < 0.51 ? 1 : p < 0.78 ? 2 : 3;
    markers.forEach(function (m) {
      var k = m.getAttribute('data-pt'), pt = META.points[k];
      m.style.left = ((pt[0] - v[0]) * sc) + 'px';
      m.style.top = ((pt[1] - v[1]) * sc) + 'px';
      var vis = k === 'ostuni' ? step >= 1 : k === 'nl' ? p > 0.8 : (step === 1 || step === 2);
      m.style.opacity = vis ? 1 : 0;
    });
    cards.forEach(function (c) { c.classList.toggle('on', +c.getAttribute('data-step') === step); });
    dots.forEach(function (d) { d.classList.toggle('on', +d.getAttribute('data-dot') <= step); });
    if (mapArc) mapArc.style.setProperty('--arc', String(1 - clamp((p - 0.76) / 0.16, 0, 1)));
  }

  var heroImg = $('[data-hero-img]'), heroIn = $('[data-hero-in]'), closeImg = $('[data-par]');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (current === 'home' && !reduce) {
      if (heroImg && y < vh * 1.2) {
        heroImg.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0)';
        heroIn.style.transform = 'translate3d(0,' + (y * 0.3).toFixed(1) + 'px,0)';
        heroIn.style.opacity = String(clamp(1 - y / (vh * 0.85), 0, 1));
      }
      if (closeImg) {
        var cr = closeImg.parentElement.getBoundingClientRect();
        var cp = clamp((vh - cr.top) / (vh + cr.height), 0, 1);
        closeImg.style.transform = 'translate3d(0,' + ((cp - 0.5) * 12).toFixed(2) + '%,0)';
      }
    }
    if (current === 'verhaal' && mapSec) placeMap(progress(mapSec));
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; onScroll(); });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add(en.target.hasAttribute('data-teaser') ? 'seen' : 'in'); io.unobserve(en.target); } });
    }, { threshold: 0.15 });
    $$('.rv, [data-teaser]').forEach(function (el) { io.observe(el); });
  } else {
    $$('.rv').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 18+ ---------- */
  var ok18 = false;
  try { ok18 = localStorage.getItem('cv-18') === '1'; } catch (e) {}
  $$('[data-if="showGate"]').forEach(function (el) { el.hidden = ok18; });
  $$('[data-if="gateDenied"]').forEach(function (el) { el.hidden = true; });
  if (!ok18) document.documentElement.style.overflow = 'hidden';

  window.addEventListener('hashchange', route);
  route();
})();

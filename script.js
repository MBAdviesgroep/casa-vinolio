(function () {
  'use strict';

  var PRODUCTS = [
    { id: 'o05', group: 'olie', short: '0,5 liter', full: 'Olijfolie extra vergine, blik 0,5 L', chip: 'Olie 0,5 L', price: 20 },
    { id: 'o1', group: 'olie', short: '1 liter', full: 'Olijfolie extra vergine, blik 1 L', chip: 'Olie 1 L', price: 30 },
    { id: 'o2', group: 'olie', short: '2 liter', full: 'Olijfolie extra vergine, blik 2 L', chip: 'Olie 2 L', price: 55 },
    { id: 'o3', group: 'olie', short: '3 liter', full: 'Olijfolie extra vergine, blik 3 L', chip: 'Olie 3 L', price: 75 },
    { id: 'w1', group: 'wijn', short: 'Primitivo', sub: 'Rood', full: 'Primitivo (rood), doos', chip: 'Primitivo', dot: '#5E1020' },
    { id: 'w2', group: 'wijn', short: 'Negroamaro', sub: 'Rood', full: 'Negroamaro (rood), doos', chip: 'Negroamaro', dot: '#4A0E1A' },
    { id: 'w3', group: 'wijn', short: 'Susumaniello', sub: 'Rood', full: 'Susumaniello (rood), doos', chip: 'Susumaniello', dot: '#7A1A2E' },
    { id: 'w4', group: 'wijn', short: 'Verdeca', sub: 'Wit', full: 'Verdeca (wit), doos', chip: 'Verdeca', dot: '#E3D38A' },
    { id: 'w5', group: 'wijn', short: 'Negroamaro', sub: 'Rosé', full: 'Negroamaro (rosé), doos', chip: 'Negroamaro rosé', dot: '#E9A9A2' },
    { id: 'lc', group: 'limoncello', short: 'Limoncello', full: 'Limoncello', chip: 'Limoncello' }
  ];
  var PAGES = ['home', 'assortiment', 'verhaal', 'bestellen', 'contact'];
  var WA = 'https://wa.me/31682670111?text=';
  var MAIL = 'juupbiesboer@gmail.com';

  var state = { qty: {}, anders: false, name: '', wishes: '' };
  try {
    var saved = JSON.parse(localStorage.getItem('cv-lijst') || 'null');
    if (saved && typeof saved === 'object') {
      state.qty = saved.qty || {};
      state.anders = !!saved.anders;
    }
  } catch (e) {}
  function save() {
    try { localStorage.setItem('cv-lijst', JSON.stringify({ qty: state.qty, anders: state.anders })); } catch (e) {}
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function euro(n) { return '€ ' + n + ',-'; }
  function q(id) { return state.qty[id] || 0; }

  var STEP_BTN = 'class="cv-sbtn" style="width: 46px; height: 46px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 22px; line-height: 1"';
  function stepper(p) {
    var n = q(p.id);
    var on = n > 0;
    return '<div class="cv-stepper" style="display: inline-flex; align-items: center; border-radius: 999px; border: 1px solid ' + (on ? '#7A1626' : '#1F2410') +
      '; background-color: ' + (on ? '#7A1626' : 'transparent') + '; color: ' + (on ? '#FFFFFF' : '#1F2410') + '">' +
      '<button type="button" ' + STEP_BTN + ' data-dec="' + p.id + '"' + (on ? '' : ' disabled') + ' aria-label="Eén ' + esc(p.full) + ' eraf">−</button>' +
      '<span aria-live="polite" style="min-width: 26px; text-align: center; font-size: 17px; font-weight: 600">' + n + '</span>' +
      '<button type="button" ' + STEP_BTN + ' data-inc="' + p.id + '" aria-label="Eén ' + esc(p.full) + ' erbij">+</button></div>';
  }

  var tpl = {
    oilRows: function (p) {
      return '<div class="cv-line" style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; padding: 16px 0; border-bottom: 1px solid rgba(31,36,16,.25)">' +
        '<span style="flex: 1 1 160px; display: flex; align-items: baseline; gap: 12px"><span style="font-family: \'Bodoni Moda\', Didot, Georgia, serif; font-size: 30px; line-height: 1">' + esc(p.short) + '</span><span style="font-size: 14px; color: #5B5F48">blik</span></span>' +
        '<span style="font-family: \'Bodoni Moda\', Didot, Georgia, serif; font-size: 26px; line-height: 1; min-width: 96px; text-align: right">' + euro(p.price) + '</span>' +
        stepper(p) + '</div>';
    },
    wineRows: function (p) {
      return '<div class="cv-line" style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; padding: 16px 0; border-bottom: 1px solid rgba(31,36,16,.25)">' +
        '<span style="flex: 1 1 220px; display: flex; align-items: center; gap: 14px"><span aria-hidden="true" style="flex: 0 0 auto; width: 14px; height: 14px; border-radius: 50%; background: ' + p.dot + '; box-shadow: inset 0 0 0 1px rgba(31,36,16,.25)"></span>' +
        '<span style="display: flex; flex-direction: column; line-height: 1.15"><span style="font-family: \'Bodoni Moda\', Didot, Georgia, serif; font-size: 28px">' + esc(p.short) + '</span><span style="font-size: 14px; color: #5B5F48">' + esc(p.sub) + '</span></span></span>' +
        '<span style="font-size: 14px; color: #5B5F48">Prijs op aanvraag</span>' + stepper(p) + '</div>';
    },
    lcRows: function (p) {
      return '<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px 24px; padding-top: 6px">' + stepper(p) +
        '<span style="font-size: 14px; color: #5B5F48">Prijs op aanvraag</span></div>';
    }
  };

  function chosen() {
    var items = PRODUCTS.filter(function (p) { return q(p.id) > 0; }).map(function (p) {
      var n = q(p.id);
      return { id: p.id, p: p, n: n, name: p.full, chip: n + '× ' + p.chip, price: p.price ? euro(p.price * n) : 'prijs volgt' };
    });
    if (state.anders) items.push({ id: 'anders', name: 'Iets anders (zie opmerking)', chip: 'Iets anders', price: '' });
    return items;
  }
  function oilTotal() {
    return PRODUCTS.reduce(function (s, p) { return s + (p.price ? p.price * q(p.id) : 0); }, 0);
  }

  function contactRow(it) {
    var step = it.p ? '<div class="cv-stepper" style="display: inline-flex; align-items: center; border-radius: 999px; border: 1px solid #1F2410">' +
      '<button type="button" class="cv-sbtn" data-dec="' + it.id + '" aria-label="Eén ' + esc(it.name) + ' eraf" style="width: 42px; height: 42px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 20px; line-height: 1">−</button>' +
      '<span aria-live="polite" style="min-width: 24px; text-align: center; font-size: 16px; font-weight: 600">' + it.n + '</span>' +
      '<button type="button" class="cv-sbtn" data-inc="' + it.id + '" aria-label="Eén ' + esc(it.name) + ' erbij" style="width: 42px; height: 42px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 20px; line-height: 1">+</button></div>' : '';
    return '<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; padding: 16px 0; border-bottom: 1px solid rgba(31,36,16,.25)">' +
      '<span style="flex: 1 1 200px; font-family: \'Bodoni Moda\', Didot, Georgia, serif; font-size: 24px; line-height: 1.2">' + esc(it.name) + '</span>' + step +
      '<span style="min-width: 84px; text-align: right; font-size: 16px; color: #3F4430">' + esc(it.price) + '</span>' +
      '<button type="button" class="cv-sbtn" data-remove="' + it.id + '" aria-label="' + esc(it.name) + ' van je lijst verwijderen" style="width: 44px; height: 44px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: #7A1626; font-size: 16px">✕</button></div>';
  }
  function chipRow(it) {
    return '<button type="button" class="cv-chip" data-remove="' + it.id + '" aria-label="' + esc(it.name) + ' van je lijst verwijderen" style="display: inline-flex; align-items: center; gap: 8px; min-height: 34px; padding: 0 12px; border-radius: 999px; border: 1px solid rgba(245,239,226,.4); font-size: 14px; white-space: nowrap">' +
      esc(it.chip) + '<span aria-hidden="true" style="font-size: 12px">✕</span></button>';
  }

  function message() {
    var items = chosen();
    var name = state.name.trim();
    var wishes = state.wishes.trim();
    var msg = name ? 'Hallo Casa Vinolio! Ik ben ' + name + '.' : 'Hallo Casa Vinolio!';
    if (items.length) {
      msg += '\n\nIk wil graag bestellen:';
      items.forEach(function (it) {
        if (it.p) msg += '\n- ' + it.n + '× ' + it.p.full + (it.p.price ? ' (' + euro(it.p.price * it.n) + ')' : '');
        else msg += '\n- Iets anders (zie hieronder)';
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
    var items = chosen();
    var total = oilTotal();
    var flags = { hasList: items.length > 0, noList: items.length === 0, hasOilTotal: total > 0 };
    document.querySelectorAll('[data-if]').forEach(function (el) {
      var k = el.getAttribute('data-if');
      if (k in flags) el.hidden = !flags[k];
    });
    document.querySelectorAll('[data-list]').forEach(function (el) {
      var k = el.getAttribute('data-list');
      if (k === 'chosenItems') {
        var chips = el.closest('.cv-listbar-chips');
        el.innerHTML = items.map(chips ? chipRow : contactRow).join('');
      } else {
        var group = { oilRows: 'olie', wineRows: 'wijn', lcRows: 'limoncello' }[k];
        el.innerHTML = PRODUCTS.filter(function (p) { return p.group === group; }).map(tpl[k]).join('');
      }
    });
    document.querySelectorAll('[data-bind="listCount"]').forEach(function (el) { el.textContent = items.length; });
    document.querySelectorAll('[data-bind="oilTotal"]').forEach(function (el) { el.textContent = euro(total); });
    document.querySelectorAll('[data-bind="andersLabel"]').forEach(function (el) { el.textContent = state.anders ? '✓ Op je lijst' : '+ Op mijn lijst'; });
    document.querySelectorAll('[data-action="anders"]').forEach(function (el) { el.setAttribute('aria-pressed', String(state.anders)); });
    var msg = message();
    document.querySelectorAll('[data-href="wa"]').forEach(function (el) { el.href = WA + encodeURIComponent(msg); });
    document.querySelectorAll('[data-href="mail"]').forEach(function (el) {
      el.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Bestelling Casa Vinolio') + '&body=' + encodeURIComponent(msg);
    });
  }

  function showPage(page, scroll) {
    if (PAGES.indexOf(page) < 0) page = 'home';
    document.querySelectorAll('.cv-page').forEach(function (el) { el.hidden = el.getAttribute('data-page') !== page; });
    document.querySelectorAll('[data-tab]').forEach(function (el) {
      if (el.getAttribute('data-tab') === page) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
    var titles = { home: 'Casa Vinolio · Olijfolie, wijn en limoncello uit Puglia', assortiment: 'Assortiment · Casa Vinolio', verhaal: 'Het verhaal · Casa Vinolio', bestellen: 'Bestellen · Casa Vinolio', contact: 'Mijn lijst · Casa Vinolio' };
    document.title = titles[page];
    if (scroll) window.scrollTo(0, 0);
  }
  function route() { showPage((location.hash || '#home').slice(1), true); }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a');
    if (!t) return;
    var go = t.getAttribute('data-go');
    if (go) {
      e.preventDefault();
      if (location.hash === '#' + go) route(); else location.hash = go;
      return;
    }
    var inc = t.getAttribute('data-inc'), dec = t.getAttribute('data-dec'), rem = t.getAttribute('data-remove');
    if (inc) { state.qty[inc] = Math.min(99, q(inc) + 1); }
    else if (dec) { state.qty[dec] = Math.max(0, q(dec) - 1); }
    else if (rem) { if (rem === 'anders') state.anders = false; else state.qty[rem] = 0; }
    else if (t.getAttribute('data-action') === 'anders') { state.anders = !state.anders; }
    else if (t.getAttribute('data-gate') === 'yes') {
      try { localStorage.setItem('cv-18', '1'); } catch (err) {}
      document.querySelectorAll('[data-if="showGate"]').forEach(function (el) { el.hidden = true; });
      document.body.style.overflow = '';
      return;
    } else if (t.getAttribute('data-gate') === 'no') {
      document.querySelectorAll('[data-if="gateDenied"]').forEach(function (el) { el.hidden = false; });
      return;
    } else { return; }
    save();
    render();
  });

  var naam = document.getElementById('naam');
  var wensen = document.getElementById('wensen');
  if (naam) naam.addEventListener('input', function () { state.name = naam.value; render(); });
  if (wensen) wensen.addEventListener('input', function () { state.wishes = wensen.value; render(); });

  document.querySelectorAll('[data-track]').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      var px = e.clientX - r.left, py = e.clientY - r.top;
      el.style.setProperty('--mx', (px / r.width - 0.5).toFixed(3));
      el.style.setProperty('--my', (py / r.height - 0.5).toFixed(3));
      el.style.setProperty('--x', px.toFixed(0) + 'px');
      el.style.setProperty('--y', py.toFixed(0) + 'px');
    });
    el.addEventListener('mouseleave', function () {
      el.style.setProperty('--mx', '0');
      el.style.setProperty('--my', '0');
    });
  });

  var ok18 = false;
  try { ok18 = localStorage.getItem('cv-18') === '1'; } catch (e) {}
  document.querySelectorAll('[data-if="showGate"]').forEach(function (el) { el.hidden = ok18; });
  document.querySelectorAll('[data-if="gateDenied"]').forEach(function (el) { el.hidden = true; });
  if (!ok18) document.body.style.overflow = 'hidden';

  window.addEventListener('hashchange', route);
  route();
  render();
})();

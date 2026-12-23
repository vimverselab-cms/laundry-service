/* app.js: services, price list and areas on the home page. */
'use strict';
(function () {
  const { $, $$, esc, money, icon } = UI, priced = SERVICES.filter((s) => s.key);
  $('#services-list').innerHTML = SERVICES.map((s, n) => {
    const f = Basket.from(s.id);
    return '<article class="svc" data-reveal><div class="t"><span class="ic">' + icon(s.icon) + '</span><h3><a href="/service?id=' + s.id + '">' + esc(s.name) + '</a></h3><p>' + esc(s.line) + '</p><dl><div><dt>From</dt><dd>' + (f === null ? 'Quote after a visit' : money(f)) + '</dd></div><div><dt>Usual time</dt><dd>' + (s.hours ? s.hours + ' hours' : 'Fixed days') + '</dd></div></dl></div>' + (n < 2 || !s.key ? UI.img(s.image, s.alt, 800, 600) : '') + '</article>';
  }).join('');

  const want = UI.param('service'); let active = priced.some((s) => s.id === want) ? want : 'wash-iron', unit = '';
  $('#svc-tabs').innerHTML = priced.map((s) => '<button type="button" class="chip" data-svc="' + s.id + '">' + icon(s.icon) + esc(s.name) + '</button>').join('');
  function list() {
    const all = Basket.itemsFor(active), kilo = all.some((i) => i.unit); if (!kilo) unit = '';
    $('#unit').hidden = !kilo; $$('[data-unit]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.unit === unit)));
    $$('[data-svc]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.svc === active)));
    const s = Basket.service(active); $('#svc-note').textContent = s.line + ' Usually ready in ' + s.hours + ' hours.';
    $('#rates').innerHTML = CATEGORIES.map((c) => { const l = all.filter((i) => i.category === c[0] && (i.unit || '') === unit); return l.length ? '<section class="cat"><h3>' + c[1] + '</h3><ul>' + l.map((i) => { const k = Basket.keyOf(i.id, active); return '<li data-row="' + k + '"><div><strong>' + esc(i.name) + '</strong><small>' + esc(i.care) + '</small></div><span class="num">' + Parts.rate(Basket.price(i.id, active), i.unit) + '</span>' + Parts.stepper(k, Basket.qty(k), i.name + ', ' + s.name) + '</li>'; }).join('') + '</ul></section>' : ''; }).join('');
    mark(); UI.icons();
  }
  function mark() {
    $$('[data-row]').forEach((r) => {
      const q = Basket.qty(r.dataset.row), out = $('output', r), dec = $('[data-dec]', r), inc = $('[data-inc]', r); r.classList.toggle('on', q > 0);
      if (out.textContent !== String(q)) { out.textContent = q; out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump'); }
      if (!q && document.activeElement === dec) inc.focus({ preventScroll: true });
      dec.disabled = !q; inc.disabled = q >= CONFIG.pricing.maxPerLine;
    });
    $$('[data-quick]').forEach((b) => { const q = Basket.qty(b.dataset.quick), n = $('b', b); n.textContent = q ? '× ' + q : '+'; });
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-svc],[data-unit],[data-quick],[data-zone],[data-clear]'); if (!t) return;
    if (t.dataset.svc) { active = t.dataset.svc; list(); } else if (t.dataset.unit !== undefined) { unit = t.dataset.unit; list(); }
    else if (t.dataset.quick) { const k = t.dataset.quick.split('|'); Basket.add(k[0], k[1]); }
    else if (t.dataset.zone) { Basket.setZone(t.dataset.zone); UI.toast(Basket.zoneOf(t.dataset.zone).name + ' chosen'); }
    else { Basket.clear(); UI.toast('Basket cleared', 'trash-2'); }
  });
  const h = (n) => UI.pad(n) + ':00';
  $('#areas-list').innerHTML = ZONES.map((z) => '<li><strong>' + esc(z.name) + '</strong><span>' + z.slots.length + ' rounds a day, ' + h(z.slots[0]) + ' to ' + h(z.slots[z.slots.length - 1] + 2) + '</span><span>Book ' + z.cutoff + ' hours before</span><b class="num">' + money(z.charge) + '</b><button type="button" class="btn btn-ghost btn-sm" data-zone="' + z.id + '" aria-label="Use ' + esc(z.name) + '">Use this area</button></li>').join('');
  $$('[data-quick]').forEach((b) => { const k = b.dataset.quick.split('|'); $('small', b).textContent = money(Basket.price(k[0], k[1])); });
  list();
  Basket.onChange(() => { mark(); $$('[data-zone]').forEach((b) => { const on = b.dataset.zone === Basket.zone; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Your area' : 'Use this area'; }); });
})();

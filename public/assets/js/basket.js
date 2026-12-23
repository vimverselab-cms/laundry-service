/* basket.js: one basket and one price formula, shared by every page. */
'use strict';
window.Basket = (function () {
  const K = CONFIG.storageKeys.basket, P = CONFIG.pricing, subs = [];
  const item = (id) => ITEMS.find((x) => x.id === id), service = (id) => SERVICES.find((x) => x.id === id), zoneOf = (id) => ZONES.find((x) => x.id === id) || null;
  /* A number, null (priced after inspection) or undefined (this service does not take the item). */
  const price = (itemId, serviceId) => { const i = item(itemId), s = service(serviceId); return i && s && s.key && Object.prototype.hasOwnProperty.call(i.price, s.key) ? i.price[s.key] : undefined; };
  const keyOf = (i, s) => i + '|' + s;
  const itemsFor = (serviceId) => ITEMS.filter((i) => price(i.id, serviceId) !== undefined);
  const from = (serviceId) => { const l = itemsFor(serviceId).filter((i) => !i.unit).map((i) => price(i.id, serviceId)).filter((n) => n !== null); return l.length ? Math.min(...l) : null; };
  function clean(raw) {
    const o = raw && typeof raw === 'object' ? raw : {}, out = { lines: [], addons: [], express: o.express === true, zone: zoneOf(o.zone) ? o.zone : '' };
    (Array.isArray(o.lines) ? o.lines : []).forEach((l) => {
      const q = Math.min(P.maxPerLine, Math.floor(Number(l && l.qty))); if (!l || !(q > 0) || price(l.item, l.service) === undefined) return;
      const same = out.lines.find((x) => x.item === l.item && x.service === l.service); if (same) same.qty = Math.min(P.maxPerLine, same.qty + q); else out.lines.push({ item: l.item, service: l.service, qty: q });
    });
    ADDONS.forEach((a) => { if (Array.isArray(o.addons) && o.addons.includes(a.id)) out.addons.push(a.id); });
    return out;
  }
  let state = clean(UI.store.get(K, null));
  const tell = () => subs.forEach((f) => f());
  const save = () => { state = clean(state); UI.store.set(K, state); tell(); };
  addEventListener('storage', (e) => { if (e.key === K || e.key === null) { state = clean(UI.store.get(K, null)); tell(); } });

  /* The whole price formula. s has the same shape as the saved basket. */
  function estimate(s) {
    s = s ? clean(s) : state; const e = { items: 0, addons: 0, express: 0, delivery: 0, inspect: 0, count: 0, fast: 0, hours: 0, zone: zoneOf(s.zone) };
    s.lines.forEach((l) => {
      const p = price(l.item, l.service), v = service(l.service); e.count += l.qty;
      if (p === null) e.inspect += l.qty; else { e.items += p * l.qty; if (v.express) e.fast += p * l.qty; }
      e.hours = Math.max(e.hours, s.express && v.express && p !== null ? CONFIG.turnaround.express : v.hours);
    });
    if (e.count) s.addons.forEach((id) => { e.addons += ADDONS.find((a) => a.id === id).price; });
    if (s.express) e.express = Math.round(e.fast * P.expressPercent / 100);
    e.subtotal = e.items + e.addons;
    e.free = e.subtotal >= P.freeDeliveryAbove; e.toFree = Math.max(0, P.freeDeliveryAbove - e.subtotal);
    e.delivery = e.count && e.zone && !e.free ? e.zone.charge : 0;
    e.toMin = e.count && !e.inspect ? Math.max(0, P.minOrder - e.items) : 0;
    e.total = e.subtotal + e.express + e.delivery; return e;
  }
  const entries = () => state.lines.map((l) => { const i = item(l.item), s = service(l.service), p = price(l.item, l.service); return { key: keyOf(l.item, l.service), item: i, service: s, qty: l.qty, unit: i.unit || '', price: p, total: p === null ? null : p * l.qty }; });
  const find = (key) => state.lines.find((l) => keyOf(l.item, l.service) === key);
  const api = {
    item, service, zoneOf, price, keyOf, itemsFor, from, clean, estimate, entries,
    get express() { return state.express; }, get zone() { return state.zone; }, get addons() { return state.addons.slice(); },
    qty: (key) => { const l = find(key); return l ? l.qty : 0; }, count: () => state.lines.reduce((t, l) => t + l.qty, 0),
    add(itemId, serviceId, n) { const l = find(keyOf(itemId, serviceId)); if (l) l.qty += n || 1; else state.lines.push({ item: itemId, service: serviceId, qty: n || 1 }); save(); },
    setQty(key, n) { const l = find(key); if (l && n > 0) l.qty = n; else if (l) state.lines = state.lines.filter((x) => x !== l); else if (n > 0) { const k = key.split('|'); state.lines.push({ item: k[0], service: k[1], qty: n }); } save(); },
    remove(key) { api.setQty(key, 0); }, clear() { state = clean({ zone: state.zone }); save(); },
    setExpress(on) { state.express = !!on; save(); }, setZone(id) { state.zone = id; save(); },
    setAddon(id, on) { state.addons = state.addons.filter((x) => x !== id).concat(on ? [id] : []); save(); },
    onChange(f) { subs.push(f); f(); }, toast: UI.toast
  };
  return api;
})();

/* ---------- shared pieces: steppers, basket lines, the pile of folded cloth, totals ---------- */
window.Parts = (function () {
  const { $, $$, esc, money, icon } = UI, P = CONFIG.pricing;
  const rate = (p, unit) => (p === null ? 'After inspection' : money(p) + (unit ? '/' + unit : ''));
  const stepper = (key, q, label) => '<div class="stepper" role="group" aria-label="' + esc(label) + '"><button type="button" data-dec="' + esc(key) + '" aria-label="One less"' + (q ? '' : ' disabled') + '>' + icon('minus') + '</button><output>' + q + '</output><button type="button" data-inc="' + esc(key) + '" aria-label="One more"' + (q < P.maxPerLine ? '' : ' disabled') + '>' + icon('plus') + '</button></div>';
  const label = (e) => e.item.name + ', ' + e.service.name;
  const lines = () => SERVICES.map((s) => { const l = Basket.entries().filter((e) => e.service === s); return l.length ? '<section class="lg"><h3>' + icon(s.icon) + esc(s.name) + '</h3><ul>' + l.map((e) => '<li><div><strong>' + esc(e.item.name) + '</strong><span class="muted">' + rate(e.price, e.unit) + '</span></div>' + stepper(e.key, e.qty, label(e)) + '<b class="num">' + (e.total === null ? 'To check' : money(e.total)) + '</b><button type="button" class="icon-btn" data-remove="' + esc(e.key) + '" aria-label="Remove ' + esc(label(e)) + '">' + icon('trash-2') + '</button></li>').join('') + '</ul></section>' : ''; }).join('');
  /* One folded cloth for each garment, coloured by service. */
  const MAX = 9; let seen = -1;
  function pile() {
    const all = Basket.entries().flatMap((e) => Array(Math.min(e.qty, 99)).fill(SERVICES.indexOf(e.service) + 1)), n = all.length, grew = seen >= 0 && n > seen, shrank = seen >= 0 && n < seen;
    const show = n <= MAX ? all : Array.from({ length: MAX }, (x, i) => all[Math.floor(i * n / MAX)]);
    $$('[data-pile]').forEach((el) => { el.className = 'pile' + (shrank ? ' settle' : ''); el.innerHTML = show.length ? show.map((c, i) => '<i class="k' + c + (grew && i === show.length - 1 ? ' drop' : '') + '"></i>').join('') : '<span>' + 'Nothing folded yet' + '</span>'; });
    seen = n;
  }
  function totals() {
    const e = Basket.estimate(), row = (a, b, c) => '<div' + (c ? ' class="' + c + '"' : '') + '><dt>' + a + '</dt><dd class="num">' + b + '</dd></div>';
    const del = !e.count ? money(0) : e.free ? 'Free' : e.zone ? money(e.delivery) : 'Choose area';
    $$('[data-totals]').forEach((el) => { el.innerHTML = row('Items', money(e.items)) + row('Add-ons', money(e.addons)) + row('Express, ' + P.expressPercent + '%', money(e.express)) + row('Pickup and delivery', del) + row('Estimated total', '<span class="slide">' + money(e.total) + '</span>', 'sum'); });
    $$('[data-total]').forEach((el) => { const t = money(e.total); if (el.textContent === t) return; const first = !el.textContent; el.innerHTML = '<span' + (first ? '' : ' class="slide"') + '>' + t + '</span>'; });
    $$('[data-pieces]').forEach((el) => { el.textContent = e.count === 1 ? '1 item' : e.count + ' items'; });
    const notes = [];
    if (e.inspect) notes.push(e.inspect + (e.inspect === 1 ? ' large item is' : ' large items are') + ' priced after inspection and not in this total.');
    if (e.toMin) notes.push('Add ' + money(e.toMin) + ' more to reach the ' + money(P.minOrder) + ' minimum.');
    else if (e.count && !e.free) notes.push(money(e.toFree) + ' more for free pickup and delivery.');
    if (e.free) notes.push('Pickup and delivery are free on this order.');
    if (Basket.express && e.count && Basket.entries().some((x) => !x.service.express || x.price === null)) notes.push('Express covers wash and press. Dry clean, shoe care and large items keep their usual time.');
    $$('[data-notes]').forEach((el) => { el.innerHTML = notes.map((n) => '<li>' + n + '</li>').join(''); });
    $$('[data-free-ring]').forEach((el) => el.style.setProperty('--p', Math.min(100, e.subtotal / P.freeDeliveryAbove * 100)));
    const say = $('#say'); if (say) say.textContent = e.count ? 'Estimated total ' + money(e.total) + ', ' + e.count + ' items' : 'Basket is empty';
  }
  function badge() { const c = Basket.count(); $$('[data-count-badge]').forEach((b) => { b.textContent = c > 99 ? '99+' : c; b.hidden = !c; }); }
  /* Re-render a list without losing the keyboard position. */
  function keep(root, fn) {
    const a = document.activeElement, d = a && root.contains(a) ? a.dataset : null, key = d && (d.inc || d.dec || d.remove), kind = d && (d.inc ? 'inc' : d.dec ? 'dec' : 'remove'); fn(); UI.icons();
    if (key) { const b = $('[data-' + kind + '="' + CSS.escape(key) + '"]:not([disabled])', root) || $('button:not([disabled]),a[href]', root); if (b) b.focus({ preventScroll: true }); }
  }
  const drawer = $('#drawer-body');
  function sheet() {
    if (!drawer) return; const n = Basket.count();
    keep($('#drawer'), () => {
      drawer.innerHTML = n ? '<div class="pile" data-pile></div>' + lines() : '<div class="empty">' + icon('shirt') + '<h3>No clothes added</h3><p>Add garments from the price list. Your count is kept in this browser.</p></div>';
      $('#drawer-foot').innerHTML = n ? '<p class="dt"><strong>Estimated total</strong><strong class="num" data-total></strong></p><p class="hint">The final bill comes after we count and check the clothes.</p><a class="btn btn-primary btn-block" href="/pickup">Choose a pickup time</a>' : '<a class="btn btn-primary btn-block" href="/#estimator" data-close>See the price list</a>';
    });
  }
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-add],[data-inc],[data-dec],[data-remove]'); if (!t) return;
    if (t.dataset.add) { const k = t.dataset.add.split('|'); Basket.add(k[0], k[1]); UI.toast(Basket.item(k[0]).name + ' added, ' + Basket.service(k[1]).name); return; }
    const key = t.dataset.inc || t.dataset.dec || t.dataset.remove, q = Basket.qty(key);
    Basket.setQty(key, t.dataset.inc ? q + 1 : t.dataset.dec ? q - 1 : 0);
  });
  /* Express switch, add-ons and area: present on the home page and the pickup page. */
  const ex = $('#express'), zone = $('#zone'), adds = $('#addons');
  if (zone) { zone.insertAdjacentHTML('beforeend', ZONES.map((z) => '<option value="' + z.id + '">' + esc(z.name) + ', ' + money(z.charge) + '</option>').join('')); zone.addEventListener('change', () => Basket.setZone(zone.value)); }
  if (ex) ex.addEventListener('change', () => Basket.setExpress(ex.checked));
  if (adds) { adds.innerHTML = ADDONS.map((a) => '<label class="check"><input type="checkbox" data-addon="' + a.id + '"><span>' + esc(a.name) + '</span><b class="num">' + money(a.price) + '</b></label>').join(''); adds.addEventListener('change', (e) => Basket.setAddon(e.target.dataset.addon, e.target.checked)); }
  Basket.onChange(() => {
    if (ex) ex.checked = Basket.express; if (zone) zone.value = Basket.zone; $$('[data-addon]').forEach((x) => { x.checked = Basket.addons.includes(x.dataset.addon); });
    sheet(); badge(); pile(); totals();
  });
  return { stepper, lines, keep, rate, label };
})();

/* pickup.js: basket review, schedule, details and the WhatsApp request. */
'use strict';
(function () {
  const { $, $$, esc, money, icon } = UI, form = $('#pickup'), K = CONFIG.storageKeys, S = Schedule; let done = false, day = '', hour = null;
  const saved = UI.store.get(K.details, null); if (saved && typeof saved === 'object') { UI.fill(form, { name: saved.name, phone: saved.phone, address: saved.address, landmark: saved.landmark, lift: saved.lift }); $('#forget').hidden = false; }
  $('#forget').addEventListener('click', () => { UI.store.del(K.details); ['name', 'phone', 'address', 'landmark', 'lift'].forEach((n) => { form.elements[n].value = ''; }); $('#forget').hidden = true; $('#name').focus(); UI.toast('Saved details cleared'); progress(); });

  /* ---------- add garments here ---------- */
  const svc = $('#add-service'), itm = $('#add-item');
  svc.innerHTML = SERVICES.filter((s) => s.key).map((s) => '<option value="' + s.id + '">' + esc(s.name) + '</option>').join(''); svc.value = 'wash-iron';
  const options = () => { itm.innerHTML = Basket.itemsFor(svc.value).map((i) => '<option value="' + i.id + '">' + esc(i.name) + ', ' + Parts.rate(Basket.price(i.id, svc.value), i.unit).toLowerCase() + '</option>').join(''); };
  svc.addEventListener('change', options); options();
  $('#add-go').addEventListener('click', () => { Basket.add(itm.value, svc.value); UI.toast(Basket.item(itm.value).name + ' added'); });

  /* ---------- schedule ---------- */
  function schedule() {
    const z = Basket.zoneOf(Basket.zone); $('#when').hidden = !z; $('#when-none').hidden = !!z; if (!z) { day = ''; hour = null; return; }
    const list = S.days().map((d) => ({ d, open: S.slots(z, d).some((s) => s.ok) }));
    if (!list.some((x) => x.d === day && x.open)) day = '';
    let id = ' id="day"'; const f = document.activeElement, had = f && f.name === 'day' ? f.value : '';
    $('#days').innerHTML = list.map((x, i) => { const dt = UI.fromIso(x.d), a = x.open ? id : ''; if (x.open) id = ''; return '<label class="pick"><input type="radio" name="day" value="' + x.d + '"' + a + (x.d === day ? ' checked' : '') + (x.open ? '' : ' disabled') + '><span><small>' + (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : dt.toLocaleDateString('en-GB', { weekday: 'long' })) + '</small><b>' + dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</b>' + (x.open ? '' : '<small>Closed</small>') + '</span></label>'; }).join('');
    if (had) { const b = $('input[name="day"][value="' + had + '"]'); if (b) b.focus({ preventScroll: true }); }
    rounds();
  }
  function rounds() {
    const l = S.slots(Basket.zoneOf(Basket.zone), day); if (!l.some((s) => s.hour === hour && s.ok)) hour = null;
    let id = ' id="slot"';
    $('#slots').innerHTML = l.length ? l.map((s) => { const a = s.ok ? id : ''; if (s.ok) id = ''; return '<label class="pick"><input type="radio" name="slot" value="' + s.hour + '"' + a + (s.hour === hour ? ' checked' : '') + (s.ok ? '' : ' disabled') + '><span><b class="num">' + s.label + '</b><small>' + s.why + '</small></span></label>'; }).join('') : '<p class="muted" id="slot" tabindex="-1">Choose a day to see its rounds.</p>';
    delivery();
  }
  function delivery() {
    const own = form.elements.back.value === 'date', hrs = Basket.estimate().hours, b = $('#back-date'); $('#back-field').hidden = !own;
    if (day && hour !== null && hrs) { const e = S.earliest(day, hour, hrs); b.min = e; b.max = S.latest(day); $('#back-note').textContent = 'With what is in your basket, the usual return is ' + UI.niceDate(e) + ', ' + S.label(hour) + '. Busy days can take longer.'; }
    else { b.removeAttribute('min'); b.removeAttribute('max'); $('#back-note').textContent = 'Choose a pickup day and round to see the usual return day.'; }
  }
  function progress() {
    const v = UI.values(form), ok = [Basket.count() > 0 && !Basket.estimate().toMin, !!day && hour !== null, v.name.length > 1 && UI.phoneOk(v.phone) && v.address.length > 5, v.consent], n = ok.filter(Boolean).length;
    $('#ring').style.setProperty('--p', n * 25); $('#ring b').textContent = n + '/4';
    $('#ring-text').textContent = n === 4 ? 'Ready to send' : 'Next: ' + ['your clothes', 'a pickup time', 'your address', 'tick the note'][ok.indexOf(false)];
  }
  form.addEventListener('change', (e) => {
    if (done) return; const t = e.target;
    if (t.name === 'day') { day = t.value; rounds(); } else if (t.name === 'slot') { hour = Number(t.value); delivery(); } else if (t.name === 'back') delivery();
    progress();
  });
  form.addEventListener('input', () => { if (!done) progress(); });

  let zone = null;
  Basket.onChange(() => {
    if (done) return; const n = Basket.count();
    $('#none').hidden = !!n; const box = $('#lines'); Parts.keep(box, () => { box.innerHTML = Parts.lines(); });
    if (zone !== Basket.zone) { zone = Basket.zone; schedule(); } else delivery();
    progress();
  });

  /* Long text would push the items out of the message, so each field has its own share. */
  let cut = false;
  const short = (text, max) => { if (encodeURIComponent(text).length <= max) return text; cut = true; let c = Array.from(text); while (encodeURIComponent(c.join('') + '…').length > max) c = c.slice(0, -1); return c.join('').trim() + '…'; };

  form.addEventListener('submit', (e) => {
    e.preventDefault(); if (done) return; const v = UI.values(form), err = [], z = Basket.zoneOf(Basket.zone), sum = Basket.estimate();
    if (!sum.count) err.push(['add-item', 'Add at least one garment']); else if (sum.toMin) err.push(['add-item', 'Add ' + money(sum.toMin) + ' more to reach the ' + money(CONFIG.pricing.minOrder) + ' minimum']);
    if (!z) err.push(['zone', 'Choose your area']);
    else {
      const s = day && S.slots(z, day).find((x) => x.hour === hour);
      if (day && hour !== null && !(s && s.ok)) { schedule(); err.push([day ? 'slot' : 'day', 'That round has just closed. Choose another one']); }
      else { if (!day) err.push(['day', 'Choose a pickup day']); if (hour === null) err.push([day ? 'slot' : 'day', 'Choose a pickup round']); }
    }
    if (v.back === 'date' && day && hour !== null && sum.count && !S.deliveryOk(v.backdate, day, hour, sum.hours)) err.push(['back-date', v.backdate && UI.fromIso(v.backdate) && S.closed(v.backdate, hour) ? 'There is no Friday morning round. Choose another return day' : 'Choose a return day from ' + UI.niceDate(S.earliest(day, hour, sum.hours)) + ' to ' + UI.niceDate(S.latest(day))]);
    if (v.name.length < 2) err.push(['name', 'Enter your name']); if (!UI.phoneOk(v.phone)) err.push(['phone', 'Enter an 11 digit mobile number that starts with 01']); if (v.address.length < 6) err.push(['address', 'Enter the full address']);
    if (!v.consent) err.push(['consent', 'Confirm that the final bill comes after counting']);
    if (!UI.report($('#errors'), err)) return;

    cut = false; const id = UI.ref(), F = UI.fields, list = Basket.entries(), round = S.label(hour), back = v.back === 'date' ? v.backdate : S.earliest(day, hour, sum.hours);
    const adds = ADDONS.filter((a) => Basket.addons.includes(a.id)).map((a) => a.name).join(', ');
    const name = short(v.name, 170), address = short(v.address, 360), landmark = short(v.landmark, 90), lift = short(v.lift, 90), note = short(v.note, 260);
    const rest = (n) => SERVICES.map((x) => [x.name, list.slice(n).filter((l) => l.service === x).reduce((t, l) => t + l.qty, 0)]).filter((x) => x[1]).map((x) => x[0] + ' × ' + x[1]).join(', ');
    const text = UI.fit((n) => UI.lines('🧺 LAUNDRY PICKUP REQUEST — Ref: ' + id, F(['👤 Name', name], ['📞', UI.cleanPhone(v.phone)], ['📍 Area', z.name]), F(['🏠 Address', address], ['Landmark', landmark], ['🛗 Lift/Floor', lift]), F(['🗓️ Pickup', UI.niceDate(day)], ['⏰ Slot', round]), F(['🔁 Return', UI.niceDate(back) + (v.back === 'date' ? '' : ' (usual time)')]),
      '👕 Items:', list.slice(0, n).map((l, i) => (i + 1) + '. ' + l.item.name + ' × ' + l.qty + (l.unit ? ' ' + l.unit : '') + ' — ' + l.service.name + ' — ' + (l.total === null ? 'after inspection' : money(l.total))).join('\n') || null, n < list.length ? '+' + (list.length - n) + ' more lines: ' + rest(n) : null,
      F(['➕ Add-ons', adds], ['⚡ Express', Basket.express && sum.express ? 'yes, ' + money(sum.express) : 'no']), '💰 Estimated: ' + money(sum.subtotal + sum.express) + ' · Delivery: ' + (sum.delivery ? money(sum.delivery) : 'free') + ' · Total: ' + money(sum.total) + ' (estimate)', note ? '📝 Note: ' + note : null), list.length);
    done = true; const link = UI.send(text, { ref: id, total: sum.total, pickup: day + ' ' + round });
    const mine = { name: v.name, phone: v.phone, address: v.address, landmark: v.landmark, lift: v.lift }; const bar = $('.action-bar'); if (bar) bar.remove(); document.body.classList.remove('has-bar');
    UI.success($('#view'), { title: 'Your request is ready to send', text: 'Press send in WhatsApp. The pickup is booked only after we reply there.', ref: id, link: link, extra: '<p class="win">' + icon('calendar-clock') + '<span>Asked for: <strong>' + UI.niceDate(day) + ', ' + round + '</strong></span></p>' + (cut ? '<p class="hint">Some text was long, so the message has a shorter version. Add the rest in the chat.</p>' : ''), actions: '<button type="button" class="btn btn-ghost" id="keep">Save my details</button><a class="btn btn-ghost" href="/">Back to home</a>' });
    $('#keep').addEventListener('click', (ev) => { const ok = UI.store.set(K.details, mine); UI.toast(ok ? 'Saved in this browser only' : 'This browser blocked saving', ok ? 'check' : 'circle-alert'); if (ok) { ev.target.textContent = 'Details saved'; ev.target.setAttribute('aria-disabled', 'true'); } });
    Basket.clear();
  });
  /* A tab left open past a cut-off time. */
  setInterval(() => { if (!done && Basket.zone && !$('#when').contains(document.activeElement)) schedule(); }, 60000);
})();

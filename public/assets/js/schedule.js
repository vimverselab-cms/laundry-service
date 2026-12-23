/* schedule.js: pickup rounds and delivery days, always in Dhaka time. */
'use strict';
window.Schedule = (function () {
  const C = CONFIG.pickup;
  /* A Date whose local fields show the clock in Dhaka (UTC+6, no daylight saving). */
  const now = (t) => { t = t || new Date(); return new Date(t.getTime() + (t.getTimezoneOffset() + 360) * 60000); };
  const label = (h) => UI.pad(h) + ':00–' + UI.pad(h + 2) + ':00';
  const closed = (date, h) => UI.fromIso(date).getDay() === C.closedDay && h < C.closedUntil;
  const days = (t) => Array.from({ length: C.daysAhead }, (x, i) => UI.iso(UI.addDays(now(t), i)));
  function slots(zone, date, t) {
    const n = now(t), d = UI.fromIso(date); if (!zone || !d || !days(t).includes(date)) return [];
    return zone.slots.map((h) => {
      const end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h - zone.cutoff);
      const why = closed(date, h) ? 'No Friday morning round' : n >= end ? 'Booking closed' : '';
      return { hour: h, label: label(h), ok: !why, why: why || 'Book before ' + (UI.iso(end) === date ? '' : UI.niceDate(end) + ', ') + UI.pad(end.getHours()) + ':00' };
    });
  }
  /* First usual delivery day in the same slot. A Friday morning moves to Saturday. */
  function earliest(date, hour, hours) { let d = UI.addDays(UI.fromIso(date), Math.ceil(hours / 24)); if (closed(UI.iso(d), hour)) d = UI.addDays(d, 1); return UI.iso(d); }
  const latest = (date) => UI.iso(UI.addDays(UI.fromIso(date), C.deliveryWithinDays));
  const deliveryOk = (day, date, hour, hours) => !!UI.fromIso(day) && UI.iso(UI.fromIso(day)) === day && day >= earliest(date, hour, hours) && day <= latest(date) && !closed(day, hour);
  return { now, label, days, slots, earliest, latest, deliveryOk, closed };
})();

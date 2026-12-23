/* config.js: the only file you need to edit for business settings. All rates are samples. */
'use strict';
const CONFIG = {
  brandName: "Bhaaj Laundry",
  tagline: "Collected, cleaned, folded, delivered",
  refPrefix: "LD",
  whatsappNumber: "8801817807594",        // international format, no + or spaces
  whatsappHello: "Assalamu alaikum, I have a question about laundry pickup",
  currency: "৳",
  contact: { phone: "01817807594", email: "hello@bhaajlaundry.example", address: "House 27, Road 9/A, Dhanmondi, Dhaka 1209", hours: "Sat–Thu 8:00–22:00, Fri 14:00–22:00" },
  /* Estimate = items + add-ons + express % on wash and press items + area charge (free above the limit). */
  pricing: { expressPercent: 40, minOrder: 200, freeDeliveryAbove: 1500, maxPerLine: 99 },
  turnaround: { express: 24 },             // hours; each service has its own standard time in data.js
  pickup: { daysAhead: 7, closedDay: 5, closedUntil: 14, deliveryWithinDays: 14 },   // day 5 = Friday, no rounds before 14:00
  storageKeys: { basket: "ld.basket.v1", details: "ld.details.v1", history: "ld.history.v1", tip: "ld.tip.v1", theme: "ld.theme.v1" }
};

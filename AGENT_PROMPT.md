# AGENT PROMPT: Laundry and Dry-Clean Service with Basket Price Estimator and Pickup Slots

## Step 0: Work inside this folder
This `AGENT_PROMPT.md` is already inside the project folder `laundry-service/`. Write every file **inside this same folder**. Do not create another project folder.

```
laundry-service/
├── AGENT_PROMPT.md     # this file (leave it)
├── README.md           # how to customise this theme (brand, colours, rates, WhatsApp)
├── index.html          # landing (hero, services, price estimator, turnaround, reviews, footer)
├── service.html        # service details (reads ?id=...) with what's included and care notes
├── pickup.html         # pickup booking → basket builder → slot → WhatsApp
├── policy.html         # privacy, terms, damage/liability and delivery policy (tabs)
└── assets/
    ├── CREDITS.md      # source + licence of every online image/video used
    ├── css/style.css   # design tokens (CSS variables), motion, animations
    ├── img/            # fallback SVGs, logo, favicon
    └── js/
        ├── config.js   # brand, WhatsApp number, rates, zones, storage keys (EDIT HERE ONLY)
        ├── data.js     # services, garment rates, add-ons, zones, slots, FAQs
        ├── basket.js   # basket + price estimator (shared module)
        ├── app.js      # landing/service UI
        └── pickup.js   # pickup form, schedule, WhatsApp message
```

## Goal
A crisp, trustworthy **laundry and dry-clean** site for Dhaka apartments and offices: wash & fold, wash & iron, dry clean, steam iron and shoe/bag care. Visitors estimate a basket price by adding garment counts, choose a pickup and delivery slot, note stains or delicate items, and send the pickup request on WhatsApp. Garments are counted and verified at the counter or on pickup; the site never promises a final bill before inspection and takes no online payment.

## Quality bar: this is a premium, sellable theme
This site is sold as a **commercial website theme**, so it must look and feel like a top template on a premium marketplace, not a quick demo.
- **Own visual identity.** Follow the design direction below exactly. It must not look like a generic Tailwind starter (no default blue, no everything-centred layouts, no same-size card grids everywhere). Use asymmetric layouts, overlapping elements, bold type moments and generous whitespace.
- **Design tokens in one place.** Put colours, fonts, radius and shadows in `tailwind.config` (inline `<script>` before the Tailwind CDN loads its config) **and** as CSS variables in `style.css`, so a buyer can rebrand the whole theme by changing a few values.
- **Typography.** Maximum two font families. Fluid sizes with `clamp()`. Tight letter-spacing on large headings, comfortable line-height (1.6–1.7) on body text, max ~70 characters per line.
- **Spacing and depth.** 8px spacing rhythm, consistent radius, layered soft shadows, subtle borders. Sections breathe (96–128px vertical padding on desktop).
- **States.** Every interactive element has hover, `focus-visible`, active and disabled states. Design empty, error, loading and success states too.
- **Micro-interactions.** A gentle "fold" animation on the basket summary when items change, counter bumps on steppers, a sliding price total, button press feedback, image fade-in, smooth drawer and accordion, animated toasts. Animate only `transform` and `opacity`, 150–600ms, custom easing (`cubic-bezier(.22,1,.36,1)`).
- **Mobile first.** Full-screen mobile menu with staggered links, sticky bottom basket bar on the pickup page, 44px minimum tap targets, no horizontal scroll at 360px.
- **Real content.** No lorem ipsum. Real garment categories with realistic Dhaka rates (৳) using Bangladeshi grouping (`৳1,25,000`), honest turnaround hours and clear liability wording.
- **Consistency.** Header, footer, drawer, WhatsApp bubble and toasts look and behave identically on every page.
- **SEO and sharing.** Unique `<title>` and meta description per page, Open Graph tags, favicon (SVG), and JSON-LD (`LocalBusiness` + `Service`) structured data.
- **Accessibility.** WCAG AA contrast, semantic landmarks, `alt` text, `aria-label` on icon buttons, keyboard navigation, focus trap in drawer, `Esc` closes overlays, `aria-live="polite"` on the running total, respect `prefers-reduced-motion`.
- **Performance.** No heavy libraries. Lazy-load images, set `width`/`height` to avoid layout shift, size CDN images through URL parameters.

## Dual theme: light and dark (required)
Every page ships with **both a light and a dark theme** of equal quality. Neither may look like an afterthought.
- The palette in the design direction defines this theme's **default** mood. Design the other theme as a true counterpart with the same identity (same accent hues, tuned for contrast). It must not be a simple colour inversion.
- Tailwind `darkMode: 'class'` on `<html>`. All colours come from CSS variables (`--bg`, `--surface`, `--surface-2`, `--text`, `--muted`, `--border`, `--primary`, `--accent`, `--shadow` …) defined for `:root` and `.dark`, and mapped into `tailwind.config` colours, so components never hardcode a theme colour.
- **Theme toggle** in the navbar and mobile menu (sun/moon icon with a smooth rotate/morph animation). First visit follows `prefers-color-scheme`; the choice is saved in `localStorage` (`<prefix>.theme.v1`) and shared by all pages.
- **No flash:** a tiny inline script in `<head>` (before CSS paints) applies the saved/system theme class. Theme changes cross-fade colours in ~250ms (respect reduced motion).
- Check both themes for: AA contrast, clean white/soap imagery on dark backgrounds, glass panels, shadows, borders, steppers, the basket sheet, form fields, focus rings, toasts, WhatsApp bubble, footer and the logo (light and dark variants).

## Tech rules (strict)
- Pure HTML, CSS, vanilla JavaScript. No frameworks, no build tools.
- Tailwind CSS via CDN: `https://cdn.tailwindcss.com` (configure theme tokens with `tailwind.config`).
- Lucide icons via CDN, pinned: `https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js`. Call `lucide.createIcons()` after every dynamic render.
- Google Fonts: "Manrope" or "Bricolage Grotesque" for headings, "Inter" for body, "Hind Siliguri" for Bangla words.
- Opens by double-clicking `index.html`, no server needed (no `fetch` of local JSON; data lives in JS files).
- Fully responsive (test at 360px, 768px, 1024px, 1440px).

## Proven patterns to reuse (reference theme)
Read `pharmacy-delivery/` (shared store, cart, saved details, WhatsApp handoff) in this repo (branch `main`) for the mechanics. **Learn the patterns, do not copy its look, copy or brand.**
- **One shared basket module** (an IIFE exposing `window.Basket = { add, setQty, remove, clear, entries, count, estimate, onChange, toast }`) used by every page so badges and the summary stay in sync.
- **Event delegation with data attributes** (`data-add`, `data-inc`, `data-dec`, `data-remove`, `data-open-basket`) on `document`.
- **Safe storage:** versioned keys (`ld.basket.v1`), every `localStorage` read/write wrapped in `try/catch`, parsed data validated and unknown ids dropped.
- **Escape every string** inserted with `innerHTML` through an `esc()` helper.
- **Forms:** 16px input text on mobile, correct `type`/`inputmode`/`autocomplete`, Bangladesh district/zone `<select>`, inline errors in one error box that scrolls into view.
- **Overlays:** drawer/basket sheet/menu share one scrim, lock body scroll while open, return focus to the trigger, `Esc` closes the top one.

## Images and video assets (important)
- Use **copyright-free CDN assets** loaded straight from their source, never downloaded: Unsplash (`images.unsplash.com`), Pexels (`images.pexels.com`), Pixabay (`cdn.pixabay.com`). Avatars from Unsplash portraits or `i.pravatar.cc`.
- **Every asset must match its context.** Hero shows neatly folded laundry or a bright laundromat counter; dry-clean section shows a garment on a hanger with a protective cover; pickup section shows a rider collecting a laundry bag at a door; iron section shows a steam iron on a shirt. No random fashion editorials.
- Add size parameters (`?w=900&q=80&auto=format&fit=crop`). Confirm each URL loads.
- Every `<img>` needs `alt`, `loading="lazy"` (except the hero), and an `onerror` fallback to a local SVG in `assets/img/`.
- List every asset in `assets/CREDITS.md` (URL, source, subject, licence).

## Design direction: "Fresh Fold"
- Mood: clean, airy, precise. Chalk white `#FCFDFD`, cool lather `#EAF3F6`, deep indigo-navy `#132A3B`, aqua `#18A5A0` (primary), soft sky `#BFE3E8`, hairlines `#DCE8EC`.
- Motifs: a soft fold-line pattern, a circular "wash cycle" ring used as a progress indicator, pill tags with fabric-care icons.
- **Hero signature:** asymmetric split — left: headline with a live **basket estimator card** (add garments, see the estimate grow); right: a stacked folded-towel composition with a floating "48h turnaround" chip and a pickup CTA.
- Cards are bright and quiet: white surface, hairline border, 14px radius, one soft shadow, a service icon in an aqua tint circle.

## Pages and functionality
### `index.html`
1. Navbar: Services, Pricing, Areas, How it works, Contact, theme toggle, "Book pickup" CTA.
2. Hero with the mini basket estimator (three quick-add chips: Shirt, Panjabi, Bed sheet) and the pickup CTA.
3. Services grid: Wash & Fold, Wash & Iron, Dry Clean, Steam Press, Shoe & Bag Care, Corporate/Bulk — each with turnaround and starting rate.
4. **Price estimator panel** (full version): garment list with steppers grouped by category, service selector (per garment or per kg where applicable), express toggle (+%), delivery zone, live subtotal, express charge, delivery charge and total; a visible "final bill confirmed after counting" note.
5. Turnaround strip: standard 48h, express 24h, dry clean 72h — with an honest "subject to load" line.
6. How it works: 4 steps (book → we collect → wash & check → delivered).
7. Care promise: separate wash for delicates, stain inspection, no harsh bleach claim kept factual, hygiene note, complaint window.
8. Service areas list with zone charges, reviews, FAQ accordion, big footer.

### `service.html?id=...`
- Unknown id gets an accessible not-found state.
- Hero: service name, starting rate, turnaround, ideal for, and a "what's included / not included" two-column list.
- Rate table for that service by garment (from `data.js`), with a note that oversized items (blanket, curtain, quilt) are priced after inspection.
- Care notes: fabric restrictions, what the customer must remove from pockets, liability wording link.
- "Add to basket" per item, related services, sticky mobile bar (Book pickup, WhatsApp).

### `pickup.html`
- Basket review with steppers and remove, grouped by service.
- Schedule: pickup date (next 7 days), slot (2-hour windows with cut-off times), delivery preference (same slot next cycle / specific date), zone.
- Details: name, phone, address, landmark, floor/lift note, special instructions (stain, delicate, separate whites), consent.
- Validation with inline errors; the estimate is shown as "estimated", never as a confirmed invoice.
- Submit opens an encoded WhatsApp message; success screen shows the reference ID, pickup window and "Save my details" (local only).
- No payment, no confirmed pickup until the operator replies on WhatsApp.

### `policy.html` and `README.md`
- `policy.html`: tabbed sections (Privacy, Terms, Damage & liability, Delivery) linkable by hash (`policy.html#liability`).
- `README.md`: file structure, how to change brand/colours/fonts/WhatsApp, how to edit garment rates, services, zones, slots and cut-off times, how to replace images, deploy notes.

## Data and config
```js
// data.js
services: [{ id, name, unit, from, turnaround, includes: [], excludes: [], image }]
items: [{ id, name, category, price: { washFold, washIron, dryClean, press }, care }]
addons: [{ id, name, price }]
zones: [{ id, name, charge, slots: [], cutoff }]
faqs: [{ q, a }]
```
```js
// config.js — the owner edits only this
const CONFIG = {
  brand: { name: "YOUR LAUNDRY", tagline: "Collected, cleaned, delivered" },
  refPrefix: "LD",
  whatsappNumber: "8801XXXXXXXXX",
  currency: "৳",
  pricing: { expressPercent: 40, minOrder: 200, freeDeliveryAbove: 1500 },
  storageKeys: { basket: "ld.basket.v1", details: "ld.details.v1", theme: "ld.theme.v1" }
};
```
Never hardcode these values elsewhere. Read them everywhere through `CONFIG`. Keep the estimate formula visible: `items + add-ons + express% + zone charge − free delivery if above threshold`.

## WhatsApp message shape
```text
🧺 LAUNDRY PICKUP REQUEST — Ref: LD-...
👤 Name: ... · 📞 ... · 📍 Zone/Area: ...
🏠 Address: ... · 🛗 Lift/Floor: ...
🗓️ Pickup: ... · ⏰ Slot: ...
👕 Items:
1. Shirt × 3 — Wash & Iron — ৳...
2. Panjabi × 1 — Dry Clean — ৳...
➕ Add-ons: ... · ⚡ Express: yes/no
💰 Estimated: ৳... · Delivery: ৳... · Total: ৳...
📝 Note: ...
```
Only open `wa.me` after the visitor chooses to continue; keep the item list short enough to stay under ~1,800 encoded characters (summarise if needed). Add a floating WhatsApp bubble on every page that never overlaps back-to-top, toasts or the sticky basket bar.

## Quality checklist
- [ ] All files inside `laundry-service/`; works by opening `index.html`; no console errors.
- [ ] Estimator totals are correct for each service type, express toggle, zone charge and free-delivery threshold; zero-state handled.
- [ ] The estimate is always labelled as an estimate; no final-invoice claim.
- [ ] Basket persists across pages, survives refresh, and clears after success.
- [ ] Both themes polished; toggle saved across pages; no flash; system preference respected.
- [ ] Images match context, load, have fallbacks, and credits are complete.
- [ ] Meta, Open Graph, JSON-LD, favicon, README and policy complete.
- [ ] Layout checked at 360px, 768px, 1024px, 1440px; no horizontal scroll.

## Output
Build in this order: `index.html` → `service.html` → `pickup.html` → `policy.html` → `README.md`. Write files in full (no TODO placeholders). Finish with a short guide to editing rates, services, zones, express fee, cut-off times and WhatsApp.

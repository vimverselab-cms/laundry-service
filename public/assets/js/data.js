/* data.js: services, garment rates, add-ons and pickup areas. Sample rates in taka. */
'use strict';
/* key: which price column in ITEMS the service uses. hours: usual turnaround. express: can be done in express time. */
const SERVICES = [
  { id: "wash-fold", key: "washFold", name: "Wash & Fold", icon: "shirt", hours: 48, express: true, image: 4440572, alt: "Hands holding a freshly folded white T-shirt over a blue cover",
    line: "Everyday clothes, washed by colour, dried and folded flat.", ideal: "Daily wear, gym clothes, towels and bed sheets",
    includes: ["Sorting by colour and fabric", "Machine wash with mild detergent", "Tumble or line drying", "Folding and packing by person if you ask"],
    excludes: ["Ironing", "Hand washing", "Removing old or set stains"],
    care: ["Whites and new dark clothes can bleed. Tell us if you want them washed separately.", "Wool, silk and anything with beadwork should go to dry clean.", "By the kilo, clothes are weighed dry at the counter and rounded to the nearest 100 g."] },
  { id: "dry-clean", key: "dryClean", name: "Dry Clean", icon: "sparkles", hours: 72, express: false, image: 325876, alt: "Row of blue suit jackets on hangers",
    line: "For suits, silk and anything the label says not to wash.", ideal: "Suits, blazers, silk sarees, shawls and winter coats",
    includes: ["Stain check before cleaning", "Solvent cleaning suited to the fabric", "Steam finish", "Hanger and garment cover"],
    excludes: ["Repairs and alterations", "Replacing missing buttons", "Re-dyeing faded colour"],
    care: ["Point out stains when we collect. Some set stains only get lighter.", "Beads, sequins and glued trim can react to solvent. We may ask you to accept the risk or return the piece uncleaned.", "Old silk can tear at the folds. We check it with you first."] },
  { id: "wash-iron", key: "washIron", name: "Wash & Iron", icon: "waves", hours: 48, express: true, image: 28576623, alt: "Pressed white shirts beside an iron",
    line: "Washed, then steam ironed and ready to wear.", ideal: "Office shirts, panjabis, kameez sets and school uniforms",
    includes: ["Sorting by colour and fabric", "Machine wash with mild detergent", "Steam ironing, collar and cuffs first", "Folded, or on hangers with the add-on"],
    excludes: ["Heavy starch unless you ask", "Dry-clean-only fabric", "Repairs"],
    care: ["Printed logos and rubber prints are ironed inside out.", "Tell us if a garment has shrunk before. We will dry it without heat.", "Linen will show light creases again after folding."] },
  { id: "steam-press", key: "press", name: "Steam Press", icon: "cloud", hours: 48, express: true, image: 5901623, alt: "Hand pressing a garment with a steam iron",
    line: "Clean clothes pressed only, no washing.", ideal: "Washed clothes that only need a proper press",
    includes: ["Steam ironing at the label temperature", "A quick check for loose threads", "Folded and packed"],
    excludes: ["Washing or stain removal", "Pressing clothes that are not clean"],
    care: ["Ironing sets a stain. We send back pieces with visible stains unpressed.", "Velvet and pleats are steamed without contact.", "Please send clothes dry."] },
  { id: "shoe-bag", key: "care", name: "Shoe & Bag Care", icon: "footprints", hours: 96, express: false, image: 2873383, alt: "Hands brushing a brown leather shoe",
    line: "Brushed, wiped and conditioned by hand.", ideal: "Sneakers, leather shoes, backpacks and handbags",
    includes: ["Hand brushing and surface cleaning", "Lace and insole wash for sneakers", "Conditioner for smooth leather", "Air drying away from direct sun"],
    excludes: ["Sole repair or stitching", "Colour restoration", "Polish on suede"],
    care: ["Suede and nubuck are only dry brushed.", "Yellowed rubber soles rarely turn fully white again.", "Take out insoles you do not want washed."] },
  { id: "corporate", key: null, name: "Corporate & Bulk", icon: "building-2", hours: null, express: false, image: 6466228, alt: "Person carrying a tall stack of folded white towels",
    line: "Weekly rounds for hotels, clinics, salons and offices.", ideal: "Uniforms, linen and towels, from about 30 kg a week",
    includes: ["Fixed pickup days", "A count sheet for each round", "Separate loads for each client", "Monthly bill"],
    excludes: ["Infected or hazardous linen", "Same-day loads without notice"],
    care: ["Rates depend on weight, fabric and distance, so we quote after a first visit.", "We test one small load before a contract starts.", "Clinics must bag and label linen before pickup."] }
];
/* price: one column for each service. null means "priced after inspection". Leave a column out when the service does not suit the item. */
const CATEGORIES = [["everyday", "Everyday wear"], ["traditional", "Traditional wear"], ["formal", "Formal and winter"], ["home", "Bed and bath"], ["large", "Large items"], ["shoes", "Shoes"], ["bags", "Bags"], ["kilo", "By the kilo"]];
const ITEMS = [
  { id: "shirt", name: "Shirt", category: "everyday", price: { washFold: 25, washIron: 40, dryClean: 90, press: 15 }, care: "Empty the pocket" },
  { id: "tshirt", name: "T-shirt or polo", category: "everyday", price: { washFold: 20, washIron: 30, dryClean: 70, press: 12 }, care: "Turn prints inside out" },
  { id: "trousers", name: "Trousers", category: "everyday", price: { washFold: 30, washIron: 45, dryClean: 100, press: 18 }, care: "Remove the belt" },
  { id: "jeans", name: "Jeans", category: "everyday", price: { washFold: 35, washIron: 50, dryClean: 110, press: 20 }, care: "New denim can bleed" },
  { id: "kids", name: "Children's wear", category: "everyday", price: { washFold: 15, washIron: 25, press: 10 }, care: "One piece" },
  { id: "panjabi", name: "Panjabi", category: "traditional", price: { washFold: 30, washIron: 50, dryClean: 120, press: 20 }, care: "Cotton or linen" },
  { id: "kameez", name: "Kameez set", category: "traditional", price: { washFold: 45, washIron: 75, dryClean: 180, press: 30 }, care: "Three pieces, counted as one" },
  { id: "saree-cotton", name: "Cotton saree", category: "traditional", price: { washFold: 50, washIron: 90, dryClean: 200, press: 40 }, care: "Starch on request" },
  { id: "saree-silk", name: "Silk or katan saree", category: "traditional", price: { dryClean: 350, press: 80 }, care: "Dry clean only" },
  { id: "blazer", name: "Blazer or coat", category: "formal", price: { dryClean: 250, press: 60 }, care: "Check the inner pocket" },
  { id: "suit", name: "Two-piece suit", category: "formal", price: { dryClean: 400, press: 100 }, care: "Cleaned as a pair" },
  { id: "sweater", name: "Sweater", category: "formal", price: { washFold: 40, dryClean: 150 }, care: "Dried flat" },
  { id: "shawl", name: "Shawl", category: "formal", price: { dryClean: 180, press: 40 }, care: "Wool or pashmina" },
  { id: "bedsheet", name: "Bed sheet, double", category: "home", price: { washFold: 50, washIron: 80, dryClean: 150, press: 35 }, care: "Without pillow covers" },
  { id: "pillow", name: "Pillow cover", category: "home", price: { washFold: 12, washIron: 18, press: 8 }, care: "One piece" },
  { id: "towel", name: "Bath towel", category: "home", price: { washFold: 30 }, care: "No softener, keeps it absorbent" },
  { id: "blanket", name: "Blanket", category: "large", price: { washFold: null, dryClean: null }, care: "Priced by size and weight" },
  { id: "curtain", name: "Curtain panel", category: "large", price: { washFold: null, washIron: null, dryClean: null }, care: "Take off hooks and rings" },
  { id: "quilt", name: "Quilt or comforter", category: "large", price: { washFold: null, dryClean: null }, care: "We check the filling first" },
  { id: "sneakers", name: "Sneakers", category: "shoes", price: { care: 250 }, care: "One pair" },
  { id: "leather-shoes", name: "Leather shoes", category: "shoes", price: { care: 300 }, care: "One pair, smooth leather" },
  { id: "sandals", name: "Sandals", category: "shoes", price: { care: 150 }, care: "One pair" },
  { id: "backpack", name: "Backpack", category: "bags", price: { care: 300 }, care: "Empty every pocket" },
  { id: "handbag", name: "Handbag", category: "bags", price: { care: 400 }, care: "Leather or fabric" },
  { id: "mixed-kg", name: "Mixed laundry", unit: "kg", category: "kilo", price: { washFold: 90, washIron: 150 }, care: "About 4 to 5 garments a kilo" },
  { id: "linen-kg", name: "Sheets and towels", unit: "kg", category: "kilo", price: { washFold: 80, washIron: 130 }, care: "Weighed dry" }
];
/* Charged once for the whole order. */
const ADDONS = [
  { id: "stain", name: "Stain pre-treatment", price: 60 },
  { id: "whites", name: "Separate wash for whites", price: 80 },
  { id: "hangers", name: "Return on hangers", price: 50 }
];
/* slots: start hour of each two-hour round. cutoff: hours before the round starts when booking closes. */
const ZONES = [
  { id: "dhanmondi", name: "Dhanmondi & Mohammadpur", charge: 40, slots: [8, 10, 14, 16, 18, 20], cutoff: 2 },
  { id: "gulshan", name: "Gulshan, Banani & Baridhara", charge: 60, slots: [8, 10, 14, 16, 18, 20], cutoff: 2 },
  { id: "mirpur", name: "Mirpur & Pallabi", charge: 60, slots: [10, 14, 16, 18], cutoff: 3 },
  { id: "bashundhara", name: "Bashundhara & Badda", charge: 70, slots: [10, 14, 16, 18], cutoff: 3 },
  { id: "motijheel", name: "Motijheel & Paltan", charge: 60, slots: [8, 10, 14, 16], cutoff: 3 },
  { id: "uttara", name: "Uttara", charge: 80, slots: [10, 14, 18], cutoff: 4 },
  { id: "old-dhaka", name: "Lalbagh & Old Dhaka", charge: 80, slots: [10, 16], cutoff: 4 }
];

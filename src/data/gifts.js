/**
 * Round 1 Over-the-Top Luxury Gifts + Obvious Dud + Cinderella Glow-Up + $5 Chick-fil-A Consolation
 * AND Round 2 "Danish Maritime Customs" 5-Tier Collective Downgrade Cascade.
 */

export const ROUND1_GIFTS = {
  rolex: {
    id: 'rolex',
    kind: 'luxury',
    model: 'rolex',
    thumb: './assets/prizes/rolex-card.jpg',
    eyebrow: 'GENEVA  ·  18K SOLID GOLD',
    title: 'Rolex Day-Date 40',
    short: '18k Gold Rolex',
    tagline: 'Fluted 18k yellow gold bezel, sunburst emerald dial, President bracelet. Zero waitlist. Totally real.',
    subViews: null,
  },
  burberry: {
    id: 'burberry',
    kind: 'luxury',
    model: 'burberry',
    thumb: './assets/prizes/burberry-card.jpg',
    eyebrow: 'LONDON  ·  HERITAGE COLLECTION',
    title: 'Burberry Heritage Satchel',
    short: 'Burberry Satchel',
    tagline: 'Woven Scottish tartan check, dark espresso bridle leather, brushed gold padlock. Equally at home in Milan or Target.',
    subViews: null,
  },
  tokyo: {
    id: 'tokyo',
    kind: 'luxury',
    model: 'tokyo',
    thumb: './assets/prizes/still1.webp',
    eyebrow: 'JAPAN AIRLINES  ·  FIRST CLASS FOR TWO',
    title: 'First-Class Tokyo & Kyoto',
    short: 'First-Class Tokyo',
    tagline: 'Fourteen nights across Japan. Two private A350 suites, Tokyo Tower penthouse, Kyoto cedar onsen, Okinawa catamaran.',
    subViews: [
      { key: 'tokyo', label: 'Boarding Passes' },
      { key: 'tokyoSight', label: 'Tokyo Tower' },
      { key: 'kyotoSight', label: 'Kyoto & Fuji' },
      { key: 'okinawaSight', label: 'Okinawa Villa' },
    ],
  },
  book: {
    id: 'book',
    kind: 'dud',
    model: 'book',
    thumb: './assets/prizes/still3.webp',
    eyebrow: 'OFFICE LEISURE DIVISION  ·  99¢',
    title: 'Coloring Book for People Who Hate Fun',
    short: 'Tiny Gray Coloring Book',
    tagline: 'Pocket edition (2 × 3 inches, quarter shown for scale). Highlights: an empty parking space, a beige wall, a second beige wall. Markers & crayons NOT included.',
    subViews: null,
  },
  porsche: {
    id: 'porsche',
    kind: 'upgrade',
    model: 'porsche',
    thumb: './assets/prizes/still0.webp',
    eyebrow: 'CINDERELLA GLOW-UP  ·  701 HP',
    title: 'Porsche 911 Turbo S + Unlimited Starbucks',
    short: 'Green Porsche 911',
    tagline: 'Deep forest green, champagne wheels, cognac leather—and a 365-day Unlimited Starbucks card tucked inside the console.',
    subViews: [
      { key: 'porsche', label: 'The 911 Turbo S' },
      { key: 'starbucks', label: 'Inside the Console' },
    ],
  },
  chickfila: {
    id: 'chickfila',
    kind: 'penalty',
    model: 'chickfila',
    thumb: './assets/prizes/chickfila-card.jpg',
    eyebrow: 'POOF  ·  CONSOLATION PRIZE',
    title: '$5 Chick-fil-A Gift Card',
    short: '$5 Chick-fil-A Card',
    tagline: 'Good for one chicken sandwich. Waffle fries sold separately. Tax not included. Closed Sundays.',
    subViews: null,
  },
};

export const INITIAL_BOX_IDS = ['rolex', 'burberry', 'tokyo', 'book'];

/**
 * Round 2: "Danish Maritime Customs: The Reality Check"
 * Every player starts at Tier 0 (genuinely nice, plausibly real gifts).
 * Each collective wrong answer or timeout drops ALL 4 players together down 1 tier!
 */
export const CUSTOMS_TIER_NAMES = [
  { tier: 0, badge: 'TIER 1 · ACTUALLY NICE', tone: 'gold', note: 'Customs seized the billionaire loot—but left genuinely lovely gifts.' },
  { tier: 1, badge: 'TIER 2 · TARGET RUN PRACTICAL', tone: 'amber', note: '1 collective miss! Customs downgraded everyone to sensible aisle-7 goods.' },
  { tier: 2, badge: 'TIER 3 · MILDLY DEPRESSING', tone: 'orange', note: '2 collective misses! Your gifts now feel like an airport delay.' },
  { tier: 3, badge: 'TIER 4 · PEAK MUNDANE', tone: 'red', note: '3 collective misses! We have entered kitchen-junk-drawer territory.' },
  { tier: 4, badge: 'TIER 5 · ROCK BOTTOM', tone: 'crimson', note: '4 collective misses! Danish Customs took everything except pure comedy.' },
];

// 4 gift tracks (one assigned per player slot 0..3), each with 5 tiers (0 = nice .. 4 = rock bottom)
export const CUSTOMS_TRACKS = [
  // Track 0: Coffee track
  [
    { icon: '☕', name: 'Italian Barista Espresso Machine', subtitle: 'Brushed steel, silky microfoam, café mornings forever.' },
    { icon: '🫖', name: 'Plastic Electric Kettle', subtitle: 'Takes six full minutes to boil. Mildly loud.' },
    { icon: '🧃', name: 'Box of Store-Brand Instant Coffee', subtitle: 'Just stir into lukewarm tap water.' },
    { icon: '🪵', name: 'One Wooden Coffee Stirrer', subtitle: 'Unwrapped. Splinter-forward finish.' },
    { icon: '📦', name: 'An Empty Medium Amazon Box', subtitle: 'Tape already peeled. Very spacious.' },
  ],
  // Track 1: Cozy textile track
  [
    { icon: '🧣', name: 'Scottish Cashmere Throw Blanket', subtitle: 'Heirloom oatmeal knit. Ridiculously soft.' },
    { icon: '🛋️', name: 'Gray Microfiber Fleece Throw', subtitle: 'Generates light static electricity in winter.' },
    { icon: '✈️', name: 'Thin Blue Airplane Blanket', subtitle: 'Faintly haunted by Seat 28B.' },
    { icon: '🧦', name: 'One Lonely Left Sock', subtitle: 'Warm heather gray. Partner missing since 2024.' },
    { icon: '🔧', name: 'One Spare IKEA Allen Wrench', subtitle: 'Fits a bookshelf you no longer own.' },
  ],
  // Track 2: Audio track
  [
    { icon: '🎧', name: 'Studio Noise-Canceling Headphones', subtitle: 'Champagne aluminum. Instant peaceful silence.' },
    { icon: '🎵', name: 'Tangled Wired Earbuds', subtitle: 'The left ear works if you hold the cord just right.' },
    { icon: '🧡', name: 'Loose Neon Foam Earplugs', subtitle: 'One pair. No carrying case.' },
    { icon: '🥖', name: 'Ziploc Bag of Bread Twist-Ties', subtitle: 'Curated kitchen-drawer heritage collection.' },
    { icon: '🧲', name: '2019 Dentist Fridge Magnet', subtitle: 'Still cheerfully says "Call Today!"' },
  ],
  // Track 3: Wellness / stationery track
  [
    { icon: '🕯️', name: 'Copenhagen Hygge Spa & Candle Set', subtitle: 'Hand-poured pine & amber candles plus linen robe.' },
    { icon: '🧴', name: 'Vanilla Sugar Body Lotion', subtitle: 'The exact scent everyone politely re-gifts.' },
    { icon: '🫧', name: 'Travel-Size Hand Sanitizer', subtitle: 'Unscented. Slightly sticky flip cap.' },
    { icon: '📝', name: 'Half-Used Sticky Note Pad', subtitle: 'Bottom twelve sheets gently curled.' },
    { icon: '📘', name: 'That 2×3" Gray Coloring Book', subtitle: 'It came back. Still no markers.' },
  ],
];

// ============================================================================
// WANDRLY · PACKAGES — every trip that has its own page at /trips/<slug>.
//
// The price a visitor sees in "Build your trip" is made of four honest parts:
//   flights      return fare from Dhaka per person, by month and class      (src/data/fares.ts)
//   stay         the chosen stay's price per room per night × nights, shared by two adults
//   transfers    airport pick-ups, private drivers, guides, park and entry fees, internal
//                flights or trains, per person (children 2–11 pay half)
//   visa help    the visa fee plus our paperwork, per person (0 where no visa is needed)
// Stays and transfers are priced at realistic 2026 rates for the hotels, camps and drivers we would
// use (about ৳124 to the US dollar). The "from" price shown on every card on the site is calculated
// from this same breakdown (fromPrice below), so a card and its package page always agree.
// Domestic trips in Bangladesh replace the flight class with "Getting there": a short domestic
// flight, a private AC car with driver, or an AC bus.
// ============================================================================

import { GUIDES, JOURNEY_DETAILS, type Guide } from "@/data/details"
import { JOURNEYS } from "@/data/site"
import { fareFor, FARES } from "@/data/fares"

const W = "/images/world/"
const S = "/images/stay/"
const BD = "/images/bd/"
const TH = "/images/th/"

export type Stay = { id: string; name: string; line: string; img: string; perNight: number }
export type Day = { day: string; title: string; text?: string }
export type Ground = { id: "flight" | "car" | "bus"; label: string; line: string; price: number }
export type Trip = {
  slug: string
  title: string
  country: string
  place: string
  region: string
  /** for the filter: Safari, Islands & beaches, Mountains & nature, Cities & culture */
  type: "Safari" | "Islands & beaches" | "Mountains & nature" | "Cities & culture"
  feel: string
  hero: string
  heroAlt: string
  gallery: [string, string][]
  intro: string
  nights: number
  itinerary: Day[]
  includes: string[]
  notIncluded: string[]
  stays: Stay[]
  fare: string
  /** domestic trips only: the ways to get there from Dhaka */
  ground?: Ground[]
  /** per person, children 2–11 pay half */
  transfers: number
  visa: { text: string; fee: number }
  /** best months (1 = January) and the same in words */
  best: number[]
  bestText: string
  /** months when stays cost about 15% more (high season at the destination) */
  high: number[]
  highlights: string[]
  faqs: [string, string][]
  domestic?: boolean
}

// ---------------------------------------------------------------- stays, by kind of trip
type Tier = { name: string; line: string; img: string }
const TIERS: Record<string, [Tier, Tier, Tier]> = {
  safari: [
    { name: "Classic safari lodge", line: "Comfortable rooms with a view of the plains, all meals, shared game drives.", img: S + "safari-camp.jpg" },
    { name: "Luxury tented camp", line: "Eight to twelve canvas suites, a private guide and vehicle, meals and drinks included.", img: W + "kenya-elephants.jpg" },
    { name: "Private conservancy camp", line: "An exclusive concession with walking safaris, night drives and no crowds at sightings.", img: W + "botswana-sunset.jpg" },
  ],
  islands: [
    { name: "Classic beach resort", line: "A garden or beach villa steps from the sand, breakfast and dinner included.", img: S + "beach-resort.jpg" },
    { name: "Overwater villa", line: "A villa on stilts over the lagoon with a deck, ladder into the sea and half board.", img: S + "overwater-villa.jpg" },
    { name: "Private pool villa", line: "Your own pool and garden, a butler, and every meal included.", img: S + "pool-villa.jpg" },
  ],
  city: [
    { name: "Boutique 5★ hotel", line: "A small, central luxury hotel we know well, breakfast included.", img: S + "classic-hotel.jpg" },
    { name: "Luxury 5★ hotel", line: "One of the city's finest hotels, with a spa, views and a club lounge.", img: S + "luxury-resort.jpg" },
    { name: "Boutique heritage hotel", line: "A small hotel in a historic building, full of character, with a personal host.", img: W + "pool-dusk.jpg" },
  ],
  mountains: [
    { name: "Classic mountain hotel", line: "A warm, family-run hotel with mountain views, breakfast included.", img: S + "chalet.jpg" },
    { name: "Luxury lodge", line: "A spa lodge with big windows on the peaks, half board.", img: W + "swiss-valley.jpg" },
    { name: "Private chalet or villa", line: "Your own chalet or villa, a host, and a private driver every day.", img: S + "luxury-resort.jpg" },
  ],
}
const stays = (tier: keyof typeof TIERS, rates: [number, number, number], over: Partial<Tier>[] = []): Stay[] =>
  TIERS[tier].map((t, i) => ({ id: ["classic", "luxury", "private"][i], ...t, ...over[i], perNight: rates[i] }))

// ---------------------------------------------------------------- shared wording
const BASE_INCLUDES = ["Return flights from Dhaka (DAC), economy or business", "Airport pick-ups and private transfers", "Hand-picked stays with breakfast", "Local guides on the days that need one", "Visa paperwork prepared for you", "Travel insurance arranged", "Your planner on WhatsApp, 24/7, while you travel"]
const BASE_NOT = ["Meals not listed in the itinerary", "Tips and personal spending", "Optional activities you add on the way"]

const faqs = (t: { country: string; bestText: string; visa: { text: string }; domestic?: boolean }): [string, string][] => [
  ["What does the price include?", "Everything in the list above: flights from Dhaka, your stay, transfers and guides, and the visa paperwork, with one clear price in taka. The flight part is an estimated fare until we book, and we always show you the confirmed price before you pay anything."],
  ["When is the best time to go?", t.bestText],
  ...(t.domestic ? [] : [["Do I need a visa with a Bangladeshi passport?", t.visa.text] as [string, string]]),
  ["Can we change the itinerary?", "Always. This is a starting point. Tell your planner what you would like to add, skip or slow down, and we will rewrite the days around you."],
  ["Do children pay less?", "Yes. Children aged 2 to 11 pay 75% of the adult air fare, half of the transfers and guides, and share their parents' room for a small extra-bed charge. Infants under 2 pay a small fare; ask us for the exact amount."],
  ["How do we pay?", "Nothing is paid online. Once you approve the plan, your planner confirms flights and hotels and sends an invoice for a deposit (usually 30%) by bank transfer or card. The rest is due 30 days before you travel."],
]

// ---------------------------------------------------------------- the international packages
type Intl = { tr: number; fare: string; rates: [number, number, number]; tier: keyof typeof TIERS; over?: Partial<Tier>[]; visa: { text: string; fee: number }; best: number[]; high: number[]; nights: number; type: Trip["type"] }
const SCHENGEN = { text: "A Schengen visa is needed. Apply at the visa centre in Dhaka up to six months before you travel and at least four weeks ahead; we prepare the whole file (bank statements, hotel and flight bookings, insurance) and book your appointment.", fee: 19000 }
const INTL: Record<string, Intl> = {
  kenya: { tr: 240000, fare: "NBO", tier: "safari", rates: [202000, 309000, 444000], nights: 6, type: "Safari", best: [1, 2, 7, 8, 9, 10], high: [7, 8, 9, 10, 12], visa: { text: "Kenya needs an Electronic Travel Authorisation (eTA), applied online before you fly, usually approved within a few days. We fill it in with you.", fee: 7500 } },
  tanzania: { tr: 275000, fare: "JRO", tier: "safari", rates: [201000, 314000, 453000], nights: 7, type: "Safari", best: [1, 2, 6, 7, 8, 9, 10], high: [7, 8, 9, 10, 12], visa: { text: "Tanzania issues an e-visa online before travel; allow about two to three weeks. We prepare and track the application.", fee: 9500 } },
  botswana: { tr: 410000, fare: "MUB", tier: "safari", rates: [278000, 439000, 615000], nights: 7, type: "Safari", best: [5, 6, 7, 8, 9, 10], high: [6, 7, 8, 9, 10], visa: { text: "Bangladeshi passport holders need a Botswana visa in advance; allow about four weeks. A South African transit visa may also be needed if you change planes in Johannesburg. We arrange both.", fee: 16000 } },
  "south-africa": { tr: 275000, fare: "CPT", tier: "city", rates: [79000, 158000, 122000], over: [{}, {}, { name: "Winelands farm hotel", line: "A small hotel among the vines of Franschhoek, with a long table lunch.", img: W + "capetown-sunset.jpg" }], nights: 7, type: "Cities & culture", best: [1, 2, 3, 4, 10, 11, 12], high: [12, 1, 2], visa: { text: "A South African visitor visa is needed in advance, applied through the visa centre; allow about four weeks. We prepare the file and book the appointment.", fee: 10000 } },
  egypt: { tr: 245000, fare: "CAI", tier: "city", rates: [49000, 107000, 156000], over: [{}, {}, { name: "Nile dahabiya cabin", line: "A suite on a small traditional sailing boat between Luxor and Aswan, all meals included.", img: W + "egypt-pyramids-sunset.jpg" }], nights: 7, type: "Cities & culture", best: [1, 2, 3, 4, 10, 11, 12], high: [12, 1, 2], visa: { text: "Egypt needs a visa arranged in advance through the embassy in Dhaka; allow two to three weeks. We prepare the application.", fee: 8000 } },
  morocco: { tr: 190000, fare: "RAK", tier: "city", rates: [46000, 100000, 144000], over: [{ name: "Classic riad", line: "A traditional courtyard house in the medina, breakfast on the roof terrace.", img: S + "classic-hotel.jpg" }, {}, { name: "Luxury desert camp", line: "A private tent among the Sahara dunes, dinner under the stars.", img: S + "safari-camp.jpg" }], nights: 8, type: "Cities & culture", best: [3, 4, 5, 10, 11], high: [3, 4, 10, 12], visa: { text: "Morocco needs a visa in advance for Bangladeshi passport holders (the electronic visa if you are eligible, otherwise through a Moroccan embassy). We check which applies and prepare it.", fee: 13000 } },
  turkiye: { tr: 175000, fare: "IST", tier: "city", rates: [39000, 88000, 117000], over: [{}, {}, { name: "Cappadocia cave suite", line: "A suite carved into the rock, with a terrace for watching the balloons at dawn.", img: W + "cappadocia-a.jpg" }], nights: 7, type: "Cities & culture", best: [4, 5, 6, 9, 10], high: [5, 6, 9, 10], visa: { text: "Türkiye needs a visa from the embassy in Dhaka; if you already hold a valid US, UK or Schengen visa you may be able to use the e-visa instead. We check and prepare it.", fee: 12000 } },
  switzerland: { tr: 285000, fare: "ZRH", tier: "mountains", rates: [90000, 165000, 247000], nights: 7, type: "Mountains & nature", best: [6, 7, 8, 9, 12, 1, 2], high: [7, 8, 12], visa: SCHENGEN },
  italy: { tr: 215000, fare: "NAP", tier: "city", rates: [92000, 189000, 296000], over: [{}, { name: "Luxury cliffside hotel", line: "A terrace room above Positano, with the sea and the bells below.", img: S + "luxury-resort.jpg" }, { name: "Private coast villa", line: "A villa with a lemon garden and a pool over the sea, with a cook on request.", img: S + "pool-villa.jpg" }], nights: 7, type: "Islands & beaches", best: [5, 6, 9, 10], high: [6, 7, 8], visa: SCHENGEN },
  greece: { tr: 205000, fare: "JTR", tier: "islands", rates: [87000, 175000, 277000], over: [{ name: "Classic cave hotel", line: "A white cave room in Oia or Imerovigli, with a shared caldera terrace.", img: S + "classic-hotel.jpg" }, { name: "Caldera suite", line: "Your own terrace and plunge pool over the caldera, facing the sunset.", img: S + "luxury-resort.jpg" }, {}], nights: 6, type: "Islands & beaches", best: [5, 6, 9, 10], high: [6, 7, 8], visa: SCHENGEN },
  france: { tr: 160000, fare: "CDG", tier: "city", rates: [95000, 197000, 158000], nights: 6, type: "Cities & culture", best: [4, 5, 6, 9, 10], high: [5, 6, 9, 12], visa: SCHENGEN },
  iceland: { tr: 230000, fare: "KEF", tier: "mountains", rates: [94000, 166000, 249000], over: [{}, { name: "Luxury lodge", line: "A design lodge on the south coast, with glass walls for the northern lights.", img: W + "iceland-aerial.jpg" }, {}], nights: 7, type: "Mountains & nature", best: [6, 7, 8, 9, 2, 3], high: [6, 7, 8], visa: SCHENGEN },
  nepal: { tr: 150000, fare: "KTM", tier: "mountains", rates: [30000, 64000, 99000], over: [{ name: "Classic hotel and tea houses", line: "Good city hotels, a lakeside hotel in Pokhara and the best tea houses on the trail.", img: S + "chalet.jpg" }, { name: "Luxury lodges", line: "Heritage hotels in Kathmandu and a spa lodge above Pokhara.", img: W + "nepal-clouds.jpg" }, { name: "Private mountain lodge", line: "Small luxury lodges along the trail, with a private guide and porter.", img: S + "luxury-resort.jpg" }], nights: 6, type: "Mountains & nature", best: [3, 4, 10, 11], high: [10, 11], visa: { text: "Good news: as a SAARC country, Bangladeshi passport holders get a free tourist visa on arrival in Kathmandu for up to 30 days, once a year. Bring a passport photo and a passport valid for six months.", fee: 0 } },
  japan: { tr: 230000, fare: "KIX", tier: "city", rates: [57000, 134000, 115000], over: [{}, {}, { name: "Traditional ryokan", line: "Tatami rooms, a private onsen bath and a kaiseki dinner served in your room.", img: S + "ryokan.jpg" }], nights: 8, type: "Cities & culture", best: [3, 4, 10, 11], high: [3, 4, 11], visa: { text: "Japan needs a tourist visa from the embassy in Dhaka (through its visa centre); allow about two weeks. We prepare the itinerary letter and documents the embassy asks for.", fee: 7000 } },
  "south-korea": { tr: 180000, fare: "ICN", tier: "city", rates: [48000, 112000, 98000], over: [{}, {}, { name: "Hanok guesthouse", line: "A traditional wooden house in Bukchon, with floor heating, a courtyard and breakfast.", img: "/images/kr/seoul-bukchon.jpg" }], nights: 6, type: "Cities & culture", best: [4, 5, 10, 11], high: [4, 10], visa: { text: "South Korea needs a visitor visa in advance for Bangladeshi passport holders, applied through the Korea Visa Application Center in Dhaka; allow about three to four weeks. We prepare the file and book your appointment.", fee: 6000 } },
  bali: { tr: 130000, fare: "DPS", tier: "islands", rates: [41000, 103000, 167000], over: [{ name: "Classic boutique resort", line: "A garden resort in Ubud or Seminyak, breakfast included.", img: S + "beach-resort.jpg" }, { name: "Luxury jungle resort", line: "A suite above the Ayung river valley with an infinity pool.", img: S + "luxury-resort.jpg" }, {}], nights: 7, type: "Islands & beaches", best: [4, 5, 6, 7, 8, 9, 10], high: [7, 8, 12], visa: { text: "Indonesia issues an electronic visa online before travel; allow about a week. We apply with you and print the approval.", fee: 7000 } },
  maldives: { tr: 160000, fare: "MLE", tier: "islands", rates: [98000, 169000, 249000], nights: 4, type: "Islands & beaches", best: [1, 2, 3, 4, 11, 12], high: [12, 1, 2, 3, 4], visa: { text: "No visa needed in advance: every visitor gets a free 30-day visa on arrival in Malé. You need a passport valid for six months, your resort booking, a return ticket and the online IMUGA form, which we fill in for you.", fee: 0 } },
  "sri-lanka": { tr: 130000, fare: "CMB", tier: "city", rates: [30000, 67000, 103000], over: [{}, { name: "Luxury tea-estate bungalow", line: "A colonial planter's bungalow in the hills, with a butler and the tea fields outside.", img: "/images/studio/tea-garden.jpg" }, { name: "Private beach villa", line: "A villa on the south coast with a pool and a cook.", img: S + "pool-villa.jpg" }], nights: 7, type: "Islands & beaches", best: [1, 2, 3, 4, 12], high: [12, 1, 2, 3], visa: { text: "Sri Lanka needs an ETA (electronic travel authorisation), applied online before you fly; it is usually approved within a day. We do it for you.", fee: 5000 } },
  uae: { tr: 75000, fare: "DXB", tier: "city", rates: [65000, 151000, 237000], over: [{}, { name: "Luxury beach resort", line: "A resort on the Palm with its own beach, pools and spa.", img: S + "beach-resort.jpg" }, { name: "Private pool villa", line: "A villa with its own pool and butler.", img: S + "pool-villa.jpg" }], nights: 4, type: "Cities & culture", best: [1, 2, 3, 11, 12], high: [12, 1, 2], visa: { text: "The UAE tourist visa is arranged in advance through an airline or hotel sponsor; allow about a week. We apply for it with your flights and hotel.", fee: 15000 } },
  peru: { tr: 405000, fare: "LIM", tier: "city", rates: [52000, 121000, 172000], over: [{}, {}, { name: "Sacred Valley hacienda", line: "A restored hacienda among the fields of the Sacred Valley, with a private guide.", img: W + "peru-andes.jpg" }], nights: 9, type: "Cities & culture", best: [5, 6, 7, 8, 9], high: [6, 7, 8], visa: { text: "Peru needs a visa in advance for Bangladeshi passport holders, unless you already hold a valid US, UK, Canadian, Australian or Schengen visa, in which case no Peru visa is needed. We check and prepare it.", fee: 10000 } },
}

const heroAlt = (g: Guide) => g.gallery[0][1]
function fromGuide(g: Guide): Trip {
  const x = INTL[g.slug]
  const d: Day[] = g.route.map(([day, title]) => ({ day, title }))
  const t: Trip = {
    slug: g.slug, title: `${g.name}: ${g.place}`, country: g.name, place: g.place, region: g.region, type: x.type, feel: g.feel,
    hero: g.gallery[0][0], heroAlt: heroAlt(g), gallery: g.gallery, intro: g.intro, nights: x.nights, itinerary: d,
    includes: BASE_INCLUDES, notIncluded: BASE_NOT, stays: stays(x.tier, x.rates, x.over), fare: x.fare,
    transfers: x.tr, visa: x.visa, best: x.best, bestText: g.best, high: x.high, highlights: g.experiences, faqs: [],
  }
  t.faqs = faqs({ country: t.country, bestText: t.bestText, visa: t.visa })
  return t
}

// ---------------------------------------------------------------- the three signature journeys
const JOURNEY_EXTRA: Record<string, { tr: number; fare: string; tier: keyof typeof TIERS; rates: [number, number, number]; nights: number; type: Trip["type"]; visa: { text: string; fee: number }; best: number[]; high: number[]; country: string; feel: string }> = {
  "the-great-migration": { tr: 375000, fare: "NBO", tier: "safari", rates: [216000, 346000, 490000], nights: 8, type: "Safari", country: "Kenya & Tanzania", feel: "Wild and wide open", best: [7, 8, 9, 10], high: [7, 8, 9, 10], visa: { text: "You need Kenya's online eTA and a Tanzania e-visa, both applied for online before you fly. We prepare both.", fee: 16000 } },
  "alps-and-the-amalfi-coast": { tr: 365000, fare: "ZRH", tier: "mountains", rates: [92000, 174000, 266000], nights: 9, type: "Mountains & nature", country: "Switzerland & Italy", feel: "Quiet and high", best: [5, 6, 7, 8, 9], high: [7, 8], visa: SCHENGEN },
  "kyoto-in-autumn": { tr: 275000, fare: "NRT", tier: "city", rates: [64000, 148000, 127000], nights: 7, type: "Cities & culture", country: "Japan", feel: "Stories and history", best: [11, 12], high: [11], visa: INTL.japan.visa },
}
function fromJourney(j: (typeof JOURNEYS)[number]): Trip {
  const slug = j.name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-")
  const d = JOURNEY_DETAILS[slug]
  const x = JOURNEY_EXTRA[slug]
  const t: Trip = {
    slug, title: j.name, country: x.country, place: j.place, region: "Signature journeys", type: x.type, feel: x.feel,
    hero: j.img, heroAlt: j.alt, gallery: [[j.img, j.alt]], intro: d.intro, nights: x.nights,
    itinerary: d.days.map(([day, title]) => ({ day, title })), includes: [...d.includes, "Travel insurance arranged", "Visa paperwork prepared for you"], notIncluded: d.notIncluded.filter((n) => !/insurance/i.test(n)),
    stays: stays(x.tier, x.rates, slug === "kyoto-in-autumn" ? [{}, {}, { name: "Ryokan nights", line: "Two nights in a traditional ryokan with a private onsen and kaiseki dinners.", img: S + "ryokan.jpg" }] : []), fare: x.fare,
    transfers: x.tr, visa: x.visa, best: x.best, bestText: d.best, high: x.high, highlights: j.includes.split(" · "), faqs: [],
  }
  t.faqs = faqs({ country: t.country, bestText: t.bestText, visa: t.visa })
  return t
}

// ---------------------------------------------------------------- Thailand
const THAILAND: Trip = {
  slug: "thailand", title: "Thailand: Bangkok, Chiang Mai, Krabi & Phuket", country: "Thailand", place: "Bangkok to the Andaman Sea", region: "Asia & the Himalaya", type: "Islands & beaches", feel: "Slow and sunlit",
  hero: TH + "thailand-hero.jpg", heroAlt: "Thailand at golden hour",
  gallery: [[TH + "bangkok.jpg", "Bangkok at golden hour"], [TH + "chiang-mai.jpg", "A temple in Chiang Mai"], [TH + "krabi.jpg", "Longtail boats below the limestone cliffs of Krabi"], [TH + "phuket.jpg", "A bay in Phuket"]],
  intro: "Two and a half hours from Dhaka: temples, night markets, northern hills and limestone islands. We start in Bangkok on the river, slow down among the temples and mountains of Chiang Mai, then finish on the Andaman Sea in Krabi and Phuket, with long boat days and nothing to rush for.",
  nights: 9,
  itinerary: [
    { day: "Day 1", title: "Dhaka to Bangkok", text: "A direct flight of about two and a half hours. We meet you at Suvarnabhumi and drive you to your hotel on the Chao Phraya river. Dinner by the water." },
    { day: "Day 2", title: "Old Bangkok by boat", text: "The Grand Palace and Wat Pho early, before the heat and the crowds, then a longtail boat through the canals of Thonburi and sunset at Wat Arun." },
    { day: "Day 3", title: "Markets and a night on the town", text: "A slow morning, then a food walk through Chinatown with a local host, and a rooftop at night." },
    { day: "Day 4", title: "Fly to Chiang Mai", text: "A one-hour flight north. Afternoon in the old city among its temples; the Sunday or Saturday walking market if the day is right." },
    { day: "Day 5", title: "Doi Suthep and the hills", text: "The golden temple on the mountain at sunrise, a cooking class at a farm, and an ethical elephant sanctuary that does not allow riding." },
    { day: "Day 6", title: "Fly to Krabi", text: "Over the mountains to the Andaman Sea. A private car to your resort near Railay or Ao Nang; the afternoon on the beach." },
    { day: "Day 7", title: "The islands by private longtail", text: "Hong Islands and Poda by private boat, swimming in quiet lagoons, lunch on the sand." },
    { day: "Day 8", title: "Across the bay to Phuket", text: "A speedboat across Phang Nga Bay past James Bond Island to Phuket. Sunset at Promthep Cape." },
    { day: "Day 9", title: "A day of your own", text: "Spa, pool or the old town of Phuket with its painted shophouses. Farewell dinner on the beach." },
    { day: "Day 10", title: "Phuket to Dhaka", text: "Flight home via Bangkok, about five hours in all." },
  ],
  includes: ["Return flights Dhaka–Bangkok and Phuket–Dhaka (via Bangkok)", "Internal flights Bangkok–Chiang Mai–Krabi", "Speedboat Krabi to Phuket and a private longtail day", "All airport pick-ups and private transfers", "Hand-picked stays with breakfast", "Private guides in Bangkok and Chiang Mai", "Thai e-Visa paperwork prepared for you", "Travel insurance arranged", "Your planner on WhatsApp, 24/7, while you travel"],
  notIncluded: BASE_NOT,
  stays: [
    { id: "classic", name: "Boutique 5★ hotels", line: "Stylish small hotels in Bangkok and Chiang Mai and a beachfront resort in Krabi and Phuket, breakfast included.", img: S + "classic-hotel.jpg", perNight: 33000 },
    { id: "luxury", name: "Luxury 5★ resorts", line: "A riverside hotel in Bangkok, a Lanna-style resort in the hills, and beachfront resorts on the Andaman.", img: S + "luxury-resort.jpg", perNight: 74000 },
    { id: "private", name: "Private pool villas", line: "A pool villa at each stop on the coast and in the hills, with a host who knows your plans.", img: S + "pool-villa.jpg", perNight: 128000 },
  ],
  fare: "BKK", transfers: 105000,
  visa: { text: "Bangladeshi passport holders apply for a Thai e-Visa online before travel; allow two to three weeks. We prepare the documents (bank statement, bookings, photo) and submit the application with you.", fee: 7000 },
  best: [11, 12, 1, 2, 3], bestText: "November to March: dry, sunny and calm on the Andaman coast. April is hot (and Songkran, the water festival); May to October is the green season, cheaper and quieter, with afternoon showers.",
  high: [12, 1, 2], highlights: ["Bangkok's temples and canals by longtail boat", "Doi Suthep at sunrise and a farm cooking class", "An ethical elephant sanctuary near Chiang Mai", "Private longtail days among Krabi's islands", "Across Phang Nga Bay to Phuket by speedboat"],
  faqs: [],
}
THAILAND.faqs = faqs(THAILAND)

// ---------------------------------------------------------------- Wander Bangladesh
const car = (price: number, hours: string): Ground => ({ id: "car", label: "Private AC car", line: `A private air-conditioned car with driver, door to door, about ${hours} each way.`, price })
const bus = (price: number, hours: string): Ground => ({ id: "bus", label: "AC bus", line: `A comfortable AC coach (Green Line, Shyamoli or Hanif), about ${hours} each way; we pick you up from the terminal.`, price })
const fly = (line: string): Ground => ({ id: "flight", label: "Domestic flight", line, price: 0 })
const DOMESTIC_VISA = { text: "No visa needed. Bring your NID or passport; hotels and check-posts ask for it.", fee: 0 }
const BD_INCLUDES = (x: string[]) => [...x, "Your planner on WhatsApp, 24/7, while you travel"]
const BD_FAQS = (t: { bestText: string }, extra: [string, string][] = []): [string, string][] => [
  ["What does the price include?", "Getting there and back from Dhaka in the way you choose, your stay, all transfers, local guides and entry fees, with one clear price in taka. Flight fares are estimates until we book."],
  ["When is the best time to go?", t.bestText],
  ...extra,
  ["Can we bring the whole family?", "Of course. Children aged 2 to 11 pay half for transfers and guides and share your room for a small extra-bed charge. For bigger groups we use a larger vehicle or a microbus."],
  ["How do we pay?", "Nothing is paid online. Your planner confirms everything, then sends an invoice for a deposit (usually 30%) by bKash, bank transfer or card. The rest is due a week before you travel."],
]

export const BANGLADESH: Trip[] = [
  {
    slug: "sreemangal", title: "Sreemangal & the tea gardens of Sylhet", country: "Bangladesh", place: "Sreemangal, Moulvibazar", region: "Bangladesh", type: "Mountains & nature", feel: "Quiet and high", domestic: true,
    hero: BD + "sreemangal-tea.jpg", heroAlt: "Rows of tea bushes under shade trees in Sreemangal", gallery: [[BD + "sreemangal-tea.jpg", "Tea gardens of Sreemangal"]],
    intro: "Rolling tea gardens under tall shade trees, the seven-layer tea of Sreemangal and the rainforest of Lawachara, where hoolock gibbons call in the morning. The country's greenest corner is a short flight or a pleasant drive from Dhaka.",
    nights: 3,
    itinerary: [
      { day: "Day 1", title: "Dhaka to Sreemangal", text: "Fly to Sylhet and drive two hours through the tea country, or go door to door by private car (about four and a half hours). Afternoon tea on the resort veranda." },
      { day: "Day 2", title: "Lawachara and the tea estates", text: "An early walk in Lawachara National Park with a naturalist for gibbons and birds, then a tea-estate visit with the garden manager, and the famous seven-layer tea." },
      { day: "Day 3", title: "Madhabpur Lake and Khasia villages", text: "Water lilies on Madhabpur Lake, a betel-leaf village of the Khasia community, and an evening by the pool." },
      { day: "Day 4", title: "Back to Dhaka", text: "A slow breakfast, then home by air or road." },
    ],
    includes: BD_INCLUDES(["Return travel from Dhaka (flight, private car or AC bus)", "3 nights in your chosen stay, breakfast and dinner", "Private car for every day of the trip", "Naturalist guide in Lawachara, tea-estate visit"]),
    notIncluded: ["Lunches", "Tips and personal spending"],
    stays: [
      { id: "classic", name: "Tea-garden cottage", line: "A quiet cottage inside a tea estate, with a veranda over the gardens.", img: "/images/studio/tea-garden.jpg", perNight: 9000 },
      { id: "luxury", name: "5★ tea-garden resort", line: "A large resort among the tea hills with pools, a spa and a golf course.", img: S + "luxury-resort.jpg", perNight: 26000 },
      { id: "private", name: "Private pool villa", line: "A villa with its own plunge pool and a butler, looking over the hills.", img: S + "pool-villa.jpg", perNight: 45000 },
    ],
    fare: "ZYL", ground: [fly("Fly Dhaka to Sylhet (about 45 minutes), then a private car to Sreemangal, about 2 hours."), car(14000, "4½ hours"), bus(2400, "5 hours")],
    transfers: 9000, visa: DOMESTIC_VISA,
    best: [10, 11, 12, 1, 2, 3, 6, 7, 8], bestText: "October to March for clear, cool days; June to September for the deepest green and the rain on the tea (pack an umbrella).",
    high: [12, 1, 2], highlights: ["Hoolock gibbons in Lawachara at dawn", "Seven-layer tea in Sreemangal", "A tea estate with the garden manager", "Water lilies on Madhabpur Lake"], faqs: [],
  },
  {
    slug: "sundarbans", title: "The Sundarbans by boat", country: "Bangladesh", place: "Mongla to Kotka and Kochikhali", region: "Bangladesh", type: "Safari", feel: "Wild and wide open", domestic: true,
    hero: BD + "sundarbans-boat.jpg", heroAlt: "A misty mangrove river in the Sundarbans in the early morning", gallery: [[BD + "sundarbans-boat.jpg", "A mangrove river in the Sundarbans at dawn"]],
    intro: "Three days on a boat through the largest mangrove forest on earth, home of the Royal Bengal tiger. Small boats slip into the narrow creeks at dawn, spotted deer come down to the water at Kotka, and the evenings are for the stars and the sound of the tide.",
    nights: 3,
    itinerary: [
      { day: "Day 1", title: "Dhaka to Mongla, board the boat", text: "Over the Padma Bridge by private car (about four hours), or fly to Jashore and drive two hours. Board at Mongla, lunch on deck as we sail into the forest; Harbaria trail before sunset." },
      { day: "Day 2", title: "Kotka and Jamtola beach", text: "A dawn creek ride in a small country boat, the watchtower at Kotka for deer and wild boar, and the long empty beach at Jamtola." },
      { day: "Day 3", title: "Kochikhali and the creeks", text: "Tiger tracks on the mud banks, kingfishers and crocodiles, a barbecue on deck at night." },
      { day: "Day 4", title: "Karamjal and home", text: "The crocodile and deer centre at Karamjal, then back to Mongla and home to Dhaka." },
    ],
    includes: BD_INCLUDES(["Return travel from Dhaka (flight to Jashore, private car or AC bus)", "3 nights on board, all meals", "Forest permits and entry fees", "Armed forest guard and naturalist guide", "Country-boat rides into the creeks"]),
    notIncluded: ["Tips for the crew", "Personal spending"],
    stays: [
      { id: "classic", name: "Classic cruise cabin", line: "A twin cabin with attached bath on a well-run tourist boat of about 20 guests.", img: BD + "sundarbans-boat.jpg", perNight: 14000 },
      { id: "luxury", name: "Premium cruise suite", line: "A larger AC suite with a window on the river, on a premium boat of about 12 guests.", img: BD + "sundarbans-boat.jpg", perNight: 26000 },
      { id: "private", name: "Private boat for your group", line: "The whole boat is yours: your own route, your own cook and guide. Priced per double cabin for up to 8 guests.", img: BD + "sundarbans-boat.jpg", perNight: 42000 },
    ],
    fare: "JSR", ground: [fly("Fly Dhaka to Jashore (about 40 minutes), then a private car to Mongla, about 2 hours."), car(16000, "4 hours"), bus(2000, "5 hours")],
    transfers: 6000, visa: DOMESTIC_VISA,
    best: [11, 12, 1, 2], bestText: "November to February: calm rivers, cool days and the best chance of wildlife. The forest is closed to tourists in June, July and August for the breeding season.",
    high: [12, 1], highlights: ["Dawn creeks in a small country boat", "Spotted deer at Kotka", "Tiger tracks at Kochikhali", "Nights on deck under the stars"],
    faqs: [],
  },
  {
    slug: "coxs-bazar-saint-martin", title: "Cox's Bazar & Saint Martin's Island", country: "Bangladesh", place: "Cox's Bazar, Inani and Saint Martin's", region: "Bangladesh", type: "Islands & beaches", feel: "Slow and sunlit", domestic: true,
    hero: BD + "coxs-bazar.jpg", heroAlt: "The long beach of Cox's Bazar at sunset", gallery: [[BD + "coxs-bazar.jpg", "Cox's Bazar at sunset"], [BD + "saint-martin.jpg", "Saint Martin's Island"]],
    intro: "One of the longest natural sea beaches in the world, the marine drive to Inani with the hills on one side and the sea on the other, and Saint Martin's, our only coral island, with coconut palms and clear water.",
    nights: 4,
    itinerary: [
      { day: "Day 1", title: "Dhaka to Cox's Bazar", text: "A one-hour flight, or the new train. Sunset on the beach at Sugandha or a quieter stretch near your resort." },
      { day: "Day 2", title: "The marine drive to Inani and Himchari", text: "A private jeep along the sea road, the rocks of Inani at low tide, Himchari waterfall and lunch by the sea." },
      { day: "Day 3", title: "Saint Martin's Island", text: "By car to Teknaf and the ship to Saint Martin's (about three hours). Coconut water, the coral beaches and Chhera Dwip by small boat." },
      { day: "Day 4", title: "Back to Cox's Bazar", text: "A morning swim, then the ship back and a quiet evening at the resort." },
      { day: "Day 5", title: "Home to Dhaka", text: "Breakfast with the sea, flight home." },
    ],
    includes: BD_INCLUDES(["Return travel from Dhaka (flight, private car or AC bus)", "4 nights with breakfast", "Private jeep on the marine drive", "Ship tickets to Saint Martin's (when the season allows)", "Local guide"]),
    notIncluded: ["Lunches and dinners", "Tips and personal spending"],
    stays: [
      { id: "classic", name: "Classic 4★ sea-view hotel", line: "A sea-facing room in a good hotel near the beach, breakfast included.", img: S + "classic-hotel.jpg", perNight: 9000 },
      { id: "luxury", name: "5★ beach resort", line: "A large resort on the marine drive with pools, a private beach and the hills behind.", img: S + "beach-resort.jpg", perNight: 22000 },
      { id: "private", name: "Private pool suite", line: "A suite with a plunge pool facing the Bay of Bengal.", img: S + "pool-villa.jpg", perNight: 38000 },
    ],
    fare: "CXB", ground: [fly("Fly Dhaka to Cox's Bazar (about 1 hour); our car meets you at the airport."), car(20000, "9–10 hours"), bus(3600, "10 hours, overnight")],
    transfers: 12000, visa: DOMESTIC_VISA,
    best: [11, 12, 1, 2], bestText: "November to February for calm seas and sunshine. Saint Martin's is only open when the government allows it: in recent seasons day trips in November, overnight stays in December and January, and closed from February. We book the permitted ship and confirm the current rules before you pay.",
    high: [12, 1], highlights: ["The long beach of Cox's Bazar", "The marine drive to Inani", "Coral beaches of Saint Martin's", "Sunset over the Bay of Bengal"],
    faqs: [],
  },
  {
    slug: "bandarban-sajek", title: "Bandarban & Sajek Valley", country: "Bangladesh", place: "Nilgiri, Boga Lake and Sajek", region: "Bangladesh", type: "Mountains & nature", feel: "Quiet and high", domestic: true,
    hero: BD + "sajek-valley.jpg", heroAlt: "Clouds rolling over the hills of Sajek Valley", gallery: [[BD + "sajek-valley.jpg", "Clouds over Sajek Valley"], [BD + "bandarban.jpg", "The hills of Bandarban"]],
    intro: "The Chittagong Hill Tracts are our mountains: Nilgiri above the clouds, Marma and Bawm villages on the ridges, and Sajek Valley, where you wake up above a sea of cloud. Roads are winding and the views are worth every bend.",
    nights: 4,
    itinerary: [
      { day: "Day 1", title: "Dhaka to Bandarban", text: "Fly to Chattogram and drive about two and a half hours into the hills, or go by private car all the way. Evening at Nilachal above the town." },
      { day: "Day 2", title: "Nilgiri and Chimbuk", text: "By chander gari (the hill jeep) to Nilgiri for the clouds, the Shoilo Propat falls and a Bawm village." },
      { day: "Day 3", title: "Across to Sajek Valley", text: "A long, beautiful drive through Khagrachari to Sajek. Sunset from Konglak hill." },
      { day: "Day 4", title: "Sunrise above the clouds", text: "Wake up above the cloud sea, walk the ridge, a lunch of bamboo chicken, an easy afternoon." },
      { day: "Day 5", title: "Home to Dhaka", text: "Down to Khagrachari and home by road, or to Chattogram for the flight." },
    ],
    includes: BD_INCLUDES(["Return travel from Dhaka (flight to Chattogram, private car or AC bus)", "4 nights with breakfast and dinner", "Hill jeeps and a local guide", "Entry fees and army check-post paperwork"]),
    notIncluded: ["Lunches", "Tips and personal spending"],
    stays: [
      { id: "classic", name: "Hill resort", line: "A good resort on a ridge with views over the valleys, breakfast and dinner.", img: S + "eco-lodge.jpg", perNight: 8000 },
      { id: "luxury", name: "Boutique eco-lodge", line: "The best rooms in the hills: bamboo and wood cottages with big views and a fireplace.", img: S + "eco-lodge.jpg", perNight: 16000 },
      { id: "private", name: "Private cottage with a view", line: "A whole cottage for your group on the edge of the ridge, with a cook.", img: S + "chalet.jpg", perNight: 26000 },
    ],
    fare: "CGP", ground: [fly("Fly Dhaka to Chattogram (about 50 minutes), then a private car into the hills, about 2½ hours."), car(26000, "8 hours"), bus(2800, "8 hours")],
    transfers: 14000, visa: DOMESTIC_VISA,
    best: [9, 10, 11, 12, 1, 2], bestText: "September to February. Sajek's famous cloud sea is best from July to October, just after the rains; winter is clear and cool. Access to the Hill Tracts sometimes changes for security reasons, so we confirm the routes before you travel.",
    high: [12, 1], highlights: ["Nilgiri above the clouds", "Sunrise over the cloud sea at Sajek", "Bawm and Marma villages", "Bamboo chicken on the ridge"],
    faqs: [],
  },
  {
    slug: "rangamati-kaptai", title: "Rangamati & Kaptai Lake", country: "Bangladesh", place: "Rangamati", region: "Bangladesh", type: "Mountains & nature", feel: "Slow and sunlit", domestic: true,
    hero: BD + "rangamati-kaptai.jpg", heroAlt: "Kaptai Lake among the green hills of Rangamati", gallery: [[BD + "rangamati-kaptai.jpg", "Kaptai Lake, Rangamati"]],
    intro: "A huge, quiet lake among green hills, with islands, floating markets and Chakma villages on the shore. Days in Rangamati are spent on the water, at an easy pace.",
    nights: 3,
    itinerary: [
      { day: "Day 1", title: "Dhaka to Rangamati", text: "Fly to Chattogram and drive about two and a half hours, or a private car all the way. The hanging bridge at sunset." },
      { day: "Day 2", title: "A day on Kaptai Lake", text: "A private boat to Shuvolong falls, a lunch of fresh lake fish at a floating restaurant, and the Rajban Vihara." },
      { day: "Day 3", title: "Weavers and the Kaptai road", text: "Chakma weavers in Tribal Bazar, then the lakeside road to Kaptai and a kayak on the calm water." },
      { day: "Day 4", title: "Home to Dhaka", text: "Back to Chattogram for the flight, or home by road." },
    ],
    includes: BD_INCLUDES(["Return travel from Dhaka (flight to Chattogram, private car or AC bus)", "3 nights with breakfast", "A private boat for a full day on the lake", "Local guide and entry fees"]),
    notIncluded: ["Lunches and dinners", "Tips and personal spending"],
    stays: [
      { id: "classic", name: "Lakeside hotel", line: "A comfortable room with a balcony over the lake.", img: S + "classic-hotel.jpg", perNight: 7000 },
      { id: "luxury", name: "Lake resort cottage", line: "A cottage in a garden resort on the water, with its own jetty.", img: S + "luxury-resort.jpg", perNight: 14000 },
      { id: "private", name: "Private lake houseboat", line: "Sleep on the lake on a private houseboat with a cook and crew.", img: BD + "rangamati-kaptai.jpg", perNight: 24000 },
    ],
    fare: "CGP", ground: [fly("Fly Dhaka to Chattogram (about 50 minutes), then a private car, about 2½ hours."), car(22000, "7 hours"), bus(2600, "7 hours")],
    transfers: 13000, visa: DOMESTIC_VISA,
    best: [10, 11, 12, 1, 2, 3], bestText: "October to March, when the lake is full, the air is clear and the evenings are cool.",
    high: [12, 1], highlights: ["The hanging bridge at sunset", "Shuvolong falls by boat", "Lunch at a floating restaurant", "Chakma weavers of Rangamati"], faqs: [],
  },
  {
    slug: "bagerhat-paharpur", title: "Heritage of Bagerhat & Paharpur", country: "Bangladesh", place: "Bagerhat, Bogura and Paharpur", region: "Bangladesh", type: "Cities & culture", feel: "Stories and history", domestic: true,
    hero: BD + "bagerhat-mosque.jpg", heroAlt: "The Sixty Dome Mosque in Bagerhat", gallery: [[BD + "bagerhat-mosque.jpg", "The Sixty Dome Mosque, Bagerhat"]],
    intro: "Two of Bangladesh's three UNESCO World Heritage Sites in one unhurried journey: the 15th-century mosque city of Khan Jahan Ali in Bagerhat, and the great Buddhist monastery of Paharpur, once the largest south of the Himalaya, with Mahasthangarh, our oldest city, on the way.",
    nights: 4,
    itinerary: [
      { day: "Day 1", title: "Dhaka to Bagerhat", text: "Over the Padma Bridge (about four hours by private car). The Sixty Dome Mosque in the late afternoon light." },
      { day: "Day 2", title: "The mosque city", text: "With a historian: Khan Jahan Ali's tomb, the Nine Dome and Singar mosques, and the old tanks. Evening in Khulna." },
      { day: "Day 3", title: "North to Bogura", text: "A long, scenic drive north, stopping for the terracotta temples of Puthia on the way." },
      { day: "Day 4", title: "Paharpur and Mahasthangarh", text: "Somapura Mahavihara at Paharpur with an archaeologist, then the ancient citadel of Mahasthangarh, and Bogura's famous doi." },
      { day: "Day 5", title: "Home to Dhaka", text: "Back by road (about five hours), or fly from Rajshahi." },
    ],
    includes: BD_INCLUDES(["Private AC car and driver for the whole journey (or flights where they help)", "4 nights with breakfast", "Historian and archaeologist guides", "All site entry fees"]),
    notIncluded: ["Lunches and dinners", "Tips and personal spending"],
    stays: [
      { id: "classic", name: "Classic 4★ hotels", line: "The best city hotels in Khulna and Bogura, breakfast included.", img: S + "classic-hotel.jpg", perNight: 7500 },
      { id: "luxury", name: "Best available, upgraded", line: "Suites in the finest hotels on the route, with dinner.", img: S + "luxury-resort.jpg", perNight: 14000 },
      { id: "private", name: "Heritage guesthouse", line: "A restored zamindar house or garden guesthouse where one is on the route.", img: S + "classic-hotel.jpg", perNight: 12000 },
    ],
    fare: "RJH", ground: [car(30000, "4–5 hours a day"), fly("Fly back from Rajshahi to Dhaka (about 50 minutes); the rest is by private car."), bus(2400, "5 hours a leg")],
    transfers: 14000, visa: DOMESTIC_VISA,
    best: [11, 12, 1, 2], bestText: "November to February: cool, dry and golden, the kindest weather for walking the sites.",
    high: [12, 1], highlights: ["The Sixty Dome Mosque, a World Heritage Site", "Somapura Mahavihara at Paharpur", "Mahasthangarh, our oldest city", "Terracotta temples of Puthia"], faqs: [],
  },
]
BANGLADESH.forEach((t) => {
  const extra: [string, string][] = t.slug === "coxs-bazar-saint-martin" ? [["Is Saint Martin's always open?", "No. To protect the coral, the government limits visits and the season changes each year. We only book what is allowed, confirm it before you pay, and offer a Sonadia or Moheshkhali boat day if the island is closed."]] : t.slug === "sundarbans" ? [["Is it safe?", "Yes. Every boat carries an armed forest guard and a naturalist, and we only use licensed boats with life jackets for every guest."]] : []
  t.faqs = BD_FAQS(t, extra)
})

// ---------------------------------------------------------------- all of them
export const TRIPS: Trip[] = [
  ...BANGLADESH,
  THAILAND,
  ...GUIDES.filter((g) => g.slug !== "thailand").map(fromGuide),
  ...JOURNEYS.map(fromJourney),
]
export const trip = (slug: string) => TRIPS.find((t) => t.slug === slug)

// ---------------------------------------------------------------- the price, honestly split
export type Choice = { month: number; adults: number; children: number; cls: "economy" | "business"; stay: string; ground?: Ground["id"] }
export type Quote = { flights: number; flightLabel: string; stay: number; stayLabel: string; transfers: number; visa: number; total: number; perPerson: number; travellers: number; peak: boolean; rooms: number }

export function quote(t: Trip, c: Choice): Quote {
  const adults = Math.max(1, c.adults), children = Math.max(0, c.children), travellers = adults + children
  const s = t.stays.find((x) => x.id === c.stay) ?? t.stays[0]
  const high = t.high.includes(c.month)
  const rooms = Math.ceil(adults / 2)
  // stay: rooms × nights, +15% in high season; children share with their parents (extra bed: 20% of the room)
  const night = Math.round((s.perNight * (high ? 1.15 : 1)) / 100) * 100
  const stay = night * t.nights * rooms + Math.round(night * 0.2) * t.nights * children
  let flights = 0, flightLabel = ""
  const g = t.ground?.find((x) => x.id === c.ground) ?? t.ground?.[0]
  const peak = !!FARES[t.fare]?.peak.includes(c.month)
  if (t.domestic && g && g.id !== "flight") {
    if (g.id === "car") { const cars = Math.ceil(travellers / 4); flights = g.price * cars; flightLabel = `${g.label}${cars > 1 ? ` × ${cars}` : ""}, return` }
    else { flights = Math.round(g.price * (adults + children * 0.75)); flightLabel = `${g.label}, return` }
  } else {
    const fare = fareFor(t.fare, c.month, t.domestic ? "economy" : c.cls)
    flights = Math.round(fare * (adults + children * 0.75))
    flightLabel = `Return flights DAC–${t.fare}, ${t.domestic ? "economy" : c.cls}`
  }
  const transfers = Math.round(t.transfers * (adults + children * 0.5))
  const visa = t.visa.fee * travellers
  const total = flights + stay + transfers + visa
  return { flights, flightLabel, stay, stayLabel: `${s.name}, ৳${night.toLocaleString("en-IN")} a night × ${t.nights} nights${rooms > 1 ? ` × ${rooms} rooms` : ""}`, transfers, visa, total, perPerson: Math.round(total / travellers / 100) * 100, travellers, peak, rooms }
}

/** the "from" price: the cheapest month, the first stay, economy or the cheapest way there, two adults */
export function fromPrice(t: Trip) {
  const opts = t.ground ? t.ground.map((g) => g.id) : [undefined]
  let best = Infinity
  for (let m = 1; m <= 12; m++) for (const g of opts) best = Math.min(best, quote(t, { month: m, adults: 2, children: 0, cls: "economy", stay: t.stays[0].id, ground: g }).perPerson)
  return Math.round(best / 1000) * 1000
}

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
export const taka = (n: number) => "৳" + n.toLocaleString("en-IN")

// ============================================================================
// WANDRLY · all words and pictures on the Home page live here.
// Prices: per person, twin sharing, including return flights from Dhaka, in taka (see src/data/details.ts).
// ============================================================================

/** The motto. Swap for another option in one place. Options offered:
 *  1. "Wander beautifully."  2. "Follow the light."  3. "Every horizon, by design."  4. "The world, unhurried." */
export const MOTTO = { lead: "Wander", glow: "beautifully" }

export const CTA = "Plan my trip"

// Contact details and social links live in src/config/contact.ts (one place to change them).
export { CONTACT, SOCIAL } from "@/config/contact"

// HERO title. Plain white, never the gradient word.
export const HERO_TITLE = ["Wander", "beautifully"] // the ONE main action, worded the same everywhere

export const NAV = [
  { label: "Destinations", href: "#destinations" },
  { label: "Bangladesh", href: "#bangladesh" },
  { label: "All trips", href: "/trips" },
  { label: "Journeys", href: "#journeys" },
  { label: "Journal", href: "#journal" },
  { label: "About", href: "#studio" },
]

const W = "/images/world/"

export const HERO = {
  eyebrow: "Private trips from Dhaka, abroad and at home",
  text: "Safaris, mountains, islands, old cities and the tea gardens of home. One planner arranges the whole trip with you, from the first idea to the flight home.",
  img: "/video/hero-poster.jpg", // first frame of the hero film: paints instantly, the film fades in over it
  alt: "A villa terrace with parasols and palms above the sea at sunset",
}

export const INTRO = {
  eyebrow: "The Wandrly studio",
  title: ["The quiet art", "of", "wandering"], // "wandering" glows
  lead: "Wandrly is a small travel studio in Dhaka. We plan private trips for people who would rather take their time in a place than rush through a list.",
  body: "We write each itinerary ourselves, book hotels we know, and give every traveller one planner from the first message to the flight home. You always see the full price, in taka, before you pay anything.",
  facts: [
    ["1", "planner for your whole trip"],
    ["24h", "to reply, on WhatsApp"],
    ["৳", "one clear price, in taka"],
  ],
  // the photos for the studio section live in components/sections/Intro.tsx (three directions)
}

// SERVICE CARDS (rebuilt in GHL): the four ways to wander
export const WAYS = [
  { name: "Safari & wildlife", line: "Private guides, tented camps and the great migration across Kenya, Tanzania, Botswana and South Africa.", img: W + "botswana-leopard.jpg", alt: "A leopard walking through tall grass in Botswana's Okavango Delta" },
  { name: "Mountains & wild places", line: "Himalayan sunrises, Alpine valleys and Icelandic waterfalls, at a gentle pace.", img: W + "nepal-purple.jpg", alt: "Snow-covered Annapurna under a violet dawn sky in Nepal" },
  { name: "Cities & culture", line: "Temples in Kyoto, cafés in Paris and souks in Marrakech, with local guides we work with often.", img: W + "kyoto-kinkakuji.jpg", alt: "The golden Kinkaku-ji temple in Kyoto among autumn trees" },
  { name: "Islands & coastlines", line: "Water villas in the Maldives, the Amalfi Coast and the beaches of Sri Lanka and Bali.", img: W + "maldives-boardwalk.jpg", alt: "A wooden boardwalk to overwater villas in the Maldives" },
]

// GLOBE: regions the camera visits, each with its destinations
export const HOME = { name: "Dhaka", lat: 23.81, lng: 90.41 }
export const REGIONS = [
  { name: "Africa", line: "Safari country and the Cape", places: [
    { name: "Kenya", lat: -1.5, lng: 35.1 }, { name: "Tanzania", lat: -2.3, lng: 34.8 }, { name: "Botswana", lat: -19.3, lng: 22.9 }, { name: "South Africa", lat: -33.9, lng: 18.4 }, { name: "Egypt", lat: 29.98, lng: 31.13 }, { name: "Morocco", lat: 31.6, lng: -8.0 },
  ] },
  { name: "Europe", line: "Alps, islands and old cities", places: [
    { name: "Switzerland", lat: 46.6, lng: 7.9 }, { name: "Italy", lat: 40.63, lng: 14.48 }, { name: "Greece", lat: 36.46, lng: 25.38 }, { name: "France", lat: 48.86, lng: 2.35 }, { name: "Iceland", lat: 63.53, lng: -19.51 },
  ] },
  { name: "The Middle East", line: "Deserts, domes and skylines", places: [
    { name: "Türkiye", lat: 38.64, lng: 34.83 }, { name: "Dubai", lat: 25.2, lng: 55.27 },
  ] },
  { name: "Asia & the Himalaya", line: "Temples, terraces and high peaks", places: [
    { name: "Nepal", lat: 28.6, lng: 83.8 }, { name: "Japan", lat: 35.0, lng: 135.77 }, { name: "South Korea", lat: 37.57, lng: 126.98 }, { name: "Thailand", lat: 13.75, lng: 100.5 }, { name: "Bali", lat: -8.4, lng: 115.2 },
  ] },
  { name: "The Indian Ocean", line: "Lagoons, reefs and spice coasts", places: [
    { name: "Maldives", lat: 4.18, lng: 73.51 }, { name: "Sri Lanka", lat: 5.95, lng: 80.45 },
  ] },
  { name: "The Americas", line: "The Andes and beyond", places: [
    { name: "Peru", lat: -13.16, lng: -72.55 },
  ] },
]

// 3D DESTINATION GALLERY
export const DESTINATIONS = [
  { name: "Kenya", place: "Masai Mara", kind: "Safari", img: W + "kenya-elephant.jpg", alt: "An elephant walking through golden grass in the Masai Mara, Kenya" },
  { name: "Tanzania", place: "Serengeti", kind: "Safari", img: W + "tanzania-lions.jpg", alt: "A pride of lions resting together in the Serengeti, Tanzania" },
  { name: "Botswana", place: "Okavango Delta", kind: "Safari", img: W + "botswana-sunset.jpg", alt: "Golden sunset reflected in the water of the Okavango Delta, Botswana" },
  { name: "South Africa", place: "Cape Town", kind: "Cities", img: W + "capetown-city.jpg", alt: "Table Mountain rising above Cape Town, South Africa" },
  { name: "Egypt", place: "Giza", kind: "Culture", img: W + "egypt-pyramids-sunset.jpg", alt: "The sun setting above a pyramid at Giza, Egypt" },
  { name: "Morocco", place: "Sahara", kind: "Desert", img: W + "morocco-camels.jpg", alt: "A caravan of camels crossing the Sahara dunes in Morocco" },
  { name: "Türkiye", place: "Cappadocia", kind: "Culture", img: W + "cappadocia-c.jpg", alt: "Hot air balloons over the rock valleys of Cappadocia" },
  { name: "Switzerland", place: "Lauterbrunnen", kind: "Mountains", img: W + "swiss-lauterbrunnen.jpg", alt: "Wooden chalets and a waterfall in the Lauterbrunnen valley, Switzerland" },
  { name: "Italy", place: "Amalfi Coast", kind: "Coast", img: W + "amalfi-positano.jpg", alt: "The colourful cliffside village of Positano on the Amalfi Coast" },
  { name: "Greece", place: "Santorini", kind: "Islands", img: W + "santorini-oia.jpg", alt: "White houses and windmills of Oia, Santorini, at dusk" },
  { name: "France", place: "Paris", kind: "Cities", img: W + "paris-invalides.jpg", alt: "Paris at golden hour with the Eiffel Tower on the horizon" },
  { name: "Iceland", place: "Skógafoss", kind: "Wild places", img: W + "iceland-skogafoss.jpg", alt: "The Skógafoss waterfall with a rainbow in Iceland" },
  { name: "Nepal", place: "Annapurna", kind: "Mountains", img: W + "nepal-sunrise.jpg", alt: "First light on a snow peak of the Annapurna range, Nepal" },
  { name: "Japan", place: "Kyoto", kind: "Culture", img: W + "kyoto-torii.jpg", alt: "A red torii gate framed by autumn maple leaves in Kyoto" },
  { name: "South Korea", place: "Seoul", kind: "Cities", img: "/images/kr/seoul-namsan-night.jpg", alt: "Seoul lit up at night below Namsan Tower on its green hill" },
  { name: "Thailand", place: "Krabi & Phuket", kind: "Islands", img: "/images/th/krabi.jpg", alt: "Longtail boats below the limestone cliffs of Krabi, Thailand" },
  { name: "Indonesia", place: "Bali", kind: "Islands", img: W + "bali-terraces.jpg", alt: "Green rice terraces and palms at Tegallalang, Bali" },
  { name: "Maldives", place: "North Malé Atoll", kind: "Islands", img: W + "maldives-dock.jpg", alt: "A boardwalk to an overwater villa in the Maldives at sunset" },
  { name: "Sri Lanka", place: "Mirissa", kind: "Coast", img: "/images/trip-sri-lanka.jpg", alt: "Parrot Rock at Mirissa beach, Sri Lanka" },
  { name: "Bangladesh", place: "The Sundarbans", kind: "Rivers & forest", img: "/images/bd/sundarbans-boat.jpg", alt: "A misty mangrove river in the Sundarbans in the early morning", trip: "sundarbans" },
  { name: "UAE", place: "Dubai", kind: "Cities", img: W + "dubai-sunset.jpg", alt: "The Burj Khalifa above the Dubai skyline at sunset" },
  { name: "Peru", place: "Machu Picchu", kind: "Culture", img: W + "peru-machu.jpg", alt: "The ruins of Machu Picchu in the Andes, Peru" },
]

// PRICING CARDS (rebuilt in GHL): three signature journeys
export const JOURNEYS = [
  { name: "The Great Migration", days: "9 days", place: "Kenya & Tanzania", price: 1350000, tag: "Safari", img: W + "tanzania-migration.jpg", alt: "Wildebeest herds of the Great Migration on the Serengeti plains", includes: "Flights from Dhaka · light aircraft · private camps & guide" },
  { name: "Alps & the Amalfi Coast", days: "10 days", place: "Switzerland & Italy", price: 903000, tag: "Mountains & coast", featured: true, img: W + "swiss-valley.jpg", alt: "An Alpine village in a green valley below high cliffs in Switzerland", includes: "Flights from Dhaka · first-class Swiss trains · lake hotel & coast villa" },
  { name: "Kyoto in Autumn", days: "8 days", place: "Japan", price: 601000, tag: "Culture", img: W + "kyoto-pagoda.jpg", alt: "A five-storey pagoda among autumn trees in Kyoto", includes: "Flights from Dhaka · ryokan stay · tea ceremony · private guide" },
]

export const STEPS = [
  { n: "01", title: "Tell us what you have in mind", text: "Where, when, who with and how you like to travel. A WhatsApp message or our short form is enough." },
  { n: "02", title: "We plan it with you", text: "Within 24 hours your planner sends a day-by-day plan and one price in taka. Change anything you like." },
  { n: "03", title: "We book everything", text: "Flights, hotels, visa paperwork, transfers and guides, all confirmed in writing before you pay." },
  { n: "04", title: "You travel", text: "Your planner stays a WhatsApp message away for the whole trip, day and night." },
]

export const JOURNAL = [
  { slug: "serengeti", title: "Seven days in the Serengeti, at the pace of the herds", cat: "Safari", read: "8 min read", img: W + "tanzania-elephants.jpg", alt: "An elephant family walking across green grassland in Tanzania", excerpt: "Why the best safari days begin before sunrise, and why the quiet hours in camp matter as much as the drives." },
  { slug: "amalfi", title: "A slow week on the Amalfi Coast", cat: "Europe", read: "6 min read", img: W + "amalfi-night.jpg", alt: "A cliffside villa glowing above the sea on the Amalfi Coast at night", excerpt: "Lemon groves, boat days and the art of doing very little, beautifully." },
  { slug: "cappadocia", title: "Sunrise above Cappadocia", cat: "Türkiye", read: "5 min read", img: W + "cappadocia-b.jpg", alt: "Balloons drifting above Cappadocia under a red sunrise sky", excerpt: "What it really feels like to float over the fairy chimneys at first light." },
  { slug: "himalaya", title: "Packing for the Himalaya", cat: "Guides", read: "4 min read", img: W + "nepal-clouds.jpg", alt: "Snow peaks of the Annapurna range above a sea of clouds", excerpt: "Layers, light and what our planners never leave Dhaka without." },
]

// PLACEHOLDER reviews for the preview – replace with real customer words before going live.
// PLACEHOLDER reviews for the preview (not real customers): replace with real ones before launch
export const REVIEWS = [
  { quote: "Every detail was handled with such care. We only had to look up and enjoy it.", who: "Couple", trip: "The Great Migration", img: W + "tanzania-migration.jpg" },
  { quote: "One message and our planner answered, even from a tented camp in the Mara.", who: "Family", trip: "Kenya & Tanzania", img: W + "kenya-elephants.jpg" },
  { quote: "The price we were told was the price we paid. Not a single surprise.", who: "Newly-weds", trip: "Maldives", img: W + "maldives-swing.jpg" },
  { quote: "It felt like travelling with a friend who had been there before.", who: "Friends", trip: "Alps & the Amalfi Coast", img: W + "amalfi-cliff.jpg" },
  { quote: "We left Dhaka on a Thursday night and woke up on the river. Three days of creeks, deer at Kotka and fresh fish on deck, and our parents loved every minute.", who: "Farzana & family, Dhaka", trip: "The Sundarbans by boat · December", img: "/images/bd/sundarbans-boat.jpg" },
  { quote: "Calm, kind and always one message away. We are already planning the next one.", who: "Couple", trip: "Kyoto in Autumn", img: W + "kyoto-kinkakuji.jpg" },
]

export const LEGAL =
  "Prices are per person, twin sharing, from Dhaka, and can change until confirmed in writing. Visas are decided by each embassy and approval can't be guaranteed. Cancellation terms are shared before you pay."

// ============================================================================
// WANDRLY · the content behind every card: destination guides, journey itineraries,
// journal stories and the four ways to wander. Each one opens in its own detail view
// at a real link (#destination/kenya, #journey/great-migration, #story/serengeti, #way/safari).
// Prices: "from" per person, twin sharing, INCLUDING return flights from Dhaka (economy), in taka.
// Since 10 Dec 2026 these "from" prices are CALCULATED from the honest breakdown in src/data/trips.ts
// (fares + stays + transfers + visa, cheapest month); run `npx tsx scripts/check-prices.ts` after
// changing fares or stays, and it prints any card price that no longer matches its package page.
// Set 10 Dec 2026 from luxury tailor-made operators' published land prices (Scott Dunn, Jacada, A&K)
// less what a Dhaka studio saves booking ground partners directly, plus current fares from DAC, at ~৳124/USD.
// ============================================================================

const W = "/images/world/"
const K = "/images/kr/"
export const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")

export type Guide = {
  slug: string
  name: string
  place: string
  region: string
  kind: string
  feel: string
  intro: string
  best: string
  days: string
  from: number
  experiences: string[]
  route: [string, string][]
  gallery: [string, string][]
}

export const GUIDES: Guide[] = [
  { slug: "kenya", name: "Kenya", place: "Masai Mara", region: "Africa", kind: "Safari", feel: "Wild and wide open",
    intro: "Golden plains, acacia shade and the great herds moving to the rhythm of the rains. Kenya is safari at its most classic, with small private camps where the only sound at night is the savanna.",
    best: "July to October for the Great Migration; January to March for calm, green plains.",
    days: "6–8 days", from: 949000,
    experiences: ["Private game drives with a Maasai guide", "Hot air balloon over the Mara at sunrise", "Bush breakfast under an acacia tree", "An evening in a traditional Maasai village"],
    route: [["Day 1", "Fly Dhaka to Nairobi, a garden hotel to rest"], ["Day 2–5", "Light aircraft to the Masai Mara, tented camp, morning and evening drives"], ["Day 6", "Balloon at sunrise, bush breakfast"], ["Day 7", "Back to Nairobi, giraffe centre, flight home"]],
    gallery: [[W + "kenya-elephant.jpg", "An elephant in golden grass, Masai Mara"], [W + "kenya-elephants.jpg", "Elephants gathering at a waterhole in Kenya"], [W + "tanzania-migration.jpg", "Migrating herds on the plains of East Africa"]] },
  { slug: "tanzania", name: "Tanzania", place: "Serengeti", region: "Africa", kind: "Safari", feel: "Wild and wide open",
    intro: "Endless plains where lions rest in the shade and a million wildebeest follow the rain. The Serengeti and the Ngorongoro Crater are the stage for Africa's greatest wildlife story.",
    best: "June to October for dry-season game viewing; January to February for the calving season.",
    days: "7–9 days", from: 1098000,
    experiences: ["Big cat tracking with a private guide", "A day inside the Ngorongoro Crater", "Sundowners on a kopje above the plains", "An optional add-on to the beaches of Zanzibar"],
    route: [["Day 1", "Fly to Kilimanjaro, lodge among coffee farms"], ["Day 2–3", "Ngorongoro Crater rim lodge, a full day in the crater"], ["Day 4–7", "Central and northern Serengeti, mobile camp following the herds"], ["Day 8", "Fly to Arusha and home, or on to Zanzibar"]],
    gallery: [[W + "tanzania-lions.jpg", "A pride of lions resting in the Serengeti"], [W + "tanzania-elephants.jpg", "An elephant family crossing green grassland"], [W + "tanzania-migration.jpg", "Wildebeest herds of the Great Migration"]] },
  { slug: "botswana", name: "Botswana", place: "Okavango Delta", region: "Africa", kind: "Safari", feel: "Wild and wide open",
    intro: "A desert river that never reaches the sea, spreading into a maze of lagoons and islands. In the Okavango you glide past elephants in a mokoro and fall asleep to hippos calling.",
    best: "May to September, when the flood waters arrive and the wildlife gathers.",
    days: "7–9 days", from: 1549000,
    experiences: ["Mokoro canoe trips through the reeds", "Leopard and wild dog tracking", "Scenic helicopter flight over the delta", "Walking safari with expert trackers"],
    route: [["Day 1", "Fly via Johannesburg to Maun"], ["Day 2–4", "Water camp in the delta, mokoro and boat safaris"], ["Day 5–7", "Land camp in a private concession, drives and walks"], ["Day 8", "Light aircraft to Maun, flight home"]],
    gallery: [[W + "botswana-sunset.jpg", "Golden sunset over the Okavango Delta"], [W + "botswana-mokoro.jpg", "Mokoro canoes gliding through the delta"], [W + "botswana-leopard.jpg", "A leopard walking through tall grass"]] },
  { slug: "south-africa", name: "South Africa", place: "Cape Town", region: "Africa", kind: "Cities", feel: "Culture and good food",
    intro: "Table Mountain above a city of the sea, with vineyards an hour away and penguins on the beach. Cape Town is one of the most beautiful cities on earth, and a gentle way into Africa.",
    best: "November to March for long summer days; September for whales along the coast.",
    days: "6–9 days", from: 682000,
    experiences: ["Cable car to the top of Table Mountain", "Wine tasting in Stellenbosch and Franschhoek", "The Cape Peninsula and the penguins of Boulders Beach", "An add-on safari in a private reserve"],
    route: [["Day 1–3", "Cape Town: the mountain, the waterfront, the Bo-Kaap"], ["Day 4", "The Cape Peninsula by private driver"], ["Day 5–6", "The Winelands, a farm hotel among the vines"], ["Day 7", "Flight home, or on to a safari reserve"]],
    gallery: [[W + "capetown-city.jpg", "Table Mountain rising above Cape Town"], [W + "capetown-sunset.jpg", "Sunset over the sea with Table Mountain in the distance"]] },
  { slug: "egypt", name: "Egypt", place: "Giza & the Nile", region: "Africa", kind: "Culture", feel: "Stories and history",
    intro: "Five thousand years of history, from the pyramids of Giza to the temples of Luxor and the slow, golden light of the Nile. Egypt is a journey through time, best taken slowly.",
    best: "October to April, when the days are warm and the evenings cool.",
    days: "7–8 days", from: 500000,
    experiences: ["Private early entry to the pyramids", "A Nile cruise on a traditional dahabiya", "The Valley of the Kings with an Egyptologist", "Sunrise balloon over Luxor"],
    route: [["Day 1–2", "Cairo: the pyramids, the Grand Egyptian Museum"], ["Day 3", "Fly to Luxor, Karnak by evening"], ["Day 4–6", "Dahabiya cruise from Luxor to Aswan"], ["Day 7", "Aswan to Cairo, flight home"]],
    gallery: [[W + "egypt-pyramids-sunset.jpg", "The sun setting above a pyramid at Giza"], [W + "egypt-pyramids-silhouette.jpg", "Pyramids silhouetted at dusk"]] },
  { slug: "morocco", name: "Morocco", place: "Marrakech & the Sahara", region: "Africa", kind: "Desert", feel: "Stories and history",
    intro: "Rose-coloured cities, quiet riads behind carved doors and nights under the Sahara stars. Morocco is colour, scent and hospitality, a short flight from Europe and a world away.",
    best: "March to May and September to November.",
    days: "8–9 days", from: 497000,
    experiences: ["A private riad in the Marrakech medina", "Camel trek to a luxury desert camp", "Cooking class with a local family", "The Atlas mountains and Berber villages"],
    route: [["Day 1–3", "Marrakech: souks, gardens and a hammam"], ["Day 4", "Over the Atlas by private car"], ["Day 5–6", "Sahara camp at Erg Chebbi, camels at sunset"], ["Day 7–8", "Fes, the oldest medina in the world, flight home"]],
    gallery: [[W + "morocco-camels.jpg", "A camel caravan crossing the Sahara dunes"], [W + "morocco-riders.jpg", "Travellers riding camels across the desert"]] },
  { slug: "turkiye", name: "Türkiye", place: "Cappadocia & Istanbul", region: "The Middle East", kind: "Culture", feel: "Stories and history",
    intro: "Balloons rising over fairy chimneys at dawn, cave hotels carved into the rock and the domes of Istanbul at dusk. Türkiye is where Europe and Asia meet, beautifully.",
    best: "April to June and September to October.",
    days: "7–8 days", from: 399000,
    experiences: ["Sunrise balloon flight over Cappadocia", "A night in a cave suite", "A private boat on the Bosphorus", "The Grand Bazaar with a local guide"],
    route: [["Day 1–3", "Istanbul: Hagia Sophia, the bazaars, a Bosphorus evening"], ["Day 4", "Fly to Cappadocia, cave hotel"], ["Day 5–6", "Balloon at sunrise, valleys and underground cities"], ["Day 7", "Flight home via Istanbul"]],
    gallery: [[W + "cappadocia-c.jpg", "Hot air balloons over the rock valleys of Cappadocia"], [W + "cappadocia-a.jpg", "Balloons rising over Cappadocia at sunrise"], [W + "cappadocia-b.jpg", "Balloons under a red dawn sky"]] },
  { slug: "switzerland", name: "Switzerland", place: "Lauterbrunnen & the Alps", region: "Europe", kind: "Mountains", feel: "Quiet and high",
    intro: "Valleys of waterfalls, wooden chalets and trains that climb into the snow. The Swiss Alps are calm, clean and easy to travel, with trains that make the mountains part of the journey.",
    best: "June to September for green valleys; December to March for snow.",
    days: "7–9 days", from: 724000,
    experiences: ["The Glacier Express panoramic train", "Jungfraujoch, the top of Europe", "Lake cruises in Lucerne and Interlaken", "A night in a mountain hotel above the clouds"],
    route: [["Day 1–2", "Zurich and Lucerne, lakeside hotel"], ["Day 3–5", "Lauterbrunnen and Grindelwald, Jungfraujoch"], ["Day 6", "Glacier Express to Zermatt"], ["Day 7", "The Matterhorn at sunrise, flight home"]],
    gallery: [[W + "swiss-lauterbrunnen.jpg", "Chalets and a waterfall in the Lauterbrunnen valley"], [W + "swiss-valley.jpg", "An Alpine village in a green valley below high cliffs"]] },
  { slug: "italy", name: "Italy", place: "The Amalfi Coast", region: "Europe", kind: "Coast", feel: "Slow and sunlit",
    intro: "Lemon groves, pastel villages on the cliffs and long lunches by the sea. The Amalfi Coast is the art of doing very little, beautifully.",
    best: "May, June and September, warm but calm.",
    days: "7–9 days", from: 661000,
    experiences: ["A private boat day to Capri", "Cooking class in a lemon grove", "The Path of the Gods walk above Positano", "Dinner on a terrace in Ravello"],
    route: [["Day 1", "Fly to Naples, private transfer along the coast"], ["Day 2–4", "Positano: beaches, boats and the Path of the Gods"], ["Day 5", "Capri by private boat"], ["Day 6–7", "Ravello and Amalfi, flight home"]],
    gallery: [[W + "amalfi-positano.jpg", "The colourful cliffside village of Positano"], [W + "amalfi-cliff.jpg", "Houses on a sunlit cliff on the Amalfi Coast"], [W + "amalfi-night.jpg", "A villa glowing above the sea at night"]] },
  { slug: "greece", name: "Greece", place: "Santorini", region: "Europe", kind: "Islands", feel: "Slow and sunlit",
    intro: "White houses on a volcano's rim, blue domes and the most famous sunset in the Aegean. Santorini is romance in its purest form, and the gateway to the quieter Cyclades.",
    best: "May to June and September to October.",
    days: "6–8 days", from: 600000,
    experiences: ["A cave suite with a private plunge pool", "Catamaran cruise around the caldera", "Wine tasting on volcanic vineyards", "Island hopping to Milos or Naxos"],
    route: [["Day 1–2", "Athens: the Acropolis and the Plaka"], ["Day 3–6", "Santorini: Oia, the caldera, a sunset cruise"], ["Day 7", "Ferry or flight back to Athens, home"]],
    gallery: [[W + "santorini-oia.jpg", "White houses and windmills of Oia at dusk"], [W + "santorini-aerial.jpg", "Santorini from above at sunset"]] },
  { slug: "france", name: "France", place: "Paris", region: "Europe", kind: "Cities", feel: "Culture and good food",
    intro: "Boulevards in golden light, cafés on every corner and the Seine at dusk. Paris never goes out of style, especially with a local who knows where to eat.",
    best: "April to June and September to October.",
    days: "5–7 days", from: 564000,
    experiences: ["A private Louvre visit before the crowds", "Dinner cruise on the Seine", "A day in Versailles or Giverny", "Pastry and cheese walk in Le Marais"],
    route: [["Day 1–4", "Paris: museums, neighbourhoods and a Seine evening"], ["Day 5", "Versailles or Monet's garden at Giverny"], ["Day 6", "Flight home, or the train to the Alps"]],
    gallery: [[W + "paris-invalides.jpg", "Paris at golden hour with the Eiffel Tower"], [W + "paris-golden.jpg", "The Eiffel Tower silhouetted at sunset"]] },
  { slug: "iceland", name: "Iceland", place: "The South Coast", region: "Europe", kind: "Wild places", feel: "Quiet and high",
    intro: "Waterfalls, black sand beaches, glaciers and, in winter, the northern lights. Iceland feels like the edge of the world, and it is wonderfully easy to explore by private car.",
    best: "June to August for the midnight sun; October to March for the northern lights.",
    days: "6–8 days", from: 723000,
    experiences: ["Skógafoss and Seljalandsfoss waterfalls", "Glacier walk and ice cave", "Northern lights hunting with a guide", "The Blue Lagoon or a quiet hot spring"],
    route: [["Day 1", "Fly to Reykjavík, the Blue Lagoon"], ["Day 2", "The Golden Circle: geysers and Gullfoss"], ["Day 3–5", "The south coast, waterfalls, Vík and the glacier lagoon"], ["Day 6", "Back to Reykjavík, flight home"]],
    gallery: [[W + "iceland-skogafoss.jpg", "The Skógafoss waterfall with a rainbow"], [W + "iceland-aerial.jpg", "A waterfall seen from above in Iceland"]] },
  { slug: "nepal", name: "Nepal", place: "The Annapurna", region: "Asia & the Himalaya", kind: "Mountains", feel: "Quiet and high",
    intro: "The highest mountains on earth, prayer flags in the wind and tea houses where the whole valley glows at sunrise. Nepal is close to Dhaka and feels like another world.",
    best: "October to November and March to April for clear mountain views.",
    days: "6–9 days", from: 262000,
    experiences: ["Sunrise over the Annapurna from Poon Hill", "Mountain flight past Everest", "Lakeside Pokhara and paragliding", "Heritage walks in Kathmandu and Bhaktapur"],
    route: [["Day 1–2", "Kathmandu: temples, stupas and old squares"], ["Day 3", "Fly to Pokhara, a lakeside lodge"], ["Day 4–6", "Gentle trek to Ghorepani and Poon Hill"], ["Day 7", "Back to Kathmandu, flight home"]],
    gallery: [[W + "nepal-sunrise.jpg", "First light on a snow peak of the Annapurna"], [W + "nepal-purple.jpg", "Annapurna under a violet dawn sky"], [W + "nepal-clouds.jpg", "Himalayan peaks above a sea of clouds"]] },
  { slug: "japan", name: "Japan", place: "Kyoto", region: "Asia & the Himalaya", kind: "Culture", feel: "Stories and history",
    intro: "Temples among maple trees, quiet tea houses and gardens raked into perfect lines. Kyoto keeps much of old Japan, and a night in a ryokan is part of the visit.",
    best: "Late March to April for cherry blossom; November for autumn colour.",
    days: "8–10 days", from: 560000,
    experiences: ["A night in a traditional ryokan", "Private tea ceremony", "Fushimi Inari at dawn", "Bullet train to Tokyo"],
    route: [["Day 1–3", "Tokyo: old and new neighbourhoods"], ["Day 4", "Bullet train to Kyoto"], ["Day 5–7", "Kyoto: temples, Arashiyama, a tea ceremony"], ["Day 8", "Nara deer park, flight home from Osaka"]],
    gallery: [[W + "kyoto-torii.jpg", "A red torii gate framed by autumn leaves"], [W + "kyoto-kinkakuji.jpg", "The Golden Pavilion of Kinkaku-ji"], [W + "kyoto-pagoda.jpg", "A five-storey pagoda among trees in Kyoto"]] },
  { slug: "south-korea", name: "South Korea", place: "Seoul", region: "Asia & the Himalaya", kind: "Cities", feel: "Culture and good food",
    intro: "Royal palaces beside glass towers, hanok alleys with tiled roofs, and markets that cook through the night. Seoul moves fast, and still keeps its quiet corners.",
    best: "April to May for spring blossom; October to early November for autumn colour.",
    days: "6–8 days", from: 420000,
    experiences: ["Gyeongbokgung Palace and the changing of the guard", "A night in a hanok guesthouse in Bukchon", "Street food at Gwangjang Market", "Seoul from Namsan Tower after dark"],
    route: [["Day 1–2", "Seoul: palaces, Bukchon hanok village and Insadong"], ["Day 3", "Markets, cafés and a hanbok walk"], ["Day 4", "A day trip to the DMZ or Suwon fortress"], ["Day 5–6", "Hongdae, the Han River and Seoul at night, flight home"]],
    gallery: [[K + "seoul-gyeongbokgung.jpg", "The Gyeonghoeru pavilion of Gyeongbokgung Palace under a sunset sky"], [K + "seoul-bukchon.jpg", "Tiled hanok roofs along an alley in Bukchon, Seoul"], [K + "seoul-namsan-night.jpg", "Seoul lit up at night below Namsan Tower"]] },
  { slug: "bali", name: "Indonesia", place: "Bali", region: "Asia & the Himalaya", kind: "Islands", feel: "Slow and sunlit",
    intro: "Emerald rice terraces, jungle villas and temples on the sea. Bali is gentle and spiritual, with a pace that slows you down from the first day.",
    best: "April to October, the dry season.",
    days: "7–9 days", from: 341000,
    experiences: ["A pool villa in the jungle above Ubud", "Sunrise trek on Mount Batur", "A blessing ceremony at a water temple", "Sunset at Uluwatu cliff temple"],
    route: [["Day 1–4", "Ubud: rice terraces, temples, spa"], ["Day 5", "Mount Batur sunrise"], ["Day 6–7", "Seminyak or Uluwatu by the sea, flight home"]],
    gallery: [[W + "bali-terraces.jpg", "Green rice terraces and palms at Tegallalang"], [W + "bali-terraces2.jpg", "Rice terraces among tropical greenery"]] },
  { slug: "thailand", name: "Thailand", place: "Bangkok to the Andaman Sea", region: "Asia & the Himalaya", kind: "Islands", feel: "Slow and sunlit",
    intro: "Golden temples on the river in Bangkok, the hills and night markets of Chiang Mai, and the limestone islands of Krabi and Phuket. Thailand is two and a half hours from Dhaka, and one of the easiest, warmest journeys we plan.",
    best: "November to March for sunshine and calm seas on the Andaman coast.",
    days: "8–10 days", from: 293000,
    experiences: ["Bangkok's temples and canals by longtail boat", "Doi Suthep at sunrise above Chiang Mai", "Private longtail days among Krabi's islands", "Across Phang Nga Bay to Phuket by speedboat"],
    route: [["Day 1–3", "Bangkok: the river, the Grand Palace, Chinatown"], ["Day 4–5", "Fly to Chiang Mai: temples, hills, a cooking class"], ["Day 6–7", "Fly to Krabi: islands by private longtail"], ["Day 8–9", "Speedboat to Phuket, old town and beach"], ["Day 10", "Flight home via Bangkok"]],
    gallery: [["/images/th/thailand-hero.jpg", "Thailand at golden hour"], ["/images/th/bangkok.jpg", "Bangkok at golden hour"], ["/images/th/chiang-mai.jpg", "A temple in Chiang Mai"], ["/images/th/krabi.jpg", "Longtail boats below the cliffs of Krabi"], ["/images/th/phuket.jpg", "A bay in Phuket"]] },
  { slug: "maldives", name: "Maldives", place: "North Malé Atoll", region: "The Indian Ocean", kind: "Islands", feel: "Slow and sunlit",
    intro: "Water villas over a turquoise lagoon, coral reefs at your doorstep and nothing to do but rest. The Maldives are under four hours from Dhaka.",
    best: "November to April, the dry season.",
    days: "4–6 days", from: 401000,
    experiences: ["An overwater villa with a private pool", "Snorkelling with turtles and rays", "A sunset dolphin cruise", "Dinner on a sandbank"],
    route: [["Day 1", "Fly to Malé, speedboat or seaplane to the resort"], ["Day 2–4", "Reef, spa and sandbank days"], ["Day 5", "Flight home"]],
    gallery: [[W + "maldives-dock.jpg", "A boardwalk to an overwater villa at sunset"], [W + "maldives-boardwalk.jpg", "A wooden boardwalk to water villas"], [W + "maldives-swing.jpg", "A swing bed on a villa deck at sunset"]] },
  { slug: "sri-lanka", name: "Sri Lanka", place: "Mirissa & the hill country", region: "The Indian Ocean", kind: "Coast", feel: "Slow and sunlit",
    intro: "Tea hills in the mist, leopards in Yala and golden beaches on the south coast, all on a small, friendly island close to home.",
    best: "December to April for the south and west coasts.",
    days: "7–9 days", from: 280000,
    experiences: ["The scenic train from Kandy to Ella", "Whale watching in Mirissa", "Safari in Yala National Park", "Sigiriya rock fortress at sunrise"],
    route: [["Day 1–2", "Colombo to Sigiriya, the rock fortress"], ["Day 3–4", "Kandy and the hill-country train to Ella"], ["Day 5", "Yala safari"], ["Day 6–7", "Mirissa beach, flight home"]],
    gallery: [["/images/trip-sri-lanka.jpg", "Parrot Rock at Mirissa beach"]] },
  { slug: "uae", name: "UAE", place: "Dubai", region: "The Middle East", kind: "Cities", feel: "Celebration",
    intro: "Skylines at sunset, desert dinners and some of the finest hotels in the world, all just over four hours away. Dubai is easy to reach and works well for a short trip.",
    best: "November to March.",
    days: "4–5 days", from: 280000,
    experiences: ["Sunset at the top of the Burj Khalifa", "Desert safari and dinner under the stars", "Dhow cruise on Dubai Creek", "A beach resort day on the Palm"],
    route: [["Day 1–2", "Downtown Dubai and the old souks"], ["Day 3", "Desert camp evening"], ["Day 4", "Beach and spa, flight home"]],
    gallery: [[W + "dubai-sunset.jpg", "The Burj Khalifa above the Dubai skyline at sunset"], [W + "dubai-dusk.jpg", "The Dubai skyline lit up at dusk"]] },
  { slug: "peru", name: "Peru", place: "Machu Picchu", region: "The Americas", kind: "Culture", feel: "Stories and history",
    intro: "The lost city of the Incas, high in the clouds of the Andes, with the Sacred Valley below. Peru takes time and careful planning around the altitude, and it rewards both.",
    best: "May to September, the dry season in the Andes.",
    days: "9–11 days", from: 879000,
    experiences: ["The Vistadome train to Machu Picchu", "A private guide at the citadel", "Markets and weavers of the Sacred Valley", "Fine Peruvian dining in Lima"],
    route: [["Day 1–2", "Lima: food and old town"], ["Day 3–5", "Cusco and the Sacred Valley"], ["Day 6–7", "Train to Machu Picchu, a night below the citadel"], ["Day 8–9", "Back via Cusco and Lima, flight home"]],
    gallery: [[W + "peru-machu.jpg", "The ruins of Machu Picchu in the Andes"], [W + "peru-andes.jpg", "Machu Picchu among the peaks of the Andes"]] },
]

export const guide = (s: string) => GUIDES.find((g) => g.slug === s)

// ---------------------------------------------------------------- signature journeys
export type JourneyDetail = { slug: string; intro: string; best: string; days: [string, string][]; includes: string[]; notIncluded: string[]; destinations: string[] }
export const JOURNEY_DETAILS: Record<string, JourneyDetail> = {
  "the-great-migration": {
    slug: "the-great-migration",
    intro: "Nine days following the greatest wildlife show on earth across Kenya and Tanzania, with private guides, small tented camps and time to simply watch.",
    best: "July to October",
    days: [["Day 1", "Dhaka to Nairobi, garden hotel"], ["Day 2–4", "Masai Mara tented camp, private drives, river crossings"], ["Day 5", "Balloon at sunrise, fly to the Serengeti"], ["Day 6–8", "Northern Serengeti camp, big cats and the herds"], ["Day 9", "Fly to Kilimanjaro, flight home"]],
    includes: ["Return flights from Dhaka", "8 nights in hand-picked lodges and camps", "All meals on safari", "Private vehicle and guide", "Park fees and light aircraft flights", "One planner on WhatsApp throughout"],
    notIncluded: ["Visas (we guide you)", "Travel insurance", "Balloon flight (optional)"],
    destinations: ["kenya", "tanzania"],
  },
  "alps-and-the-amalfi-coast": {
    slug: "alps-and-the-amalfi-coast",
    intro: "Ten days from snowy peaks to lemon-scented cliffs: the Swiss Alps by panoramic train, then south to the Amalfi Coast for long, slow days by the sea.",
    best: "May to September",
    days: [["Day 1", "Dhaka to Zurich, Lucerne lake hotel"], ["Day 2–4", "Lauterbrunnen, Jungfraujoch and the valleys"], ["Day 5", "Train over the Alps to Milan, fly to Naples"], ["Day 6–9", "Positano and Capri, a private boat day"], ["Day 10", "Flight home from Naples"]],
    includes: ["Return flights from Dhaka", "9 nights in boutique hotels", "Swiss Travel Pass, first class", "Private transfers on the coast", "Capri boat day", "One planner on WhatsApp throughout"],
    notIncluded: ["Schengen visa fees (we guide you)", "Travel insurance", "Most lunches and dinners"],
    destinations: ["switzerland", "italy"],
  },
  "kyoto-in-autumn": {
    slug: "kyoto-in-autumn",
    intro: "Eight days of maple leaves, temples and quiet gardens, with a ryokan night, a private tea ceremony and the bullet train from Tokyo.",
    best: "Mid November to early December",
    days: [["Day 1", "Dhaka to Tokyo"], ["Day 2–3", "Tokyo: old Asakusa and modern Shibuya"], ["Day 4", "Bullet train to Kyoto"], ["Day 5–7", "Kyoto: temples, Arashiyama, tea ceremony, ryokan night"], ["Day 8", "Nara and home from Osaka"]],
    includes: ["Return flights from Dhaka", "7 nights including one ryokan night", "Bullet train tickets", "Private guide for two days", "Tea ceremony", "One planner on WhatsApp throughout"],
    notIncluded: ["Japan visa fees (we guide you)", "Travel insurance", "Most meals"],
    destinations: ["japan"],
  },
}

// ---------------------------------------------------------------- journal stories
export type Story = { slug: string; body: string[]; quote: string; author: string }
export const STORY_BODIES: Record<string, Story> = {
  serengeti: {
    slug: "serengeti", author: "Your planner, Wandrly",
    quote: "On safari the best moments are rarely the loud ones.",
    body: [
      "The first morning in the Serengeti begins before the sun. Coffee by lantern light, a blanket over your knees in the open vehicle, and then the slow roll out of camp as the sky turns from violet to gold.",
      "Our guides plan the day around the animals, not the clock. Some days you will spend an hour with a single lioness and her cubs; other days you will drive for miles across open plains, watching the herds move like weather.",
      "The quiet hours matter too. Lunch in the shade, a swim, a nap while the heat passes. Then the evening drive, sundowners on a rock above the plains and dinner under more stars than you have ever seen.",
      "We choose small camps of eight to twelve tents, so the experience stays personal. Ask us about the river crossings of July to October, or the calving season in February, when the plains fill with new life.",
    ],
  },
  amalfi: {
    slug: "amalfi", author: "Your planner, Wandrly",
    quote: "The secret of the coast is to arrive slowly and leave even slower.",
    body: [
      "The road along the Amalfi Coast is famous for a reason: every bend opens a new view of pastel villages stacked over the sea. We always arrange a private driver, so you can look out instead of at the road.",
      "Stay in Positano for the beaches and boats, in Ravello for the gardens and the quiet. Spend one day on the water, sailing to Capri with a stop for a swim in a hidden cove.",
      "Lunch is the most important meal here. Fresh fish, lemons from the terrace, and nobody in a hurry. In the evening, walk up to a terrace for the sunset before dinner.",
      "Come in May, June or September for warm water and calmer streets.",
    ],
  },
  cappadocia: {
    slug: "cappadocia", author: "Your planner, Wandrly",
    quote: "For an hour the whole valley is silent, except for the burners.",
    body: [
      "The alarm goes at four. In the dark, the field fills with the roar of burners and giant balloons slowly filling with light. Then, without a sound, you are rising.",
      "Below, the fairy chimneys and valleys of Cappadocia turn from blue to rose to gold as the sun comes up. Around you, a hundred other balloons drift in the still air.",
      "Back on the ground there is a glass of something cold and a breakfast on the terrace of your cave hotel. The rest of the day is for the underground cities, the painted rock churches and the pottery of Avanos.",
      "Balloons fly most mornings from April to November; we always book a buffer day in case the weather keeps them on the ground.",
    ],
  },
  himalaya: {
    slug: "himalaya", author: "Your planner, Wandrly",
    quote: "Pack light, layer well and always keep your camera warm.",
    body: [
      "The Himalaya are closer to Dhaka than most people think: a short flight to Kathmandu and a mountain world opens up. Here is what our planners pack for a gentle trek in the Annapurna.",
      "Layers, not bulk: a thermal base, a fleece and a light down jacket. Mornings start near freezing and the afternoon sun is strong, so you will change several times a day.",
      "Good boots, already worn in. Sunglasses and sunscreen for the high altitude light. A headlamp for the sunrise walk to Poon Hill, and a spare battery kept warm in an inner pocket.",
      "Most of all, take it slowly. We plan short days, comfortable tea houses and a porter for your bag, so the only thing you carry is the view.",
    ],
  },
}

// ---------------------------------------------------------------- ways to wander
export const WAY_DETAILS: Record<string, { intro: string; points: string[]; destinations: string[] }> = {
  "safari-and-wildlife": { intro: "Our safaris are small, private and unhurried, with guides who have spent their lives in the bush and camps that feel like a home in the wild.", points: ["Private vehicles and expert guides", "Small camps of 8 to 12 tents", "Timed with the migration and the seasons", "Easy add-ons to the beach or Cape Town"], destinations: ["kenya", "tanzania", "botswana", "south-africa"] },
  "mountains-and-wild-places": { intro: "From Himalayan sunrises to Alpine valleys and Icelandic waterfalls, we plan mountain journeys at a gentle pace, with comfort at the end of every day.", points: ["Gentle treks with porters and guides", "Panoramic trains and mountain hotels", "Best seasons for clear views", "Fitness level planned around you"], destinations: ["nepal", "switzerland", "iceland", "peru"] },
  "cities-and-culture": { intro: "Temples, souks, museums and kitchens: we pair every city with the right local host, so you see it the way people who love it do.", points: ["Private local guides and historians", "Early access before the crowds", "Food walks and cooking classes", "Boutique hotels in the best neighbourhoods"], destinations: ["japan", "france", "morocco", "egypt", "turkiye", "uae"] },
  "islands-and-coastlines": { intro: "Water villas, cliffside towns and quiet beaches, chosen for their calm and their sunsets rather than their crowds.", points: ["Overwater and pool villas", "Private boat days and sandbank dinners", "Snorkelling, diving and spa", "Perfect for honeymoons"], destinations: ["maldives", "thailand", "italy", "greece", "bali", "sri-lanka"] },
}

/** Find a guide's slug from a country or place name used elsewhere on the page ("Dubai", "Indonesia", "Kenya"…). */
export const guideSlug = (n: string) => (GUIDES.find((g) => g.name === n) ?? GUIDES.find((g) => g.place.includes(n)))?.slug ?? slug(n)

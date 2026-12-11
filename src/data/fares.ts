// ============================================================================
// WANDRLY · FLIGHT FARES FROM DHAKA — the one file to update.
//
// Every package page reads its flight line and its estimated fare from here.
// All fares are ESTIMATES: return, per adult, in taka, including taxes, from Dhaka (DAC).
// They are shown to visitors as "estimated fare, confirmed when we book". Live airline
// prices need a paid booking connection (a GDS or an API such as Amadeus or Duffel),
// so we do not show them yet.
//
// How to update: change the four numbers of a route (economy / business, off-peak / peak),
// or the months that count as peak. Children (2–11) pay 75% of the adult fare.
// Set 10 Dec 2026 from typical published round-trip fares out of DAC for the coming season,
// rounded to the nearest ৳1,000. Peak = school holidays, Eid and the high season at the
// destination, when fares out of Dhaka usually rise by 30–50%.
// ============================================================================

export type Fare = {
  /** the airport code we fly to, and the city name shown to visitors */
  to: string
  city: string
  /** "Direct" or "1 stop via Dubai or Doha" */
  stops: string
  /** typical one-way journey time, door of the plane to door of the plane */
  time: string
  /** the airlines we usually book on this route */
  airlines: string
  /** return fare per adult in taka: [off-peak, peak]; business is null where it is not sold (most domestic routes) */
  economy: [number, number]
  business: [number, number] | null
  /** months (1 = January) when the peak fare applies */
  peak: number[]
}

/** Eid holidays and Bangladeshi school holidays move fares on almost every route out of Dhaka */
const HOME_PEAK = [12, 1, 6]

export const FROM = { code: "DAC", name: "Dhaka", airport: "Hazrat Shahjalal International Airport" }

export const FARES: Record<string, Fare> = {
  // ---- Africa
  NBO: { to: "NBO", city: "Nairobi", stops: "1 stop via Dubai or Doha", time: "about 11 hours", airlines: "Emirates, Qatar Airways", economy: [95000, 130000], business: [330000, 420000], peak: [...HOME_PEAK, 7, 8, 9] },
  JRO: { to: "JRO", city: "Kilimanjaro", stops: "1 stop via Doha or Addis Ababa", time: "about 13 hours", airlines: "Qatar Airways, Ethiopian", economy: [110000, 145000], business: [360000, 450000], peak: [...HOME_PEAK, 7, 8, 9] },
  MUB: { to: "MUB", city: "Maun", stops: "2 stops via Dubai and Johannesburg", time: "about 18 hours", airlines: "Emirates, Airlink", economy: [150000, 190000], business: [480000, 580000], peak: [...HOME_PEAK, 7, 8, 9] },
  CPT: { to: "CPT", city: "Cape Town", stops: "1 stop via Dubai or Doha", time: "about 17 hours", airlines: "Emirates, Qatar Airways", economy: [120000, 160000], business: [400000, 500000], peak: [...HOME_PEAK, 2] },
  CAI: { to: "CAI", city: "Cairo", stops: "1 stop via Dubai or Doha", time: "about 10 hours", airlines: "Emirates, Qatar Airways, EgyptAir", economy: [75000, 100000], business: [260000, 330000], peak: [...HOME_PEAK, 11] },
  RAK: { to: "RAK", city: "Marrakech", stops: "1–2 stops via Doha or Dubai", time: "about 16 hours", airlines: "Qatar Airways, Emirates", economy: [110000, 150000], business: [380000, 470000], peak: [...HOME_PEAK, 3, 4] },
  // ---- Europe and the Middle East
  IST: { to: "IST", city: "Istanbul", stops: "Direct", time: "about 8 hours", airlines: "Turkish Airlines", economy: [75000, 105000], business: [260000, 340000], peak: [...HOME_PEAK, 5, 9] },
  ZRH: { to: "ZRH", city: "Zurich", stops: "1 stop via Istanbul or Doha", time: "about 14 hours", airlines: "Turkish Airlines, Qatar Airways, Emirates", economy: [105000, 145000], business: [380000, 480000], peak: [...HOME_PEAK, 7, 8] },
  NAP: { to: "NAP", city: "Naples", stops: "1 stop via Istanbul", time: "about 15 hours", airlines: "Turkish Airlines, Emirates", economy: [105000, 145000], business: [380000, 480000], peak: [...HOME_PEAK, 7, 8] },
  JTR: { to: "JTR", city: "Santorini", stops: "2 stops via Istanbul and Athens", time: "about 16 hours", airlines: "Turkish Airlines, Aegean", economy: [115000, 155000], business: [400000, 500000], peak: [...HOME_PEAK, 7, 8] },
  CDG: { to: "CDG", city: "Paris", stops: "1 stop via Dubai, Doha or Istanbul", time: "about 14 hours", airlines: "Emirates, Qatar Airways, Turkish Airlines", economy: [100000, 140000], business: [370000, 470000], peak: [...HOME_PEAK, 7, 8] },
  KEF: { to: "KEF", city: "Reykjavík", stops: "2 stops via Istanbul or Doha", time: "about 20 hours", airlines: "Turkish Airlines, Qatar Airways, Icelandair", economy: [145000, 190000], business: [480000, 600000], peak: [...HOME_PEAK, 7, 8] },
  DXB: { to: "DXB", city: "Dubai", stops: "Direct", time: "about 5½ hours", airlines: "Emirates, Biman, US-Bangla", economy: [60000, 90000], business: [220000, 290000], peak: [...HOME_PEAK, 11] },
  // ---- Asia and the Indian Ocean
  KTM: { to: "KTM", city: "Kathmandu", stops: "Direct", time: "about 1¼ hours", airlines: "Biman, US-Bangla, Himalaya Airlines", economy: [22000, 32000], business: [55000, 75000], peak: [...HOME_PEAK, 10, 11] },
  BKK: { to: "BKK", city: "Bangkok", stops: "Direct", time: "about 2½ hours", airlines: "US-Bangla, Biman, Thai Airways", economy: [32000, 48000], business: [95000, 130000], peak: [...HOME_PEAK, 4, 11] },
  NRT: { to: "NRT", city: "Tokyo", stops: "1 stop via Bangkok or Singapore", time: "about 10 hours", airlines: "Thai Airways, Singapore Airlines, Cathay Pacific", economy: [95000, 130000], business: [330000, 420000], peak: [...HOME_PEAK, 4, 11] },
  ICN: { to: "ICN", city: "Seoul (Incheon)", stops: "1 stop via Bangkok, Singapore or Hong Kong", time: "about 9 hours", airlines: "Thai Airways, Singapore Airlines, Cathay Pacific", economy: [90000, 125000], business: [320000, 410000], peak: [...HOME_PEAK, 4, 10] },
  KIX: { to: "KIX", city: "Osaka (for Kyoto)", stops: "1 stop via Bangkok or Singapore", time: "about 11 hours", airlines: "Thai Airways, Singapore Airlines", economy: [95000, 130000], business: [330000, 420000], peak: [...HOME_PEAK, 4, 11] },
  DPS: { to: "DPS", city: "Denpasar, Bali", stops: "1 stop via Kuala Lumpur or Singapore", time: "about 8 hours", airlines: "Malaysia Airlines, Singapore Airlines", economy: [60000, 85000], business: [210000, 270000], peak: [...HOME_PEAK, 7, 8] },
  MLE: { to: "MLE", city: "Malé", stops: "Direct", time: "about 4 hours", airlines: "US-Bangla, Biman", economy: [45000, 68000], business: [130000, 170000], peak: [...HOME_PEAK, 2] },
  CMB: { to: "CMB", city: "Colombo", stops: "Direct", time: "about 3 hours", airlines: "US-Bangla, SriLankan Airlines", economy: [40000, 58000], business: [110000, 150000], peak: [...HOME_PEAK, 2] },
  // ---- The Americas
  LIM: { to: "LIM", city: "Lima", stops: "2 stops via Dubai and São Paulo or Madrid", time: "about 30 hours", airlines: "Emirates, LATAM, Iberia", economy: [230000, 290000], business: [700000, 850000], peak: [...HOME_PEAK, 7, 8] },
  // ---- Bangladesh (domestic, economy only)
  ZYL: { to: "ZYL", city: "Sylhet", stops: "Direct", time: "about 45 minutes", airlines: "Biman, US-Bangla, NOVOAIR", economy: [9000, 13000], business: null, peak: [...HOME_PEAK, 2] },
  CXB: { to: "CXB", city: "Cox's Bazar", stops: "Direct", time: "about 1 hour", airlines: "Biman, US-Bangla, NOVOAIR", economy: [10000, 16000], business: null, peak: [...HOME_PEAK, 2] },
  JSR: { to: "JSR", city: "Jashore (for Khulna and the Sundarbans)", stops: "Direct", time: "about 40 minutes", airlines: "Biman, US-Bangla, NOVOAIR", economy: [8000, 12000], business: null, peak: [...HOME_PEAK, 2] },
  CGP: { to: "CGP", city: "Chattogram", stops: "Direct", time: "about 50 minutes", airlines: "Biman, US-Bangla, NOVOAIR", economy: [8000, 12000], business: null, peak: [...HOME_PEAK, 2] },
  RJH: { to: "RJH", city: "Rajshahi", stops: "Direct", time: "about 50 minutes", airlines: "Biman, US-Bangla", economy: [8000, 12000], business: null, peak: [...HOME_PEAK, 2] },
}

export const isPeak = (code: string, month: number) => !!FARES[code]?.peak.includes(month)

/** the return fare for ONE adult on this route in this month and class (children pay 75%) */
export function fareFor(code: string, month: number, cls: "economy" | "business") {
  const f = FARES[code]
  if (!f) return 0
  const pair = cls === "business" && f.business ? f.business : f.economy
  return pair[isPeak(code, month) ? 1 : 0]
}

export const FARE_NOTE = "Estimated fare, confirmed when we book"

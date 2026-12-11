// ============================================================================
// WANDRLY · BOOKING REQUESTS → GoHighLevel (ready, not connected yet)
//
// "Request to book" on every package page opens a short form already filled with the visitor's
// choices. When they send it, it opens WhatsApp or email with everything written out. If a GHL
// Inbound Webhook is set, the same request is ALSO posted to GHL as clean JSON:
//
//   1. In GHL: Automation → Workflows → new workflow → trigger "Inbound Webhook". Copy its URL.
//   2. In .env.local (and in Vercel's Environment Variables):
//        NEXT_PUBLIC_BOOKING_WEBHOOK=https://services.leadconnectorhq.com/hooks/...
//   3. Send one test request from the site, then map the fields below in the trigger.
//
// No payment is taken online. Deposits are invoiced by the planner after flights and hotels are confirmed.
// ============================================================================

export const BOOKING_WEBHOOK = process.env.NEXT_PUBLIC_BOOKING_WEBHOOK ?? ""

/** every field the webhook receives, with what it holds (map these to GHL contact / opportunity fields) */
export const BOOKING_FIELDS = {
  first_name: "Traveller's first name",
  last_name: "Traveller's last name (may be empty)",
  phone: "WhatsApp number with country code, e.g. +8801712345678 (empty if they chose email)",
  email: "Email address (empty if they chose WhatsApp)",
  preferred_contact: '"WhatsApp" or "Email"',
  trip_slug: 'The package id, e.g. "thailand" (its page is /trips/<trip_slug>)',
  trip_name: 'The package name, e.g. "Thailand: Bangkok, Chiang Mai, Krabi & Phuket"',
  travel_month: 'Month name, e.g. "November"',
  adults: "Number of adults (12+)",
  children: "Number of children (2–11)",
  flight_class: '"economy" or "business" (international), or the way to get there for Bangladesh trips',
  stay: 'The stay chosen, e.g. "Luxury 5★ resorts"',
  price_flights: "Estimated flights (or road travel) for the group, in taka",
  price_stay: "Stay for the group, in taka",
  price_transfers: "Transfers and guides for the group, in taka",
  price_visa: "Visa help for the group, in taka",
  price_total: "Estimated total for the group, in taka",
  price_per_person: "Estimated price per person, in taka",
  notes: "Anything else the traveller wrote",
  source: '"website-booking-request"',
  tags: '["booking-request", "trip:<trip_slug>"] (lowercase, ready for GHL tag triggers)',
  page: "The page it was sent from",
} as const

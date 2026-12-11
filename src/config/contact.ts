// ============================================================================
// WANDRLY · CONTACT DETAILS: the one place to change them.
// Every WhatsApp button, email link, the planner's "Send" step, the footer,
// the menu and the legal pages read from here. Change a value once, rebuild, done.
//
// STILL PLACEHOLDERS (waiting for the real details):
//   whatsapp, whatsappLabel, email, address, and the three social links.
// ============================================================================

export const CONTACT = {
  /** digits only, with the country code, no "+" or spaces: used to build wa.me links */
  whatsapp: "8801700000000",
  /** how the number is shown to visitors */
  whatsappLabel: "+880 1700-000000",
  email: "hello@wandrly.example",
  /** area only (shown on the closing postcard), and the full address for the footer and menu */
  addressShort: "Gulshan",
  address: "Gulshan Avenue, Dhaka",
  hours: ["Sunday to Thursday, 10:00 to 19:00", "Saturday, 11:00 to 17:00"],
}

export const SOCIAL = [
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "Facebook", href: "https://www.facebook.com/" },
  { label: "YouTube", href: "https://www.youtube.com/" },
]

/**
 * NEWSLETTER → GoHighLevel.
 * When the studio's GHL account is ready, create an Inbound Webhook trigger in a GHL workflow
 * (Automation → Workflows → trigger "Inbound Webhook"), copy its URL and put it in `.env.local` as
 *   NEXT_PUBLIC_NEWSLETTER_WEBHOOK=https://services.leadconnectorhq.com/hooks/...
 * The site then POSTs { email, source: "website-newsletter", tags: ["newsletter"] } to it.
 * Until then the sign-up is checked, kept in this browser only, and thanked.
 */
export const NEWSLETTER_WEBHOOK = process.env.NEXT_PUBLIC_NEWSLETTER_WEBHOOK ?? ""

export const waLink = (text?: string) => `https://wa.me/${CONTACT.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`
export const mailLink = (subject?: string, body?: string) => {
  const q = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean).join("&")
  return `mailto:${CONTACT.email}${q ? `?${q}` : ""}`
}

/**
 * What a shared link shows (WhatsApp, Messenger, Discord, Google, X): the page title and
 * description, plus one preview card for every page (public/og.jpg, 1200×630: night background,
 * the Wandrly logo, "Wandrly Travel Agency, private trips from Dhaka").
 */
import type { Metadata } from "next"

export const SITE_URL = "https://wandrly-travel-agency.vercel.app"
export const SITE_NAME = "Wandrly Travel Agency"
const CARD = { url: "/og.jpg", width: 1200, height: 630, type: "image/jpeg", alt: "Wandrly Travel Agency, private trips from Dhaka" }

export function share(title: string, description: string, path = "/"): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_GB", url: path, title, description, images: [CARD] },
    twitter: { card: "summary_large_image", title, description, images: [{ url: CARD.url, alt: CARD.alt }] },
  }
}

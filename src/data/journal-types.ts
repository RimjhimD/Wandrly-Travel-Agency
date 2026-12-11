// Shapes for the Wandrly Journal (src/data/journal.ts). Each story is a full article at /journal/<slug>.

export type Category = "Trip stories" | "Guides" | "Best time to go" | "Planning & packing" | "Food & culture" | "Honeymoon & family"

export type Pic = { src: string; alt: string; cap?: string }

export type Block =
  | { t: "p"; text: string }                       // a paragraph (plain text, no markdown)
  | { t: "h"; text: string }                       // a section heading inside the article
  | { t: "img"; pic: Pic; wide?: boolean }         // one photo; wide = full-bleed across the page
  | { t: "pair"; a: Pic; b: Pic }                  // two photos side by side
  | { t: "quote"; text: string; by?: string }      // a pull quote
  | { t: "tip"; title: string; items: string[] }   // a practical box, e.g. "Before you go"

export type Stop = { name: string; lat: number; lng: number }

export type Story = {
  slug: string
  title: string
  dek: string            // the standfirst under the title, one or two sentences
  excerpt: string        // one sentence for cards
  cat: Category
  region: string         // e.g. "Kenya & Tanzania", "Bangladesh", "Japan"
  read: string           // e.g. "7 min read"
  date: string           // e.g. "November 2026"
  hero: Pic & { video?: string }  // the cinematic opening image (and optional short muted loop)
  route: Stop[]          // 2–6 stops in travel order, drawn as a dashed route on a small dotted map
  destinations: string[] // guide slugs from src/data/details.ts GUIDES (e.g. "kenya", "japan") for "Where this story happens"
  journey?: string       // an exact JOURNEYS name from src/data/site.ts, if one fits
  next: string[]         // 2–3 other story slugs to read next
  body: Block[]
}

import { STORIES, CATEGORIES } from "@/data/journal"
import type { Story } from "@/data/journal-types"

export { STORIES, CATEGORIES }
export const storyHref = (slug: string) => `/journal/${slug}`
export const story = (slug: string): Story | undefined => STORIES.find((s) => s.slug === slug)
/** the home page shows these first (the four originals keep their place in the book) */
export const FEATURED = ["serengeti", "bangladesh-coast-to-hills", "cherry-blossom-japan", "amalfi", "honeymoon-sri-lanka-maldives", "seoul-after-dark"]
  .map(story).filter((s): s is Story => !!s)

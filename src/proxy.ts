/**
 * Unknown journal stories, legal pages and trips answer with a real 404.
 * The pages read their slug inside <Suspense> (so their shell can be prefetched once for every link);
 * that means the response has already started with 200 by the time the page could call notFound().
 * This quick check runs before rendering instead. It only compares the slug with the known lists.
 */
import { NextResponse, type NextRequest } from "next/server"
import { STORIES } from "@/lib/journal"
import { LEGAL_DOCS } from "@/data/legal"
import { TRIPS } from "@/data/trips"

const KNOWN = {
  journal: new Set(STORIES.map((s) => s.slug)),
  legal: new Set(LEGAL_DOCS.map((d) => d.slug)),
  trips: new Set(TRIPS.map((t) => t.slug)),
}

export function proxy(req: NextRequest) {
  const [, section, slug, extra] = req.nextUrl.pathname.split("/")
  const known = KNOWN[section as keyof typeof KNOWN]
  if (!known || !slug) return
  if (extra !== undefined || !known.has(decodeURIComponent(slug))) {
    return NextResponse.rewrite(new URL("/_not-found", req.url), { status: 404 })
  }
}

export const config = { matcher: ["/journal/:slug+", "/legal/:doc+", "/trips/:slug+"] }

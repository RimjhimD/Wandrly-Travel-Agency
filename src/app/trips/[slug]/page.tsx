import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { TripView } from "@/components/trips/TripView"
import { TRIPS, trip, fromPrice, taka } from "@/data/trips"

export function generateStaticParams() {
  return TRIPS.map((t) => ({ slug: t.slug }))
}

export async function generateMetadata({ params }: PageProps<"/trips/[slug]">): Promise<Metadata> {
  const t = trip((await params).slug)
  if (!t) return {}
  const d = `${t.place}, ${t.nights + 1} days from Dhaka, from ${taka(fromPrice(t))} per person. ${t.intro.split(". ")[0]}.`
  return { title: `${t.title} · Wandrly`, description: d, openGraph: { title: t.title, description: d, images: [t.hero] } }
}

/** The slug is read inside <Suspense> (like the journal), so the page shell is shared and prefetched once;
 *  every package is still prerendered in full at build time. Unknown slugs get a real 404 in src/proxy.ts. */
export default function TripPage({ params }: PageProps<"/trips/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-night" />}>
      <Package params={params} />
    </Suspense>
  )
}

async function Package({ params }: { params: PageProps<"/trips/[slug]">["params"] }) {
  const t = trip((await params).slug)
  if (!t) notFound()
  return <TripView t={t} />
}

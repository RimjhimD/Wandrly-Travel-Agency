import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { Article } from "@/components/journal/Article"
import { STORIES, story } from "@/lib/journal"

export function generateStaticParams() {
  return STORIES.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const s = story((await params).slug)
  if (!s) return {}
  return { title: `${s.title} · The Wandrly Journal`, description: s.dek, openGraph: { title: s.title, description: s.dek, images: [s.hero.src] } }
}

/** The slug is read inside <Suspense>, so the page shell can be shared and prefetched once for every
 *  story link (Next.js "instant navigation"). Every story is still prerendered in full at build time. */
export default function StoryPage({ params }: PageProps<"/journal/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-night" />}>
      <Story params={params} />
    </Suspense>
  )
}

async function Story({ params }: { params: PageProps<"/journal/[slug]">["params"] }) {
  const s = story((await params).slug)
  if (!s) notFound()
  return <Article s={s} />
}

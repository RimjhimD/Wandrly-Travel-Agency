import { blurOf } from "@/data/blurs"
import type { Metadata } from "next"
import { share } from "@/lib/share"
import { BackLink, BackEnd } from "@/components/site/BackButton"
import { FocusCard } from "@/components/site/FocusCard"
import { BACK_FLOAT, UP } from "@/lib/back"
import Image from "@/components/site/Photo"
import { JournalIndex } from "@/components/journal/JournalIndex"
import { STORIES } from "@/lib/journal"

export const metadata: Metadata = share(
  "The Wandrly Journal · Stories, guides and the best time to go",
  "Trip stories, guides, packing notes, food and culture from our planners in Dhaka: safari, Japan, the Alps, the islands, and our own Bangladesh.",
  "/journal",
)

export default function JournalPage() {
  const cover = STORIES.find((s) => s.slug === "bangladesh-coast-to-hills") ?? STORIES[0]
  return (
    <>
      <header className="relative flex min-h-[max(72svh,520px)] items-end overflow-hidden">
        <FocusCard page="/journal" />
        <div className={BACK_FLOAT}><BackLink {...UP.journal} className="wl-enter" /></div>
        <Image src={cover.hero.src} alt={cover.hero.alt} fill preload loading="eager" fetchPriority="high" decoding="sync" sizes="100vw" quality={55} placeholder={blurOf(cover.hero.src) ?? "empty"} className="wl-photo-open go object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,12,22,.6),rgba(14,12,22,.25)_45%,var(--night))]" />
        <div className="wrap relative pb-12 pt-[13.75rem] md:pb-16 md:pt-[14.25rem] lg:pt-[14.5rem] xl:pt-48">
          <BackLink {...UP.journal} className="wl-enter mb-6 lg:hidden" />
          <p className="wl-enter wl-enter-1 label text-amber">The Wandrly journal</p>
          <h1 className="wl-enter wl-enter-2 title mt-5 text-[3rem] text-cream md:text-h1">Stories from <span className="glow-word">the road</span></h1>
          <p className="wl-enter wl-enter-3 mt-6 max-w-xl text-[1.1rem] text-cream/85">Notes from our planners: journeys we love, the best time to go, what to pack, what to eat, and ideas for honeymoons and families. {STORIES.length} stories, from the Serengeti to the Sundarbans.</p>
        </div>
      </header>
      <section data-tone="light" className="bg-cream py-20 text-ink md:py-28">
        <div className="wrap"><JournalIndex /><BackEnd {...UP.journal} tone="light" className="mt-20" /></div>
      </section>
    </>
  )
}

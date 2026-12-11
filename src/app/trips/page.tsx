import type { Metadata } from "next"
import { share } from "@/lib/share"
import { BackLink, BackEnd } from "@/components/site/BackButton"
import { FocusCard } from "@/components/site/FocusCard"
import { UP } from "@/lib/back"
import { TripFinder } from "@/components/trips/TripFinder"
import { WeHandleLine } from "@/components/trips/WeHandle"

export const metadata: Metadata = share(
  "All trips · Wandrly",
  "Every Wandrly journey from Dhaka, at home in Bangladesh and abroad, with honest prices in taka. Filter by where, budget, month and the kind of trip.",
  "/trips",
)

export default function TripsPage() {
  return (
    <>
      <header className="wrap relative pb-10 pt-[13.75rem] md:pt-[14.25rem] lg:pt-[14.5rem] xl:pt-48">
        <FocusCard page="/trips" />
        <BackLink {...UP.trips} className="wl-enter absolute left-0 top-[9.75rem] hidden lg:inline-flex xl:top-[7.75rem]" />
        <BackLink {...UP.trips} className="wl-enter mb-6 lg:hidden" />
        <p className="wl-enter wl-enter-1 label text-amber">All trips</p>
        <h1 className="wl-enter wl-enter-2 mt-4 max-w-4xl font-display text-[clamp(2.6rem,6vw,5.4rem)] leading-[0.95] text-cream">Every journey, <span className="font-accent italic text-amber">from Dhaka</span></h1>
        <p className="wl-enter wl-enter-3 mt-6 max-w-2xl text-[1.08rem] leading-relaxed text-cream/75">At home in Bangladesh and across the world. Each trip opens with its own day-by-day plan and a live price you can build yourself, in taka.</p>
        <WeHandleLine className="mt-10 max-w-4xl" />
      </header>
      <TripFinder />
      <BackEnd {...UP.trips} className="wrap pb-section pt-4" />
    </>
  )
}

"use client"
// Renders whichever overlay the URL hash asks for (see lib/route.ts).
// Each overlay is its own small script, fetched once the page is idle (so the first screen loads
// without them) and in any case the moment one is asked for.
import dynamic from "next/dynamic"
import { useHashRoute } from "@/lib/route"
import { useEffect } from "react"

const load = {
  menu: () => import("./MenuPanel"),
  plan: () => import("./PlanFlow"),
  book: () => import("./BookingFlow"),
  views: () => import("./Views"),
}
const MenuPanel = dynamic(() => load.menu().then((m) => m.MenuPanel))
const PlanFlow = dynamic(() => load.plan().then((m) => m.PlanFlow))
const BookingFlow = dynamic(() => load.book().then((m) => m.BookingFlow))
const DestinationView = dynamic(() => load.views().then((m) => m.DestinationView))
const JourneyView = dynamic(() => load.views().then((m) => m.JourneyView))
const WayView = dynamic(() => load.views().then((m) => m.WayView))

export function Overlays() {
  const r = useHashRoute()
  // warm them after the page has loaded and gone quiet, so opening the menu or a window is instant
  useEffect(() => {
    let id = 0
    const warm = () => { id = window.setTimeout(() => Object.values(load).forEach((f) => void f()), 1500) }
    if (document.readyState === "complete") warm(); else addEventListener("load", warm, { once: true })
    return () => { removeEventListener("load", warm); clearTimeout(id) }
  }, [])
  if (!r) return null
  const key = r.kind + r.id
  switch (r.kind) {
    case "menu": return <MenuPanel />
    case "plan": return <PlanFlow key={key + r.params.toString()} dest={r.id} params={r.params} />
    case "destination": return <DestinationView key={key} id={r.id} />
    case "journey": return <JourneyView key={key} id={r.id} />
    case "story": return <ToStory key={key} id={r.id} />
    case "way": return <WayView key={key} id={r.id} />
    case "book": return <BookingFlow key={key + r.params.toString()} id={r.id} params={r.params} />
  }
}

/** old #story/<slug> links now open the full article page */
function ToStory({ id }: { id: string }) {
  useEffect(() => { location.replace(`/journal/${id}`) }, [id])
  return null
}

"use client"
// Renders whichever overlay the URL hash asks for (see lib/route.ts).
import { useHashRoute } from "@/lib/route"
import { MenuPanel } from "./MenuPanel"
import { PlanFlow } from "./PlanFlow"
import { BookingFlow } from "./BookingFlow"
import { useEffect } from "react"
import { DestinationView, JourneyView, WayView } from "./Views"

export function Overlays() {
  const r = useHashRoute()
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

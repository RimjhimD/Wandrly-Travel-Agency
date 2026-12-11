"use client"
/**
 * The paper plane (three.js, the biggest script on the home page) is never seen on the first screen,
 * so it is only fetched once the visitor starts to scroll. The first screen loads without it.
 */
import dynamic from "next/dynamic"
import { useEffect, useState } from "react"

const PaperPlaneFlight = dynamic(() => import("@/components/three/PaperPlaneFlight").then((m) => m.PaperPlaneFlight), { ssr: false })

export function PaperPlaneLazy() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const go = () => setOn(true)
    // already scrolled (a reload half-way down, or a link to a section): load it straight away
    const id = requestAnimationFrame(() => { if (scrollY > 40) go() })
    addEventListener("scroll", go, { once: true, passive: true })
    return () => { cancelAnimationFrame(id); removeEventListener("scroll", go) }
  }, [])
  return on ? <PaperPlaneFlight /> : null
}

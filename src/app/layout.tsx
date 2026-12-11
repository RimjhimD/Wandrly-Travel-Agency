import type { Metadata, Viewport } from "next"
import { BackTracker } from "@/components/site/BackTracker"
import { PrefetchVisible } from "@/components/site/PrefetchVisible"
import { Italiana, Cormorant_Garamond, Jost, Instrument_Serif, Bodoni_Moda, Caveat } from "next/font/google"
import "./globals.css"
import { RowWarm } from "@/components/site/RowWarm"
import { share, SITE_NAME, SITE_URL } from "@/lib/share"
import { OPENING_SCRIPT } from "@/lib/opening"

const HOLD_SCRIPT = `(function(){var d=document.documentElement;d.classList.add("hold","js");document.addEventListener("load",function(e){var t=e.target;if(!t||t.tagName!=="IMG")return;if(t.parentNode&&t.parentNode.hasAttribute&&t.parentNode.hasAttribute("data-ph")&&t.animate)t.animate([{opacity:0},{opacity:1}],{duration:500,easing:"ease-out"});if(t.getAnimations)t.getAnimations().forEach(function(a){if(a.animationName==="wl-photo-open")a.play()})},true);function go(){d.classList.remove("hold")}try{new PerformanceObserver(function(l){if(l.getEntries().some(function(e){return e.name==="first-contentful-paint"}))requestAnimationFrame(go)}).observe({type:"paint",buffered:true})}catch(e){go()}setTimeout(go,1500)})()`

// Posh, free fonts (Google Fonts, SIL Open Font License), self-hosted by next/font
const italiana = Italiana({ subsets: ["latin"], weight: "400", variable: "--font-italiana", display: "swap" })
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["italic", "normal"], variable: "--font-cormorant", display: "swap", preload: false }) // accent only: titles (Italiana) and body (Jost) come first
// handwriting for the captions on the Wander Bangladesh Polaroids
const caveat = Caveat({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-caveat", display: "swap", preload: false }) // handwriting: never on a first screen
const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-jost", display: "swap" })
// type comparison only (?type=b|c on the preview page): not preloaded, so they cost nothing unless used
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap", preload: false })
const bodoni = Bodoni_Moda({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-bodoni", display: "swap", preload: false })

// favicon.ico, icon.png and apple-icon.png in this folder are the brand logo (scripts/make-icons.mjs)
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  ...share(
    "Wandrly · Private journeys from Dhaka to every horizon",
    "A private travel studio in Dhaka designing safaris, mountain journeys, islands and great cities by hand, with one planner and one clear price in taka.",
  ),
}

export const viewport: Viewport = { themeColor: "#0e0c16" }

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${italiana.variable} ${cormorant.variable} ${jost.variable} ${instrument.variable} ${bodoni.variable} ${caveat.variable}`}>
      <head>
        {/* decides before first paint whether the opening plays (first visit, no reduced motion) */}
        <script dangerouslySetInnerHTML={{ __html: OPENING_SCRIPT }} />
        {/* Chrome holds back the first paint while a page is still loading, so a plain CSS opening
            would play out unseen. Hold it on its first frame (already readable) until the first paint
            is on screen, then let it run. No JavaScript: it just plays. Safety net: 1.5 s. */}
        <script dangerouslySetInnerHTML={{ __html: HOLD_SCRIPT }} />
      </head>
      {/* extensions (password managers, Grammarly, ColorZilla…) add attributes to <body> before React
          starts; without this React reports them as a hydration "Issue" in development */}
      <body suppressHydrationWarning>{children}<BackTracker /><PrefetchVisible /><RowWarm /></body>
    </html>
  )
}

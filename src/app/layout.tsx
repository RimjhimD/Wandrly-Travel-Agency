import type { Metadata, Viewport } from "next"
import { BackTracker } from "@/components/site/BackTracker"
import { Italiana, Cormorant_Garamond, Jost, Instrument_Serif, Bodoni_Moda, Caveat } from "next/font/google"
import "./globals.css"
import { OPENING_SCRIPT } from "@/lib/opening"

// Posh, free fonts (Google Fonts, SIL Open Font License), self-hosted by next/font
const italiana = Italiana({ subsets: ["latin"], weight: "400", variable: "--font-italiana", display: "swap" })
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["italic", "normal"], variable: "--font-cormorant", display: "swap" })
// handwriting for the captions on the Wander Bangladesh Polaroids
const caveat = Caveat({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-caveat", display: "swap", preload: false }) // handwriting: never on a first screen
const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-jost", display: "swap" })
// type comparison only (?type=b|c on the preview page): not preloaded, so they cost nothing unless used
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap", preload: false })
const bodoni = Bodoni_Moda({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-bodoni", display: "swap", preload: false })

export const metadata: Metadata = {
  metadataBase: new URL("http://127.0.0.1:5191"),
  title: "Wandrly · Private journeys from Dhaka to every horizon",
  description: "A private travel studio in Dhaka designing safaris, mountain journeys, islands and great cities by hand, with one planner and one clear price in taka.",
  icons: { icon: "/logo-mark.png" },
}

export const viewport: Viewport = { themeColor: "#0e0c16" }

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${italiana.variable} ${cormorant.variable} ${jost.variable} ${instrument.variable} ${bodoni.variable} ${caveat.variable}`}>
      <head>
        {/* decides before first paint whether the opening plays (first visit, no reduced motion) */}
        <script dangerouslySetInnerHTML={{ __html: OPENING_SCRIPT }} />
      </head>
      {/* extensions (password managers, Grammarly, ColorZilla…) add attributes to <body> before React
          starts; without this React reports them as a hydration "Issue" in development */}
      <body suppressHydrationWarning>{children}<BackTracker /></body>
    </html>
  )
}

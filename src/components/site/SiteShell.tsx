import { Nav } from "@/components/site/Nav"
import { SmoothScroll } from "@/components/site/SmoothScroll"
import { Footer } from "@/components/site/Footer"
import { Overlays } from "@/components/overlay/Overlays"

/** The frame every inner page shares (journal, legal): header, smooth scroll, footer and overlays. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main className="relative z-10 bg-night">{children}</main>
      <Footer />
      <Overlays />
    </>
  )
}

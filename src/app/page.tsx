import { SmoothScroll } from "@/components/site/SmoothScroll"
import { Nav } from "@/components/site/Nav"
import { PaperPlaneFlight } from "@/components/three/PaperPlaneFlight"
import { WanderBangladesh } from "@/components/sections/WanderBangladesh"
import { Footer } from "@/components/site/Footer"
import { Hero } from "@/components/sections/Hero"
import { Intro } from "@/components/sections/Intro"
import { WaysToWander } from "@/components/sections/WaysToWander"
import { WorldGlobe } from "@/components/sections/WorldGlobe"
import { DestinationGallery } from "@/components/sections/DestinationGallery"
import { Journeys } from "@/components/sections/Journeys"
import { WandrlyWay } from "@/components/sections/WandrlyWay"
import { Journal } from "@/components/sections/Journal"
import { Reviews } from "@/components/sections/Reviews"
import { FinalCta } from "@/components/sections/FinalCta"
import { Overlays } from "@/components/overlay/Overlays"
import { Opening } from "@/components/site/Opening"
import { HashLanding } from "@/components/site/HashLanding"

export default function Home() {
  return (
    <>
      {/* first in the document so it covers the very first paint */}
      <Opening />
      <SmoothScroll />
      <HashLanding />
      <Nav home="" />
      <main className="relative z-10 bg-night">
        <Hero />
        <Intro />
        <WaysToWander />
        <WorldGlobe />
        <DestinationGallery />
        <WanderBangladesh />
        <Journeys />
        <WandrlyWay />
        <Journal />
        <Reviews />
        <FinalCta />
      </main>
      <Footer home="" />
      {/* the logo's paper plane flies down the page once the hero has gone, and lands in the footer */}
      <PaperPlaneFlight />
      <Overlays />
    </>
  )
}

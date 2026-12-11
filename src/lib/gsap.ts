"use client"
// One place that registers GSAP plugins (all free: ScrollTrigger, SplitText).
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { useGSAP } from "@gsap/react"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)
  gsap.config({ nullTargetWarn: false }) // sections pick one of several directions; missing optional targets are expected
}

/** true when the visitor asked their device for less motion */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export { gsap, ScrollTrigger, SplitText, useGSAP }

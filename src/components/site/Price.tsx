"use client"
/**
 * Price in taka that counts up briefly when it scrolls into view.
 * - The real price is in the HTML from the start (search engines, slow phones and reduced motion
 *   always see the final figure; with reduced motion it never moves).
 * - Quick (0.8 s), from 85% of the price, in whole ৳5,000 steps, and it always lands on the exact price.
 * - Its width is exactly the final figure (an invisible copy) and the digits are tabular, so nothing shifts.
 */
import { useRef } from "react"
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { takaNum } from "@/lib/price"

const step = (n: number) => takaNum(Math.round(n / 5000) * 5000)

export function Price({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const final = takaNum(value)
  useGSAP(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const o = { v: value * 0.85 }
    gsap.to(o, {
      v: value, duration: 0.8, ease: "power3.out",
      onStart: () => { el.textContent = step(o.v) },
      onUpdate: () => { el.textContent = step(o.v) },
      onComplete: () => { el.textContent = final },
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
    })
  })
  // an invisible copy of the final price holds exactly its width, so the counting digits never move
  // anything and "per person" sits right beside it
  return (
    <span className={["num inline-grid tabular-nums", className].filter(Boolean).join(" ")}>
      <span aria-hidden className="invisible col-start-1 row-start-1">{final}</span>
      <span ref={ref} className="col-start-1 row-start-1">{final}</span>
    </span>
  )
}

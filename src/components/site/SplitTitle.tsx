"use client"
/** Big thin title that rises line by line (GSAP SplitText, masked lines). */
import { useRef, type ElementType, type ReactNode } from "react"
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { cn } from "@/lib/utils"

export function SplitTitle({
  as: Tag = "h2", children, className, delay = 0, onLoad = false,
}: { as?: ElementType; children: ReactNode; className?: string; delay?: number; onLoad?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  useGSAP(() => {
    // a title on the first screen (onLoad) is never held back by an animation: it is simply there
    if (!ref.current || onLoad || prefersReducedMotion()) return
    const split = SplitText.create(ref.current, { type: "lines,words", mask: "lines", linesClass: "line" })
    // keep the gradient on the italic word after it is split
    split.words.forEach((w) => { if ((w as HTMLElement).closest(".glow-word")) (w as HTMLElement).classList.add("glow-word") })
    gsap.from(split.words, {
      yPercent: 110, opacity: 0, rotateX: -40, transformOrigin: "50% 100%",
      duration: 1.4, ease: "expo.out", stagger: 0.06,
      // when the opening sequence plays, the hero title waits for it to finish
      delay: delay + (onLoad && document.documentElement.dataset.opening ? 1.6 : 0),
      scrollTrigger: onLoad ? undefined : { trigger: ref.current, start: "top 85%", once: true },
    })
    return () => split.revert()
  }, { scope: ref })
  return <Tag ref={ref} className={cn("title", className)}>{children}</Tag>
}

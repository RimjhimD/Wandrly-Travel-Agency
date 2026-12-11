"use client"
/**
 * 3D tilt card (Aceternity-style "3D card", written for this site): the card turns toward
 * the mouse in real 3D perspective and a soft light glare follows the pointer.
 * Touch screens and reduced-motion get no tilt.
 */
import { useRef, type ReactNode } from "react"
import { cn } from "@/lib/utils"

export function TiltCard({ children, className, max = 9 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const canTilt = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const move = (e: React.PointerEvent) => {
    const el = ref.current
    if (!el || !canTilt()) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
    el.style.transform = `rotateY(${(x - 0.5) * max * 2}deg) rotateX(${(0.5 - y) * max * 2}deg) translateZ(20px)`
    el.style.setProperty("--gx", `${x * 100}%`)
    el.style.setProperty("--gy", `${y * 100}%`)
    el.style.setProperty("--go", "1")
  }
  const leave = () => {
    const el = ref.current
    if (!el) return
    el.style.transform = ""
    el.style.setProperty("--go", "0")
  }
  return (
    <div className={cn("[perspective:1100px]", className)}>
      <div
        ref={ref}
        onPointerMove={move}
        onPointerLeave={leave}
        className="relative h-full transition-transform duration-500 ease-silk will-change-transform [transform-style:preserve-3d]"
      >
        {children}
        <div aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{ opacity: "var(--go, 0)", background: "radial-gradient(circle at var(--gx,50%) var(--gy,50%), rgba(255,220,180,.28), transparent 55%)" }} />
      </div>
    </div>
  )
}

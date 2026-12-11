"use client"
/**
 * True once an element comes within `margin` of the screen (and stays true). Heavy things such as
 * the 3D globe and the sunset sea start only then, so the first screen loads without them.
 */
import { useEffect, useState, type RefObject } from "react"

export function useNear(ref: RefObject<Element | null>, margin = "200% 0px") {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin, near])
  return near
}

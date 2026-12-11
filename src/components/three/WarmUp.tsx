"use client"
/**
 * Compiles the scene's shaders and draws one frame while the browser is idle, long before the globe
 * is on screen. Without it the first frame (shader compile + upload) landed mid-scroll as a stutter.
 */
import { useEffect } from "react"
import { useThree } from "@react-three/fiber"

export function WarmUp() {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    const run = () => { try { gl.compile(scene, camera); gl.render(scene, camera) } catch {} }
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }
    if (w.requestIdleCallback) { const id = w.requestIdleCallback(run, { timeout: 4000 }); return () => w.cancelIdleCallback?.(id) }
    const t = setTimeout(run, 1500)
    return () => clearTimeout(t)
  }, [gl, scene, camera])
  return null
}

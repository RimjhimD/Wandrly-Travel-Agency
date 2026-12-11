/**
 * three.js r183+ warns that THREE.Clock is deprecated in favour of THREE.Timer. The Clock is not ours:
 * React Three Fiber 9 (the current stable release) creates one inside every <Canvas> for `state.clock`.
 * Until Fiber moves to Timer, this hides that one known message through three's own documented hook
 * (setConsoleFunction); every other three.js message still reaches the console unchanged.
 */
import { setConsoleFunction } from "three"

setConsoleFunction((type: string, message: string, ...params: unknown[]) => {
  if (typeof message === "string" && message.startsWith("THREE.Clock: This module has been deprecated")) return
  const out = (console as unknown as Record<string, (...a: unknown[]) => void>)[type] ?? console.log
  out(message, ...params)
})

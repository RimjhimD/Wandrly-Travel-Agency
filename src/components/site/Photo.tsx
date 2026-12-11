/**
 * next/image with no empty box: while a photo loads, its place shows the photo's own average colour
 * (src/data/tones.ts), and the photo fades in when it arrives (the load listener in layout.tsx).
 * Works in server and client components (no hooks).
 * Top photos that carry their own blurred copy (placeholder) are passed straight through.
 */
import Image, { type ImageProps } from "next/image"
import { toneOf } from "@/data/tones"
import { cn } from "@/lib/utils"

const FALLBACK = "#2a2540"

export default function Photo(props: ImageProps) {
  const src = typeof props.src === "string" ? props.src : ""
  if (props.placeholder && props.placeholder !== "empty") return <Image {...props} alt={props.alt} />
  const tone = toneOf(src)
  if (!props.fill) return <Image {...props} alt={props.alt} style={tone ? { backgroundColor: tone, ...props.style } : props.style} />
  // a fill photo sits in its own layer that carries the colour; any opacity-* class moves to the
  // layer so a see-through photo still shows what is behind it, not the colour
  const cls = (props.className ?? "").split(/\s+/)
  const fade = cls.filter((c) => /^opacity-/.test(c))
  return (
    <span data-ph className={cn("absolute inset-0 block", fade)} style={{ backgroundColor: tone ?? FALLBACK }}>
      <Image {...props} alt={props.alt} className={cls.filter((c) => !/^opacity-/.test(c)).join(" ")} />
    </span>
  )
}

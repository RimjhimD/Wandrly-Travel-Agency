import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Teach tailwind-merge our design-token font sizes, so `text-h2` (size) and
// `text-sand` (colour) are not treated as the same thing and dropped.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["mega", "h1", "h2", "h3", "lead", "label"] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

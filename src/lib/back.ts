/**
 * BACK means "one level up", never "the last page I was on":
 *   a story -> the journal list · the journal list -> home at the Journal section
 *   a trip -> All trips · All trips -> home at Signature journeys · a legal page -> home
 * The top and bottom Back on a page go to the same place with the same words.
 * A plain module (not "use client") so server-rendered pages can read it.
 */
export const UP = {
  story: { to: "/journal", label: "Back to all stories" },
  journal: { to: "/#journal", label: "Back to home" },
  trip: { to: "/trips", label: "Back to all trips" },
  trips: { to: "/#journeys", label: "Back to home" },
  legal: { to: "/", label: "Back to home" },
} as const

/** desktop only: the Back floating on the photo, where it has always been */
// 1024–1279: the top bar is taller (ends at 141px), so Back sits lower with clear space below it
export const BACK_FLOAT = "wrap absolute inset-x-0 top-[9.75rem] z-20 hidden lg:block xl:top-[7.75rem]"

/** sessionStorage key: the card to return to when going up to a list */
export const FOCUS_KEY = "wandrly-focus"

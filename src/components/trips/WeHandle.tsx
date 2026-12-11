/**
 * WHAT WE HANDLE — everything Wandrly takes care of, so people see we do the whole trip.
 *  (on the home page the same seven items sit in one row under "How a journey comes together")
 *  <WeHandleLine />      one compact line of the same seven, used on every package page
 */
import { BedDouble, Car, Compass, FileCheck2, MessageCircle, Plane, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

export const HANDLE = [
  { icon: Plane, name: "Flights", line: "Booked from Dhaka on the best route and airline, seats chosen, changes handled." },
  { icon: BedDouble, name: "Hotels & villas", line: "Places we know first-hand, booked with the room or villa you were promised." },
  { icon: FileCheck2, name: "Visa paperwork", line: "Forms, bank letters, appointments and photos, prepared and checked with you." },
  { icon: Car, name: "Airport transfers", line: "Someone with your name at every arrival, and private cars between every stop." },
  { icon: Compass, name: "Guides", line: "Naturalists, historians and hosts who make a place make sense." },
  { icon: ShieldCheck, name: "Travel insurance", line: "Medical and trip cover arranged for every traveller before you fly." },
  { icon: MessageCircle, name: "WhatsApp support, 24/7", line: "Your planner, a message away, from the first idea until you are home." },
]

export function WeHandleLine({ className }: { className?: string }) {
  return (
    <div className={cn("border-y border-cream/10 py-5", className)}>
      <p className="label text-[0.75rem] text-amber">What we take care of</p>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-[0.95rem] text-cream/80">
        {HANDLE.map(({ icon: Icon, name }) => (
          <li key={name} className="flex items-center gap-2"><Icon className="size-4 text-amber" strokeWidth={1.5} aria-hidden />{name}</li>
        ))}
      </ul>
    </div>
  )
}

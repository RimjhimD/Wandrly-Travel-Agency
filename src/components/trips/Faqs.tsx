"use client"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

/** the FAQ list on a package page (shadcn / Base UI accordion, one open at a time) */
export function Faqs({ items }: { items: [string, string][] }) {
  return (
    <Accordion className="mt-6 max-w-3xl">
      {items.map(([q, a]) => (
        <AccordionItem key={q} value={q} className="border-cream/10">
          <AccordionTrigger className="min-h-14 py-4 text-left font-accent text-[1.25rem] italic text-cream hover:no-underline md:text-[1.35rem]">{q}</AccordionTrigger>
          <AccordionContent><p className="pb-5 leading-relaxed text-cream/75">{a}</p></AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

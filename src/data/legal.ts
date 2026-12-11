// The three legal pages linked from the footer. Written as a clear starting template for a small
// travel studio; the agency should have them reviewed before the site goes live.
export type LegalDoc = { slug: string; title: string; intro: string; sections: { h: string; p: string[] }[] }

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    intro: "We ask for very little, and we use it only to plan your journey and to stay in touch when you want us to.",
    sections: [
      { h: "What we collect", p: ["When you plan a trip with us we ask for your name, how to reach you (WhatsApp, phone or email), when you would like to travel, who is coming, and what kind of journey you have in mind. If you subscribe to our letters we keep your email address.", "When a journey is booked we will also need passport details and any health or dietary notes that matter for your trip. We ask for these only at that stage, and only what airlines, hotels and embassies require."] },
      { h: "How we use it", p: ["To design and price your journey, to book it with the airlines, hotels and partners who make it happen, to send you your travel documents, and to look after you while you travel.", "If you subscribe, to send our monthly letter. Every letter has a one-click way to stop."] },
      { h: "Who we share it with", p: ["Only the partners your journey needs (airlines, hotels, ground teams, insurers and, for visas, the relevant embassy), and only the details each one needs. We never sell your information."] },
      { h: "How long we keep it", p: ["We keep booking records for as long as the law in Bangladesh requires for accounting, and other details for as long as you are travelling with us. You can ask us to delete anything we are not required to keep."] },
      { h: "Your choices", p: ["You can ask what we hold about you, ask us to correct it, or ask us to delete it, at any time, by WhatsApp or email."] },
    ],
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    intro: "The short version: one clear price, confirmed in writing, and honest terms before you pay anything.",
    sections: [
      { h: "Prices", p: ["Prices on this site are guides: per person, twin sharing, travelling from Dhaka. Your planner sends you an exact price in taka for your dates. A price is only final once we confirm it in writing, because flight and hotel prices can change until they are booked."] },
      { h: "Booking and payment", p: ["Your journey is booked once you accept the written proposal and pay the deposit stated on it. The balance is due on the date shown on your proposal, usually a few weeks before you travel."] },
      { h: "Visas and documents", p: ["We prepare your visa file with you and guide you through each step, but every visa is decided by the embassy concerned, and approval can never be guaranteed. Your passport should be valid for at least six months after you return."] },
      { h: "Changes and cancellations", p: ["Cancellation terms depend on the airlines and hotels in your journey, so we share them in writing with your proposal, before you pay. If you need to change your plans, tell us as early as you can and we will do our best to keep the cost low."] },
      { h: "Travel insurance", p: ["We strongly recommend travel insurance that covers medical care and cancellation, and we can arrange it for you."] },
    ],
  },
  {
    slug: "cookies",
    title: "Cookie Policy",
    intro: "This site keeps only what it needs to work, and nothing that follows you around the web.",
    sections: [
      { h: "What this site stores", p: ["A note that you have already seen the short opening animation in this visit, so it does not play again on every page.", "The answers you type into the trip planner, kept on your own device so you do not lose them if you close the page by mistake."] },
      { h: "What it does not do", p: ["There are no advertising cookies and no tracking across other sites. Videos and photos are served from our own site."] },
      { h: "Your choices", p: ["You can clear this storage at any time in your browser settings. The site will still work; the opening will simply play once more."] },
    ],
  },
]

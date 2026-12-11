// The live line under the "flight from Dhaka" globe: where the plane lands, how long it takes
// from Dhaka (typical total journey time, usually with one connection), and the short best season.
// Times are rounded guides, not a timetable.
export const FLIGHTS: Record<string, { to: string; hours: string; best: string }> = {
  kenya: { to: "Nairobi", hours: "about 9 hours", best: "July to October" },
  tanzania: { to: "Kilimanjaro", hours: "about 11 hours", best: "June to October" },
  botswana: { to: "Maun", hours: "about 17 hours", best: "May to October" },
  "south-africa": { to: "Cape Town", hours: "about 15 hours", best: "October to April" },
  egypt: { to: "Cairo", hours: "about 9 hours", best: "October to April" },
  morocco: { to: "Marrakech", hours: "about 14 hours", best: "March to May, and autumn" },
  turkiye: { to: "Istanbul", hours: "about 8 hours", best: "April to June, and autumn" },
  switzerland: { to: "Zurich", hours: "about 13 hours", best: "June to September" },
  italy: { to: "Naples", hours: "about 13 hours", best: "May, June and September" },
  greece: { to: "Santorini", hours: "about 13 hours", best: "May to October" },
  france: { to: "Paris", hours: "about 13 hours", best: "April to June, and autumn" },
  iceland: { to: "Reykjavík", hours: "about 17 hours", best: "June to August, or winter for the lights" },
  nepal: { to: "Kathmandu", hours: "about 1½ hours", best: "October to November" },
  japan: { to: "Osaka for Kyoto", hours: "about 10 hours", best: "spring and November" },
  "south-korea": { to: "Seoul", hours: "about 9 hours", best: "April to May, and October" },
  thailand: { to: "Bangkok", hours: "about 2½ hours, direct", best: "November to March" },
  bali: { to: "Denpasar", hours: "about 8 hours", best: "April to October" },
  maldives: { to: "Malé", hours: "about 4 hours", best: "November to April" },
  "sri-lanka": { to: "Colombo", hours: "about 3 hours", best: "December to April" },
  uae: { to: "Dubai", hours: "about 5½ hours", best: "November to March" },
  peru: { to: "Lima", hours: "about 28 hours", best: "May to September" },
}

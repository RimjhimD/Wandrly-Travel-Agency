/** One way to show money across the site: Bangladeshi grouping, e.g. ৳9,50,000. */
export const takaNum = (n: number) => new Intl.NumberFormat("en-IN").format(n)
export const taka = (n: number) => "৳" + takaNum(n)
/** what a "from" price includes, shown wherever a price appears */
export const PRICE_NOTE = "Per person, twin sharing, including return flights from Dhaka. Your exact price is confirmed in writing before you pay."

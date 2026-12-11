// Shared by the <head> script (server) and the Opening component (client).
export const OPENING_KEY = "wandrly-opened"

/**
 * Runs in <head> before first paint. Kept tiny and dependency-free.
 * Home page only. Shows the opening once per browser session (sessionStorage, marked the moment it
 * starts, so leaving early never replays it), never with reduced motion.
 *   ?intro=replay  play the live opening again now      ?intro=off  never
 *   ?intro=j|a|b|c a specific opening (j = The journey, the live one; a/b/c = the earlier ideas)
 */
/** the opening's three photos, fetched early (only when the opening plays) so they are ready by ~1 s */
export const OPENING_PHOTOS = ["kenya-elephant.jpg", "kyoto-pagoda.jpg", "santorini-oia.jpg"].map((f) => `/_next/image?url=${encodeURIComponent("/images/world/" + f)}&w=1080&q=55`)

export const OPENING_SCRIPT = `(function(){function P(){${JSON.stringify(OPENING_PHOTOS)}.forEach(function(h){var l=document.createElement('link');l.rel='preload';l.as='image';l.href=h;l.fetchPriority='low';document.head.appendChild(l)})}try{var s=new URLSearchParams(location.search),d=document.documentElement,t=s.get('type');if(t&&/^[abc]$/.test(t))d.dataset.type=t;if(location.pathname!=='/')return;if(/^#[a-z-]+$/.test(location.hash))return;var q=s.get('intro');if(q==='off')return;if(q&&/^[jabc]$/.test(q)){d.dataset.opening=q;if(q==='j')P();return}if(q==='replay'){d.dataset.opening='j';sessionStorage.setItem('${OPENING_KEY}','1');P();return}if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('${OPENING_KEY}')){d.dataset.opening='j';sessionStorage.setItem('${OPENING_KEY}','1');P()}}catch(e){}})()`

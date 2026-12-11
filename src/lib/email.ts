/** Friendly email checking, shared by the newsletter and the planner. */
const TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmal.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com", "gamil.com": "gmail.com",
  "yahoo.co": "yahoo.com", "yaho.com": "yahoo.com", "yahoo.con": "yahoo.com", "hotmial.com": "hotmail.com", "hotmail.co": "hotmail.com", "hotmai.com": "hotmail.com",
  "outlok.com": "outlook.com", "outlook.co": "outlook.com", "icloud.co": "icloud.com",
}
const RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/

export type EmailCheck = { ok: true; email: string } | { ok: false; message: string; suggestion?: string }

export function checkEmail(raw: string): EmailCheck {
  const v = raw.trim()
  if (!v) return { ok: false, message: "Please add your email address." }
  if (!v.includes("@")) return { ok: false, message: "That doesn't look like an email yet. It needs an @, like name@example.com." }
  const [local, domain = ""] = v.split(/@(?=[^@]*$)/)
  if (!local) return { ok: false, message: "Please add the part before the @." }
  if (!domain.includes(".")) return { ok: false, message: "Please finish the address after the @, like gmail.com." }
  if (v.includes("..") || /\s/.test(v) || !RE.test(v)) return { ok: false, message: "Please check the email address; something in it isn't quite right." }
  const fix = TYPOS[domain.toLowerCase()]
  if (fix) return { ok: false, message: `Did you mean ${local}@${fix}?`, suggestion: `${local}@${fix}` }
  return { ok: true, email: v }
}

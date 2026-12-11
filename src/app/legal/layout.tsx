import { SiteShell } from "@/components/site/SiteShell"

export default function LegalLayout({ children }: LayoutProps<"/legal">) {
  return <SiteShell>{children}</SiteShell>
}

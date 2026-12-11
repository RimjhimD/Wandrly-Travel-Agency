import { SiteShell } from "@/components/site/SiteShell"

export default function JournalLayout({ children }: LayoutProps<"/journal">) {
  return <SiteShell>{children}</SiteShell>
}

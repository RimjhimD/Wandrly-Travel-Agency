import { SiteShell } from "@/components/site/SiteShell"

export default function TripsLayout({ children }: LayoutProps<"/trips">) {
  return <SiteShell>{children}</SiteShell>
}

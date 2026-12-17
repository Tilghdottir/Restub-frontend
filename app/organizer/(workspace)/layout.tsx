import type { ReactNode } from "react"
import { redirect } from "next/navigation"
import OrganizerRouteGate from "../../../components/organizer/OrganizerRouteGate"
import { requireAuthenticatedUser } from "../../../lib/auth/server"

export default async function OrganizerLayout({
  children,
}: {
  children: ReactNode
}) {
  const user = await requireAuthenticatedUser("/organizer/login")
  if (user.userType === "event_staff") redirect("/event-staff")

  return <OrganizerRouteGate>{children}</OrganizerRouteGate>
}

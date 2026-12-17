import type { ReactNode } from "react"
import { redirect } from "next/navigation"
import { requireAuthenticatedUser } from "../../lib/auth/server"

export default async function AccountLayout({
  children,
}: {
  children: ReactNode
}) {
  const user = await requireAuthenticatedUser()
  if (user.userType === "event_staff") redirect("/event-staff")
  return children
}

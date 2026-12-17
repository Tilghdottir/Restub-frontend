"use client"

import type { ReactNode } from "react"
import { Building2, CalendarDays, Users, Wallet } from "lucide-react"
import { useAuth } from "../../lib/auth/useAuth"
import { useGetOrganizerProfileQuery } from "../../lib/organizers/rtk"
import WorkspaceShell, { type WorkspaceNavGroup } from "../layout/WorkspaceShell"
import WorkspaceContextSwitcher from "./WorkspaceContextSwitcher"

export default function OrganizerPageShell({
  eyebrow,
  title,
  headerAction,
  children,
}: {
  eyebrow: string
  title: string
  headerAction?: ReactNode
  children: ReactNode
}) {
  const { user } = useAuth()
  const activeMembership = user?.organizerMemberships.find(
    (membership) =>
      membership.organizerProfileId === user.activeOrganizerProfileId,
  )
  const { data: profile } = useGetOrganizerProfileQuery()

  const workspaceItems: WorkspaceNavGroup["items"] = [
    {
      href: "/organizer",
      label: "Application status",
      icon: Building2,
      matchExact: true,
    },
  ]

  if (profile?.status === "approved") {
    workspaceItems.push(
      { href: "/organizer/events", label: "Your events", icon: CalendarDays },
      { href: "/organizer/payouts", label: "Payouts", icon: Wallet },
    )
    if (activeMembership?.role === "owner") {
      workspaceItems.push({
        href: "/organizer/members",
        label: "Team members",
        icon: Users,
      })
    }
  }

  return (
    <WorkspaceShell
      mode="organizer"
      modeLabel="Organizer"
      eyebrow={eyebrow}
      title={title}
      headerAction={headerAction}
      navGroups={[{ label: "Workspace", items: workspaceItems }]}
      modeSwitch={{ label: "Customer account", href: "/account" }}
      sidebarSlot={<WorkspaceContextSwitcher />}
    >
      {children}
    </WorkspaceShell>
  )
}

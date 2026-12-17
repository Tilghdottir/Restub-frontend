"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "../../lib/auth/useAuth"
import { useSignOut } from "../../lib/auth/useSignOut"
import { useGetOrganizerProfileQuery } from "../../lib/organizers/rtk"
import BrandLogo from "../ui/BrandLogo"
import WorkspaceContextSwitcher from "./WorkspaceContextSwitcher"

const links = [{ href: "/organizer", label: "Application status" }]

export default function OrganizerSidebar() {
  const pathname = usePathname()
  const { user } = useAuth()
  const activeMembership = user?.organizerMemberships.find(
    (membership) =>
      membership.organizerProfileId === user.activeOrganizerProfileId,
  )
  const { data: profile } = useGetOrganizerProfileQuery()
  const { signOut, isSigningOut } = useSignOut("/")

  const workspaceLinks =
    profile?.status === "approved"
      ? [
          ...links,
          { href: "/organizer/events", label: "Your events" },
          { href: "/organizer/payouts", label: "Payouts" },
        ]
      : [...links]
  if (activeMembership?.role === "owner" && profile?.status === "approved") {
    workspaceLinks.push({ href: "/organizer/members", label: "Team members" })
  }

  const renderLinks = () =>
    workspaceLinks.map((link) => {
      const active =
        link.href === "/organizer"
          ? pathname === "/organizer"
          : pathname === link.href || pathname.startsWith(`${link.href}/`)
      return (
        <Link
          key={link.href}
          href={link.href}
          aria-current={active ? "page" : undefined}
          className={`block rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
            active
              ? "bg-ink text-stage-ink font-semibold"
              : "text-ink-secondary hover:bg-subtle hover:text-ink"
          }`}
        >
          {link.label}
        </Link>
      )
    })

  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 items-center border-b border-border px-5">
          <BrandLogo height={24} />
        </div>
        <div className="px-4 py-5">
          <p className="px-2 font-mono-data text-[10px] font-semibold tracking-widest text-ink-muted uppercase">
            Organizer workspace
          </p>
          <WorkspaceContextSwitcher className="mt-3 px-2" />
          <nav aria-label="Organizer navigation" className="mt-4 space-y-1">
            {renderLinks()}
          </nav>
        </div>
        <div className="mt-auto border-t border-border px-4 py-4">
          <p className="truncate px-2 text-sm font-semibold text-ink">
            {user?.name || "Account"}
          </p>
          <p className="truncate px-2 text-xs text-ink-muted">
            {user?.email || "Signed-in account"}
          </p>
          <button
            type="button"
            disabled={isSigningOut}
            onClick={() => void signOut()}
            className="mt-2 w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-danger hover:bg-danger-soft disabled:opacity-60"
          >
            {isSigningOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </aside>

      <div className="border-b border-border bg-card lg:hidden">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <BrandLogo height={24} />
        </div>
        <nav
          aria-label="Organizer navigation"
          className="flex gap-2 overflow-x-auto px-4 pb-3 sm:px-6"
        >
          <WorkspaceContextSwitcher />
          {workspaceLinks.map((link) => {
            const active =
              link.href === "/organizer"
                ? pathname === "/organizer"
                : pathname === link.href || pathname.startsWith(`${link.href}/`)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-xl px-3 py-2 text-xs font-medium ${
                  active
                    ? "bg-ink text-stage-ink"
                    : "bg-subtle text-ink-secondary"
                }`}
              >
                {link.label}
              </Link>
            )
          })}
          <button
            type="button"
            disabled={isSigningOut}
            onClick={() => void signOut()}
            className="shrink-0 rounded-xl bg-danger-soft px-3 py-2 text-xs font-medium text-danger disabled:opacity-60"
          >
            {isSigningOut ? "Signing out…" : "Sign out"}
          </button>
        </nav>
      </div>
    </>
  )
}

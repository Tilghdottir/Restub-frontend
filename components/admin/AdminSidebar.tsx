"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import {
  Building2,
  CalendarCog,
  ClockAlert,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Scale,
  ShieldCheck,
  TicketCheck,
  X,
  type LucideIcon,
} from "lucide-react"
import type { StaffPermission } from "../../lib/auth/types"
import { useAuth } from "../../lib/auth/useAuth"
import { useSignOut } from "../../lib/auth/useSignOut"
import Badge from "../ui/Badge"
import BrandLogo from "../ui/BrandLogo"

type AdminLink = {
  href: string
  label: string
  permission: StaffPermission
  icon: LucideIcon
}

const adminLinks: AdminLink[] = [
  {
    href: "/admin",
    label: "Overview",
    permission: "platform:read",
    icon: LayoutDashboard,
  },
  {
    href: "/admin/tickets",
    label: "Ticket verification",
    permission: "tickets:review",
    icon: TicketCheck,
  },
  {
    href: "/admin/events",
    label: "Event catalog",
    permission: "events:manage",
    icon: CalendarCog,
  },
  {
    href: "/admin/organizers",
    label: "Organizer review",
    permission: "events:manage",
    icon: Building2,
  },
  {
    href: "/admin/checkouts",
    label: "Expired checkouts",
    permission: "orders:resolve",
    icon: ClockAlert,
  },
  {
    href: "/admin/disputes",
    label: "Disputes",
    permission: "disputes:resolve",
    icon: Scale,
  },
  {
    href: "/admin/kyc",
    label: "KYC reviews",
    permission: "kyc:review",
    icon: ShieldCheck,
  },
]

function isLinkActive(pathname: string, href: string): boolean {
  return href === "/admin"
    ? pathname === "/admin"
    : pathname === href || pathname.startsWith(`${href}/`)
}

export default function AdminSidebar() {
  const pathname = usePathname()
  const { user, hasPermission } = useAuth()
  const { signOut, isSigningOut } = useSignOut("/admin/login")
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    setDrawerOpen(false)
  }, [pathname])

  const links = adminLinks.filter((link) => hasPermission(link.permission))
  const initial = (user?.name || user?.email || "A").slice(0, 1).toUpperCase()

  const renderLinks = (onNavigate?: () => void) => (
    <ul className="space-y-1">
      {links.map((link) => {
        const active = isLinkActive(pathname, link.href)
        const Icon = link.icon
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={[
                "flex min-h-10 items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
                active
                  ? "bg-ink font-semibold text-stage-ink"
                  : "font-medium text-ink-secondary hover:bg-subtle hover:text-ink",
              ].join(" ")}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{link.label}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur-md lg:hidden">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandLogo height={24} />
            <Badge variant="danger" mono className="uppercase">
              Admin
            </Badge>
          </div>
          <button
            type="button"
            aria-expanded={drawerOpen}
            aria-controls="admin-mobile-drawer"
            aria-label={drawerOpen ? "Close admin menu" : "Open admin menu"}
            onClick={() => setDrawerOpen((open) => !open)}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-ink hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            {drawerOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <MenuIcon className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {drawerOpen ? (
          <div
            id="admin-mobile-drawer"
            className="max-h-[82dvh] overflow-y-auto border-t border-border bg-card px-4 py-4 sm:px-6"
          >
            <p className="px-3 font-mono-data text-[10px] font-semibold tracking-widest text-ink-muted uppercase">
              Operations Console
            </p>
            <nav aria-label="Admin mobile navigation" className="mt-2">
              {renderLinks(() => setDrawerOpen(false))}
            </nav>
            <div className="mt-5 border-t border-border pt-4">
              <div className="mb-3 flex items-center gap-3 px-2">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-stage font-display text-xs font-bold text-lime">
                  {initial}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {user?.name || "Admin"}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {user?.email || "Signed-in account"}
                  </p>
                  {user?.staffRoles.length ? (
                    <p className="truncate font-mono-data text-[11px] text-ink-muted">
                      {user.staffRoles.join(" · ")}
                    </p>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                disabled={isSigningOut}
                onClick={() => void signOut()}
                className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-semibold text-danger hover:bg-danger-soft disabled:opacity-60"
              >
                <LogOut className="size-4 shrink-0" aria-hidden="true" />
                <span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
              </button>
            </div>
          </div>
        ) : null}
      </header>

      <aside className="hidden border-r border-border bg-card lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:flex lg:w-64 lg:flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border px-5">
          <BrandLogo height={24} />
          <Badge variant="danger" mono className="uppercase">
            Admin
          </Badge>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 font-mono-data text-[10px] font-semibold tracking-widest text-ink-muted uppercase">
            Operations Console
          </p>
          <nav aria-label="Admin navigation" className="mt-2">
            {renderLinks()}
          </nav>
        </div>
        <div className="shrink-0 border-t border-border p-4">
          <div className="flex items-center gap-3 px-1">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-stage font-display text-sm font-bold text-lime">
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">
                {user?.name || "Admin"}
              </p>
              <p className="truncate text-xs text-ink-muted">
                {user?.email || "Signed-in account"}
              </p>
              {user?.staffRoles.length ? (
                <p className="mt-0.5 truncate font-mono-data text-[10px] text-ink-muted uppercase">
                  {user.staffRoles.join(" · ")}
                </p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            disabled={isSigningOut}
            onClick={() => void signOut()}
            className="mt-3 flex min-h-10 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-danger transition-colors hover:bg-danger-soft disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            <span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
          </button>
        </div>
      </aside>
    </>
  )
}

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import {
  ArrowLeftRight,
  ExternalLink,
  LogOut,
  Menu as MenuIcon,
  X,
  type LucideIcon,
} from "lucide-react"
import BrandLogo from "../ui/BrandLogo"
import { useAuth } from "../../lib/auth/useAuth"
import { useSignOut } from "../../lib/auth/useSignOut"

export type WorkspaceMode = "buyer" | "seller" | "organizer" | "admin"

export type WorkspaceNavItem = {
  href: string
  label: string
  icon?: LucideIcon
  matchExact?: boolean
}

export type WorkspaceNavGroup = {
  label: string
  items: WorkspaceNavItem[]
}

const MODE_BADGE_CLASSES: Record<WorkspaceMode, string> = {
  buyer: "border-violet/20 bg-violet-soft text-violet",
  seller: "border-stage-border bg-stage text-lime",
  organizer: "border-ink bg-ink text-stage-ink",
  admin: "border-danger-border bg-danger-soft text-danger",
}

function isLinkActive(
  pathname: string,
  item: WorkspaceNavItem,
): boolean {
  const targetPath = item.href.split("?")[0]
  if (item.matchExact) {
    return pathname === targetPath
  }
  return pathname === targetPath || pathname.startsWith(`${targetPath}/`)
}

export default function WorkspaceShell({
  mode,
  modeLabel,
  eyebrow,
  title,
  headerAction,
  navGroups,
  modeSwitch,
  sidebarSlot,
  topSlot,
  signOutRedirect = "/",
  maxWidthClass = "max-w-5xl",
  children,
}: {
  mode: WorkspaceMode
  modeLabel: string
  eyebrow: string
  title: string
  headerAction?: ReactNode
  navGroups: WorkspaceNavGroup[]
  modeSwitch?: { label: string; href: string }
  sidebarSlot?: ReactNode
  topSlot?: ReactNode
  signOutRedirect?: string
  maxWidthClass?: string
  children: ReactNode
}) {
  const pathname = usePathname()
  const { user } = useAuth()
  const { signOut, isSigningOut } = useSignOut(signOutRedirect)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    setDrawerOpen(false)
  }, [pathname])

  const initial = (user?.name || user?.email || "A").slice(0, 1).toUpperCase()
  const activeItemClass =
    mode === "seller"
      ? "bg-stage text-lime font-semibold"
      : "bg-ink text-stage-ink font-semibold"

  const renderNavGroups = (onNavigate?: () => void) => (
    <div className="space-y-6">
      {navGroups.map((group) => (
        <div key={group.label}>
          <p className="px-3 font-mono-data text-[10px] font-semibold tracking-widest text-ink-muted uppercase">
            {group.label}
          </p>
          <ul className="mt-2 space-y-1">
            {group.items.map((item) => {
              const active = isLinkActive(pathname, item)
              const Icon = item.icon
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "flex min-h-10 items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
                      active
                        ? activeItemClass
                        : "font-medium text-ink-secondary hover:bg-subtle hover:text-ink",
                    ].join(" ")}
                  >
                    {Icon ? (
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                    ) : null}
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}

      {(modeSwitch || mode !== "admin") && (
        <div className="space-y-1 border-t border-border pt-4">
          <p className="px-3 font-mono-data text-[10px] font-semibold tracking-widest text-ink-muted uppercase">
            Quick Links
          </p>
          {modeSwitch ? (
            <Link
              href={modeSwitch.href}
              onClick={onNavigate}
              className="mt-2 flex min-h-10 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            >
              <ArrowLeftRight className="size-4 shrink-0" aria-hidden="true" />
              <span>{modeSwitch.label}</span>
            </Link>
          ) : null}
          <Link
            href="/"
            onClick={onNavigate}
            className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
            <span>Marketplace</span>
          </Link>
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="hidden border-r border-border bg-card lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:flex lg:w-64 lg:flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border px-5">
          <BrandLogo height={24} />
          <span
            className={`rounded-full border px-2 py-0.5 font-mono-data text-[10px] font-semibold uppercase ${MODE_BADGE_CLASSES[mode]}`}
          >
            {modeLabel}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          {sidebarSlot ? <div className="mb-5 px-2">{sidebarSlot}</div> : null}
          <nav aria-label={`${modeLabel} navigation`}>
            {renderNavGroups()}
          </nav>
        </div>

        <div className="shrink-0 border-t border-border p-4">
          <div className="flex items-center gap-3 px-1">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-stage font-display text-sm font-bold text-lime">
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">
                {user?.name || "Account"}
              </p>
              <p className="truncate text-xs text-ink-muted">
                {user?.email || "Signed-in account"}
              </p>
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

      <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur-md lg:hidden">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandLogo height={24} />
            <span
              className={`rounded-full border px-2 py-0.5 font-mono-data text-[10px] font-semibold uppercase ${MODE_BADGE_CLASSES[mode]}`}
            >
              {modeLabel}
            </span>
          </div>
          <button
            type="button"
            aria-expanded={drawerOpen}
            aria-controls="workspace-mobile-drawer"
            aria-label={drawerOpen ? "Close workspace menu" : "Open workspace menu"}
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
            id="workspace-mobile-drawer"
            className="max-h-[82dvh] overflow-y-auto border-t border-border bg-card px-4 py-4 sm:px-6"
          >
            {sidebarSlot ? <div className="mb-4">{sidebarSlot}</div> : null}
            <nav aria-label={`${modeLabel} mobile navigation`}>
              {renderNavGroups(() => setDrawerOpen(false))}
            </nav>
            <div className="mt-5 border-t border-border pt-4">
              <div className="mb-3 flex items-center gap-3 px-2">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-stage font-display text-xs font-bold text-lime">
                  {initial}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {user?.name || "Account"}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {user?.email || "Signed-in account"}
                  </p>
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

      <div className="lg:pl-64">
        <div className={`mx-auto ${maxWidthClass} px-4 py-6 sm:px-6 sm:py-8`}>
          {topSlot ? <div className="mb-6">{topSlot}</div> : null}
          <main>
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
                  {eyebrow}
                </p>
                <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {title}
                </h1>
              </div>
              {headerAction}
            </div>
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}

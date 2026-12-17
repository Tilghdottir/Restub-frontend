"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Menu as MenuIcon, Plus, X } from "lucide-react"
import BrandLogo from "./BrandLogo"
import { buttonStyles } from "./Button"
import { useLogoutMutation } from "../../lib/auth/rtk"
import { useAuth } from "../../lib/auth/useAuth"
import AccountMenu from "./Menu"
import WorkspaceContextSwitcher from "../organizer/WorkspaceContextSwitcher"

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { isAuthenticated, user } = useAuth()
  const [logout] = useLogoutMutation()

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  const handleSignOut = async () => {
    try {
      await logout().unwrap()
    } catch (error) {
      console.error("Sign-out request failed.", error)
    } finally {
      window.localStorage.removeItem("restub_email")
      setMenuOpen(false)
      router.push("/")
      router.refresh()
    }
  }

  const isEventStaff = user?.userType === "event_staff"
  const canSell = !isAuthenticated || !isEventStaff

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  const desktopNavLink = (href: string) => {
    const active = isActive(href)
    return [
      "inline-flex items-center rounded-lg px-3 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
      active
        ? "bg-subtle font-semibold text-ink underline decoration-violet decoration-2 underline-offset-4"
        : "font-medium text-ink-secondary hover:bg-subtle/60 hover:text-ink",
    ].join(" ")
  }

  const mobileNavLink = (href: string) => {
    const active = isActive(href)
    return [
      "flex min-h-11 items-center rounded-xl px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
      active
        ? "bg-subtle font-semibold text-ink border-l-2 border-violet"
        : "font-medium text-ink-secondary hover:bg-subtle hover:text-ink",
    ].join(" ")
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <BrandLogo height={28} />

        <nav
          aria-label="Primary"
          className="ml-auto hidden items-center gap-1.5 md:flex"
        >
          <Link
            href="/"
            aria-current={isActive("/") ? "page" : undefined}
            className={desktopNavLink("/")}
          >
            Browse
          </Link>
          <Link
            href="/events"
            aria-current={isActive("/events") ? "page" : undefined}
            className={desktopNavLink("/events")}
          >
            Events
          </Link>
          {canSell ? (
            <Link
              href="/sell"
              aria-current={isActive("/sell") ? "page" : undefined}
              className={desktopNavLink("/sell")}
            >
              Sell tickets
            </Link>
          ) : null}

          {isAuthenticated ? (
            <div className="ml-2">
              <AccountMenu
                onSignOut={handleSignOut}
                isEventStaff={isEventStaff}
              />
            </div>
          ) : (
            <div className="ml-2 flex items-center gap-2">
              <Link
                href="/login"
                aria-current={isActive("/login") ? "page" : undefined}
                className={buttonStyles({ variant: "ghost", size: "sm" })}
              >
                Sign In
              </Link>
              <Link
                href="/register"
                aria-current={isActive("/register") ? "page" : undefined}
                className={buttonStyles({ variant: "primary", size: "sm" })}
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-site-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="ml-auto inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-ink hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet md:hidden"
        >
          {menuOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <MenuIcon className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {menuOpen ? (
        <div
          id="mobile-site-menu"
          className="max-h-[82dvh] overflow-y-auto border-t border-border bg-card px-4 py-4 md:hidden sm:px-6"
        >
          <nav aria-label="Mobile primary" className="space-y-4">
            <div className="space-y-1">
              <p className="px-3 text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                Explore
              </p>
              <Link
                href="/"
                aria-current={isActive("/") ? "page" : undefined}
                className={mobileNavLink("/")}
                onClick={() => setMenuOpen(false)}
              >
                Browse resale
              </Link>
              <Link
                href="/events"
                aria-current={isActive("/events") ? "page" : undefined}
                className={mobileNavLink("/events")}
                onClick={() => setMenuOpen(false)}
              >
                Events
              </Link>
              {canSell ? (
                <Link
                  href="/sell"
                  aria-current={isActive("/sell") ? "page" : undefined}
                  className={mobileNavLink("/sell")}
                  onClick={() => setMenuOpen(false)}
                >
                  <Plus className="mr-2 size-4" aria-hidden="true" />
                  Sell tickets
                </Link>
              ) : null}
            </div>

            {isAuthenticated ? (
              isEventStaff ? (
                <div className="space-y-1 border-t border-border pt-3">
                  <Link
                    href="/event-staff"
                    aria-current={isActive("/event-staff") ? "page" : undefined}
                    className={mobileNavLink("/event-staff")}
                    onClick={() => setMenuOpen(false)}
                  >
                    Event staff access
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm font-medium text-danger hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-1 border-t border-border pt-3">
                    <p className="px-3 text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                      Buying
                    </p>
                    <Link
                      href="/account"
                      aria-current={isActive("/account") ? "page" : undefined}
                      className={mobileNavLink("/account")}
                      onClick={() => setMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/account/tickets"
                      aria-current={
                        isActive("/account/tickets") ? "page" : undefined
                      }
                      className={mobileNavLink("/account/tickets")}
                      onClick={() => setMenuOpen(false)}
                    >
                      My tickets
                    </Link>
                    <Link
                      href="/order"
                      aria-current={isActive("/order") ? "page" : undefined}
                      className={mobileNavLink("/order")}
                      onClick={() => setMenuOpen(false)}
                    >
                      Orders
                    </Link>
                    <Link
                      href="/transaction"
                      aria-current={
                        isActive("/transaction") ? "page" : undefined
                      }
                      className={mobileNavLink("/transaction")}
                      onClick={() => setMenuOpen(false)}
                    >
                      Transactions
                    </Link>
                    <Link
                      href="/refund"
                      aria-current={isActive("/refund") ? "page" : undefined}
                      className={mobileNavLink("/refund")}
                      onClick={() => setMenuOpen(false)}
                    >
                      Help & Refunds
                    </Link>
                  </div>

                  <div className="space-y-1 border-t border-border pt-3">
                    <p className="px-3 text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                      Selling
                    </p>
                    <Link
                      href="/seller"
                      aria-current={isActive("/seller") ? "page" : undefined}
                      className={mobileNavLink("/seller")}
                      onClick={() => setMenuOpen(false)}
                    >
                      Seller hub
                    </Link>
                  </div>

                  {user?.organizerMemberships.length ? (
                    <div className="space-y-2 border-t border-border pt-3">
                      <p className="px-3 text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                        Organizer
                      </p>
                      <Link
                        href="/organizer"
                        aria-current={
                          isActive("/organizer") ? "page" : undefined
                        }
                        className={mobileNavLink("/organizer")}
                        onClick={() => setMenuOpen(false)}
                      >
                        Organizer workspaces
                      </Link>
                      <div className="px-3">
                        <WorkspaceContextSwitcher />
                      </div>
                    </div>
                  ) : null}

                  <div className="border-t border-border pt-3">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm font-semibold text-danger hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                    >
                      Sign Out
                    </button>
                  </div>
                </>
              )
            ) : (
              <div className="grid grid-cols-2 gap-2.5 border-t border-border pt-4">
                <Link
                  href="/login"
                  className={buttonStyles({
                    variant: "secondary",
                    size: "md",
                    fullWidth: true,
                  })}
                  onClick={() => setMenuOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className={buttonStyles({
                    variant: "primary",
                    size: "md",
                    fullWidth: true,
                  })}
                  onClick={() => setMenuOpen(false)}
                >
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  )
}

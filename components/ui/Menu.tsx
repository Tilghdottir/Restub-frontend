"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import {
  Building2,
  Check,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  ShoppingBag,
  Store,
  Ticket,
  User,
} from "lucide-react"
import { useSetOrganizerContextMutation } from "../../lib/auth/rtk"
import { useAuth } from "../../lib/auth/useAuth"
import { getApiErrorMessage } from "../../lib/rtk-api"

type Props = {
  onSignOut: () => void | Promise<void>
  isEventStaff?: boolean
}

export default function AccountMenu({
  onSignOut,
  isEventStaff = false,
}: Props) {
  const [open, setOpen] = useState(false)
  const [switchError, setSwitchError] = useState("")
  const [switchingProfileId, setSwitchingProfileId] = useState<string | null>(
    null,
  )
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const router = useRouter()
  const { user } = useAuth()
  const [setContext, { isLoading: isSwitching }] =
    useSetOrganizerContextMutation()

  useEffect(() => {
    setOpen(false)
    setSwitchError("")
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  const switchWorkspace = async (
    organizerProfileId: string,
    status: string,
  ) => {
    setSwitchError("")
    setSwitchingProfileId(organizerProfileId)
    try {
      await setContext(organizerProfileId).unwrap()
      setOpen(false)
      router.push(status === "approved" ? "/organizer/events" : "/organizer")
      router.refresh()
    } catch (error) {
      setSwitchError(
        getApiErrorMessage(
          error,
          "Unable to switch workspaces. Please try again.",
        ),
      )
    } finally {
      setSwitchingProfileId(null)
    }
  }

  const initial = (user?.name || user?.email || "").slice(0, 1).toUpperCase()
  const memberships = user?.organizerMemberships ?? []

  const itemClass =
    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:bg-subtle focus-visible:text-ink focus-visible:outline-none"

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex h-10 items-center gap-1.5 rounded-full border border-border bg-card pr-2.5 pl-1.5 text-ink transition-colors hover:border-border-strong hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-stage font-display text-xs font-bold text-lime">
          {initial || <User className="size-3.5" aria-hidden="true" />}
        </span>
        <ChevronDown
          className={`size-3.5 text-ink-secondary transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute top-full right-0 z-40 mt-2 w-64 rounded-2xl border border-border bg-card p-2 shadow-xl"
        >
          <div className="border-b border-border px-3 pt-1.5 pb-2.5">
            <p className="truncate text-sm font-semibold text-ink">
              {user?.name || "Signed-in account"}
            </p>
            {user?.email ? (
              <p className="truncate text-xs text-ink-muted">{user.email}</p>
            ) : null}
          </div>

          {isEventStaff ? (
            <div className="py-1.5">
              <Link href="/event-staff" role="menuitem" className={itemClass}>
                <Ticket className="size-4" aria-hidden="true" />
                Event staff access
              </Link>
            </div>
          ) : (
            <div className="space-y-1.5 py-1.5">
              <div>
                <p className="px-3 py-1 font-mono-data text-[10px] font-semibold tracking-widest text-ink-muted uppercase">
                  Buying
                </p>
                <Link href="/account" role="menuitem" className={itemClass}>
                  <LayoutDashboard className="size-4" aria-hidden="true" />
                  Dashboard
                </Link>
                <Link
                  href="/account/tickets"
                  role="menuitem"
                  className={itemClass}
                >
                  <Ticket className="size-4" aria-hidden="true" />
                  My tickets
                </Link>
                <Link href="/order" role="menuitem" className={itemClass}>
                  <ShoppingBag className="size-4" aria-hidden="true" />
                  Orders
                </Link>
              </div>

              <div className="border-t border-border pt-1.5">
                <p className="px-3 py-1 font-mono-data text-[10px] font-semibold tracking-widest text-ink-muted uppercase">
                  Selling
                </p>
                <Link href="/seller" role="menuitem" className={itemClass}>
                  <Store className="size-4" aria-hidden="true" />
                  Seller hub
                </Link>
              </div>

              {memberships.length > 0 ? (
                <div className="border-t border-border pt-1.5">
                  <p className="px-3 py-1 font-mono-data text-[10px] font-semibold tracking-widest text-ink-muted uppercase">
                    Organizer
                  </p>
                  <Link href="/organizer" role="menuitem" className={itemClass}>
                    <Building2 className="size-4" aria-hidden="true" />
                    Organizer workspaces
                  </Link>
                  {memberships.map((membership) => {
                    const isActiveWorkspace =
                      membership.organizerProfileId ===
                      user?.activeOrganizerProfileId
                    const isPendingSwitch =
                      switchingProfileId === membership.organizerProfileId
                    return (
                      <button
                        key={membership.organizerProfileId}
                        type="button"
                        role="menuitem"
                        disabled={isSwitching}
                        onClick={() =>
                          void switchWorkspace(
                            membership.organizerProfileId,
                            membership.status,
                          )
                        }
                        className={`${itemClass} justify-between disabled:opacity-60`}
                      >
                        <span className="truncate">
                          {isPendingSwitch
                            ? "Switching…"
                            : membership.displayName}
                          {membership.status !== "approved"
                            ? ` (${membership.status})`
                            : ""}
                        </span>
                        {isActiveWorkspace ? (
                          <Check
                            className="size-3.5 shrink-0 text-violet"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    )
                  })}
                  {switchError ? (
                    <p
                      role="alert"
                      className="mt-1 px-3 text-xs font-medium text-danger"
                    >
                      {switchError}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          )}

          <div className="border-t border-border pt-1.5">
            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-danger transition-colors hover:bg-danger-soft focus-visible:bg-danger-soft focus-visible:outline-none"
              onClick={async () => {
                setOpen(false)
                await onSignOut()
              }}
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Building2 } from "lucide-react"
import { useSetOrganizerContextMutation } from "../../lib/auth/rtk"
import { useAuth } from "../../lib/auth/useAuth"
import { getApiErrorMessage } from "../../lib/rtk-api"
import { buttonStyles } from "../ui/Button"
import { Skeleton } from "../ui/Skeleton"

export default function OrganizerRouteGate({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isLoading: isAuthLoading } = useAuth()
  const [setContext, { isLoading: isSettingContext }] =
    useSetOrganizerContextMutation()
  const [contextError, setContextError] = useState("")
  const lastAttemptedProfileIdRef = useRef<string | null>(null)
  const selectedMembership = user?.organizerMemberships.find(
    (membership) =>
      membership.organizerProfileId === user.activeOrganizerProfileId,
  )
  const approvedMembership =
    user?.organizerMemberships.find(
      (membership) => membership.status === "approved",
    ) ?? null
  const userId = user?.id ?? null
  const approvedProfileId = approvedMembership?.organizerProfileId ?? null
  const selectedStatus = selectedMembership?.status ?? null

  useEffect(() => {
    if (selectedStatus === "approved") {
      lastAttemptedProfileIdRef.current = null
      return
    }
    if (
      pathname === "/organizer" ||
      isAuthLoading ||
      isSettingContext ||
      !userId ||
      !approvedProfileId ||
      lastAttemptedProfileIdRef.current === approvedProfileId
    ) {
      return
    }
    lastAttemptedProfileIdRef.current = approvedProfileId
    void setContext(approvedProfileId)
      .unwrap()
      .then(() => router.refresh())
      .catch((error: unknown) =>
        setContextError(
          getApiErrorMessage(error, "Organizer access could not be verified."),
        ),
      )
  }, [
    approvedProfileId,
    isAuthLoading,
    isSettingContext,
    pathname,
    router,
    selectedStatus,
    setContext,
    userId,
  ])

  if (pathname === "/organizer") return children

  if (isAuthLoading || isSettingContext) {
    return (
      <div className="min-h-screen bg-canvas">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-7 w-64" />
            <Skeleton className="h-20 w-full" />
            <p role="status" className="text-sm text-ink-secondary">
              Checking organizer access…
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (selectedMembership?.status === "approved") {
    return children
  }

  return (
    <div className="min-h-screen bg-canvas">
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xs">
          <div className="mb-4 flex size-11 items-center justify-center rounded-xl border border-border bg-subtle text-ink">
            <Building2 className="size-5" aria-hidden="true" />
          </div>
          <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
            Organizer workspace
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
            Organizer access required
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink-secondary">
            Select an approved organizer workspace or submit an application.
          </p>
          {contextError ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
            >
              {contextError}
            </p>
          ) : null}
          <Link
            href="/organizer"
            className={buttonStyles({
              variant: "primary",
              className: "mt-5",
            })}
          >
            View organizer workspaces
          </Link>
        </section>
      </main>
    </div>
  )
}

"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Lock } from "lucide-react"
import { useAuth } from "../../lib/auth/useAuth"
import type { StaffPermission } from "../../lib/auth/useAuth"
import type { StaffRole } from "../../lib/auth/types"
import { buttonStyles } from "./Button"
import EmptyState from "./EmptyState"
import { Skeleton } from "./Skeleton"

export function ProtectedRoute({
  children,
  fallback,
  deniedFallback,
  requiredRoles,
  requiredPermission,
  loginPath,
}: {
  children: ReactNode
  fallback?: ReactNode
  deniedFallback?: ReactNode
  requiredRoles?: StaffRole[]
  requiredPermission?: StaffPermission
  loginPath?: string
}) {
  const pathname = usePathname()
  const { user, isLoading, hasPermission } = useAuth()

  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Checking your session"
        className="mx-auto max-w-5xl space-y-4 p-6"
      >
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    )
  }

  if (!user) {
    const signInPath =
      loginPath ??
      (pathname.startsWith("/admin")
        ? "/admin/login"
        : pathname.startsWith("/organizer")
          ? "/organizer/login"
          : "/login")
    return (
      <>
        {fallback ?? (
          <div className="mx-auto max-w-md px-4 py-12">
            <EmptyState
              icon={Lock}
              title="Sign in required"
              description="Please sign in to access this workspace."
              action={
                <Link
                  href={`${signInPath}?next=${encodeURIComponent(pathname)}`}
                  className={buttonStyles({ variant: "primary", size: "md" })}
                >
                  Sign in
                </Link>
              }
            />
          </div>
        )}
      </>
    )
  }

  const hasRequiredRole =
    !requiredRoles ||
    user.staffRoles.some((role) => requiredRoles.includes(role))
  const hasRequiredPermission =
    !requiredPermission || hasPermission(requiredPermission)
  if (!hasRequiredRole || !hasRequiredPermission) {
    return (
      <>
        {deniedFallback ?? (
          <div className="mx-auto max-w-md px-4 py-12">
            <EmptyState
              icon={Lock}
              title="Access restricted"
              description="You don’t have permission to view this page."
            />
          </div>
        )}
      </>
    )
  }

  return <>{children}</>
}

"use client"

import { useCallback, useMemo } from "react"
import { useGetCurrentUserQuery } from "./rtk"
import type {
  OrganizerMembership,
  StaffPermission,
  StaffRole,
  UserType,
} from "./types"
export { STAFF_PERMISSIONS, type StaffPermission } from "./types"
const adminRoles = ["admin", "superadmin"] as const

export type AuthUser = {
  id: string
  name: string
  email: string
  userType: UserType
  organizerMemberships: OrganizerMembership[]
  activeOrganizerProfileId: string | null
  staffRoles: StaffRole[]
  permissions: StaffPermission[]
}

export function useAuth(): {
  user: AuthUser | null
  isLoading: boolean
  isAuthenticated: boolean
  isStaff: boolean
  isAdmin: boolean
  hasPermission: (permission: StaffPermission) => boolean
} {
  const { data: profile, isLoading, isFetching } = useGetCurrentUserQuery()

  const user = useMemo<AuthUser | null>(() => {
    if (!profile) return null
    const name = [profile.firstName, profile.lastName].filter(Boolean).join(" ")
    return {
      id: profile.sub,
      name: name || "Account holder",
      email: profile.email,
      userType: profile.userType,
      organizerMemberships: profile.organizerMemberships,
      activeOrganizerProfileId: profile.activeOrganizerProfileId ?? null,
      staffRoles: profile.staffRoles ?? [],
      permissions: profile.permissions,
    }
  }, [profile])

  const isStaff = (user?.staffRoles.length ?? 0) > 0
  const isAdmin = useMemo(
    () =>
      (user?.staffRoles ?? []).some((role) =>
        adminRoles.some((adminRole) => adminRole === role),
      ),
    [user],
  )
  const hasPermission = useCallback(
    (permission: StaffPermission) =>
      profile?.permissions.includes(permission) ?? false,
    [profile?.permissions],
  )

  return {
    user,
    isLoading: isLoading || isFetching,
    isAuthenticated: user !== null,
    isStaff,
    isAdmin,
    hasPermission,
  }
}

import { isStaffPermission, isStaffRole, type AuthUserResponse } from "./types"
import { authenticatedRequest } from "./request"
import { ApiError } from "../api/http"
import { expectRecord, requireBoolean, requireString } from "../api/parse"
import type { OrganizerMembership } from "./types"

export type LoginResult = {
  mfaRequired: boolean
  setupRequired?: boolean
  challengeToken?: string
}

type StaffMfaSetup = {
  secret: string
  otpauthUri: string
}

export type StaffDeviceStatus = {
  trusted: boolean
  trustedAt: string | null
}

export async function login(
  email: string,
  password: string,
): Promise<LoginResult> {
  const result = expectRecord(
    await authenticatedRequest<unknown>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
    "login response",
  )
  if (result.mfaRequired === true) {
    return {
      mfaRequired: true,
      setupRequired: result.mfaSetupRequired === true,
      challengeToken: requireString(result, "challengeToken", "login response"),
    }
  }
  if (result.authenticated !== true) {
    throw new Error("Invalid API response: login was not authenticated.")
  }
  return { mfaRequired: false }
}

export async function beginStaffMfaSetup(
  challengeToken: string,
): Promise<StaffMfaSetup> {
  const response = expectRecord(
    await authenticatedRequest<unknown>("/auth/mfa/setup", {
      method: "POST",
      body: JSON.stringify({ challengeToken }),
    }),
    "staff MFA setup",
  )
  return {
    secret: requireString(response, "secret", "staff MFA setup"),
    otpauthUri: requireString(response, "otpauthUri", "staff MFA setup"),
  }
}

export async function verifyStaffMfa(
  challengeToken: string,
  code: string,
): Promise<string[]> {
  const response = expectRecord(
    await authenticatedRequest<unknown>("/auth/mfa/verify", {
      method: "POST",
      body: JSON.stringify({ challengeToken, code }),
    }),
    "staff MFA verification",
  )
  if (response.authenticated !== true) {
    throw new Error("Invalid API response: staff MFA was not verified.")
  }
  if (response.recoveryCodes === undefined) return []
  if (
    !Array.isArray(response.recoveryCodes) ||
    !response.recoveryCodes.every((item) => typeof item === "string")
  ) {
    throw new Error(
      "Invalid API response: staff MFA recovery codes are invalid.",
    )
  }
  return response.recoveryCodes
}

export async function verifyStaffStepUp(code: string): Promise<void> {
  const result = expectRecord(
    await authenticatedRequest<unknown>("/auth/staff/security/step-up", {
      method: "POST",
      body: JSON.stringify({ code }),
    }),
    "staff step-up verification",
  )
  if (
    requireBoolean(result, "verified", "staff step-up verification") !== true
  ) {
    throw new Error("Invalid API response: staff step-up verification failed.")
  }
}

export async function getStaffDeviceStatus(): Promise<StaffDeviceStatus> {
  const result = expectRecord(
    await authenticatedRequest<unknown>("/auth/staff/security/device"),
    "staff device status",
  )
  const trustedAt = result.trustedAt
  if (trustedAt !== null && typeof trustedAt !== "string") {
    throw new Error(
      "Invalid API response: staff device status.trustedAt is invalid.",
    )
  }
  return {
    trusted: requireBoolean(result, "trusted", "staff device status"),
    trustedAt,
  }
}

export async function trustStaffDevice(): Promise<void> {
  await authenticatedRequest<unknown>("/auth/staff/security/device/trust", {
    method: "POST",
  })
}

export async function revokeStaffDevice(): Promise<void> {
  await authenticatedRequest<unknown>("/auth/staff/security/device/trust", {
    method: "DELETE",
  })
}

export async function register(
  email: string,
  password: string,
  profile: {
    firstName?: string
    lastName?: string
    phoneNumber?: string
    eventAlerts?: boolean
    exclusivePresaleOffers?: boolean
  } = {},
): Promise<void> {
  await authenticatedRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
      firstName: profile.firstName ?? "",
      lastName: profile.lastName ?? "",
      phoneNumber: profile.phoneNumber ?? "",
      eventAlerts: profile.eventAlerts ?? false,
      exclusivePresaleOffers: profile.exclusivePresaleOffers ?? false,
    }),
  })
}

export async function logout(): Promise<void> {
  await authenticatedRequest("/auth/logout", {
    method: "POST",
  })
}

export async function setOrganizerContext(
  organizerProfileId: string | null,
): Promise<void> {
  await authenticatedRequest("/auth/organizer-context", {
    method: "POST",
    body: JSON.stringify(organizerProfileId ? { organizerProfileId } : {}),
  })
}

export async function getCurrentUser(): Promise<AuthUserResponse | null> {
  try {
    return parseAuthUserResponse(
      await authenticatedRequest<unknown>("/auth/me"),
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

export function parseAuthUserResponse(value: unknown): AuthUserResponse {
  const result = expectRecord(value, "current user")
  const userTypeValue = result.userType ?? result.customerType
  if (
    userTypeValue !== "customer" &&
    userTypeValue !== "organizer" &&
    userTypeValue !== "event_staff" &&
    userTypeValue !== "platform"
  ) {
    throw new Error(
      "Invalid API response: current user.userType contains an unsupported type.",
    )
  }
  const organizerMemberships = parseOrganizerMemberships(
    result.organizerMemberships,
  )
  const activeOrganizerProfileId = result.activeOrganizerProfileId
  if (
    activeOrganizerProfileId !== undefined &&
    activeOrganizerProfileId !== null &&
    typeof activeOrganizerProfileId !== "string"
  ) {
    throw new Error(
      "Invalid API response: current user.activeOrganizerProfileId must be a string or null.",
    )
  }
  const profile: AuthUserResponse = {
    sub: requireString(result, "sub", "current user"),
    email: requireString(result, "email", "current user"),
    userType: userTypeValue,
    organizerMemberships,
    activeOrganizerProfileId:
      typeof activeOrganizerProfileId === "string"
        ? activeOrganizerProfileId
        : null,
    ...(typeof result.firstName === "string"
      ? { firstName: result.firstName }
      : {}),
    ...(typeof result.lastName === "string"
      ? { lastName: result.lastName }
      : {}),
    ...(typeof result.phoneNumber === "string"
      ? { phoneNumber: result.phoneNumber }
      : {}),
    ...(result.staffRoles === undefined
      ? {}
      : {
          staffRoles: parseStaffRoles(result.staffRoles),
        }),
    permissions: parseStaffPermissions(result.permissions),
  }
  return profile
}

function parseOrganizerMemberships(value: unknown): OrganizerMembership[] {
  if (value === undefined) return []
  if (!Array.isArray(value)) {
    throw new Error(
      "Invalid API response: current user.organizerMemberships must be an array.",
    )
  }
  return value.map((item, index) => {
    const membership = expectRecord(item, `organizer membership ${index}`)
    const role = membership.role
    const status = membership.status
    if (role !== "owner" && role !== "manager" && role !== "finance") {
      throw new Error(
        `Invalid API response: organizer membership ${index}.role is unsupported.`,
      )
    }
    if (
      status !== "pending" &&
      status !== "approved" &&
      status !== "suspended" &&
      status !== "rejected"
    ) {
      throw new Error(
        `Invalid API response: organizer membership ${index}.status is unsupported.`,
      )
    }
    return {
      organizerProfileId: requireString(
        membership,
        "organizerProfileId",
        `organizer membership ${index}`,
      ),
      displayName: requireString(
        membership,
        "displayName",
        `organizer membership ${index}`,
      ),
      status,
      role,
    }
  })
}

function parseStaffRoles(value: unknown): AuthUserResponse["staffRoles"] {
  if (
    !Array.isArray(value) ||
    !value.every((role) => typeof role === "string" && isStaffRole(role))
  ) {
    throw new Error(
      "Invalid API response: current user.staffRoles contains an unsupported role.",
    )
  }
  return value
}

function parseStaffPermissions(
  value: unknown,
): NonNullable<AuthUserResponse["permissions"]> {
  if (
    !Array.isArray(value) ||
    !value.every((permission) => typeof permission === "string")
  ) {
    throw new Error(
      "Invalid API response: current user.permissions must be an array of strings.",
    )
  }
  return value.filter(isStaffPermission)
}

import { request } from "../api/http"
import { authenticatedRequest } from "../auth/request"
import { createIdempotencyKey } from "../api/device"
import {
  expectArray,
  expectRecord,
  requireBoolean,
  requireNumber,
  requireOneOf,
  requireString,
} from "../api/parse"
import type {
  CheckInResult,
  CreateEventTicketType,
  CreateOrganizerEvent,
  EventSalesSummary,
  EventStaff,
  EventStaffInvitation,
  EventTicketType,
  OrganizerApplication,
  OrganizerConnectStatus,
  OrganizerMember,
  OrganizerMemberRole,
  OrganizerEvent,
  OrganizerOnboardingResult,
  OrganizerPayoutSummary,
  OrganizerProfile,
  OrganizerStatus,
  UpdateEventTicketType,
  UpdateOrganizerEvent,
} from "./types"

const organizerStatuses = [
  "pending",
  "approved",
  "suspended",
  "rejected",
] as const satisfies readonly OrganizerStatus[]

const eventStatuses = ["draft", "published", "cancelled"] as const
const organizerMemberRoles = [
  "owner",
  "manager",
  "finance",
] as const satisfies readonly OrganizerMemberRole[]

const feeBearers = ["buyer", "organizer"] as const

function optionalMinorString(
  record: Record<string, unknown>,
  key: string,
  label: string,
): string {
  const value = record[key]
  if (typeof value === "string" && value.trim() !== "") return value
  if (typeof value === "number" && Number.isFinite(value)) return String(value)
  throw new Error(
    `Invalid API response: ${label}.${key} must be a minor-unit string or number.`,
  )
}

function nullableString(
  record: Record<string, unknown>,
  key: string,
  label: string,
): string | null {
  const value = record[key]
  if (value === undefined || value === null) return null
  if (typeof value !== "string") {
    throw new Error(
      `Invalid API response: ${label}.${key} must be a string or null.`,
    )
  }
  return value
}

function parseProfile(value: unknown, label: string): OrganizerProfile {
  const profile = expectRecord(value, label)
  return {
    id: requireString(profile, "id", label),
    userId: requireString(profile, "userId", label),
    displayName: requireString(profile, "displayName", label),
    status: requireOneOf(profile, "status", organizerStatuses, label),
    reviewedBy: nullableString(profile, "reviewedBy", label),
    reviewedAt: nullableString(profile, "reviewedAt", label),
    reviewNote: nullableString(profile, "reviewNote", label),
    createdAt: requireString(profile, "createdAt", label),
    updatedAt: requireString(profile, "updatedAt", label),
  }
}

function parseOrganizerMember(value: unknown, label: string): OrganizerMember {
  const member = expectRecord(value, label)
  return {
    organizerProfileId: requireString(member, "organizerProfileId", label),
    userId: requireString(member, "userId", label),
    email: nullableString(member, "email", label),
    firstName: nullableString(member, "firstName", label),
    lastName: nullableString(member, "lastName", label),
    role: requireOneOf(member, "role", organizerMemberRoles, label),
    createdAt: requireString(member, "createdAt", label),
  }
}

function parseTicketType(
  value: unknown,
  label: string,
  organizerView: boolean,
): EventTicketType {
  const ticketType = expectRecord(value, label)
  const parsed: EventTicketType = {
    id: requireString(ticketType, "id", label),
    name: requireString(ticketType, "name", label),
    description: nullableString(ticketType, "description", label),
    price: requireNumber(ticketType, "price", label),
    currency: requireString(ticketType, "currency", label),
    availableQuantity: requireNumber(ticketType, "availableQuantity", label),
    totalQuantity: requireNumber(ticketType, "totalQuantity", label),
    saleStartsAt: nullableString(ticketType, "saleStartsAt", label),
    saleEndsAt: nullableString(ticketType, "saleEndsAt", label),
    maxPerOrder: requireNumber(ticketType, "maxPerOrder", label),
    splittable: typeof ticketType.splittable === "boolean"
      ? ticketType.splittable
      : true,
    minPurchaseQty: typeof ticketType.minPurchaseQty === "number"
      ? ticketType.minPurchaseQty
      : 1,
    allowOrphan: typeof ticketType.allowOrphan === "boolean"
      ? ticketType.allowOrphan
      : true,
    stepQty: typeof ticketType.stepQty === "number"
      ? ticketType.stepQty
      : 1,
    maxPerBuyer: typeof ticketType.maxPerBuyer === "number"
      ? ticketType.maxPerBuyer
      : null,
  }
  if (organizerView) {
    parsed.eventId = requireString(ticketType, "eventId", label)
    parsed.totalQuantity = requireNumber(ticketType, "totalQuantity", label)
    parsed.soldQuantity = requireNumber(ticketType, "soldQuantity", label)
    parsed.reservedQuantity = requireNumber(
      ticketType,
      "reservedQuantity",
      label,
    )
    parsed.active = requireBoolean(ticketType, "active", label)
    parsed.createdAt = requireString(ticketType, "createdAt", label)
    parsed.updatedAt = requireString(ticketType, "updatedAt", label)
  }
  return parsed
}

function parseEvent(value: unknown, label: string): OrganizerEvent {
  const event = expectRecord(value, label)
  const parsed: OrganizerEvent = {
    id: requireString(event, "id", label),
    organizerProfileId: requireString(event, "organizerProfileId", label),
    title: requireString(event, "title", label),
    slug: typeof event.slug === "string" ? event.slug : "",
    coverImageUrl:
      typeof event.coverImageUrl === "string" ? event.coverImageUrl : null,
    city: typeof event.city === "string" ? event.city : null,
    description: nullableString(event, "description", label),
    venue: requireString(event, "venue", label),
    address: nullableString(event, "address", label),
    startsAt: requireString(event, "startsAt", label),
    endsAt: requireString(event, "endsAt", label),
    currency: requireString(event, "currency", label),
    status: requireOneOf(event, "status", eventStatuses, label),
    publishedAt: nullableString(event, "publishedAt", label),
    cancelledAt: nullableString(event, "cancelledAt", label),
    cancellationReason: nullableString(event, "cancellationReason", label),
    resaleEnabled:
      typeof event.resaleEnabled === "boolean" ? event.resaleEnabled : false,
    resaleMaxPriceBps:
      typeof event.resaleMaxPriceBps === "number"
        ? event.resaleMaxPriceBps
        : 12000,
    resaleCutoffHours:
      typeof event.resaleCutoffHours === "number"
        ? event.resaleCutoffHours
        : 24,
    resaleRoyaltyBps:
      typeof event.resaleRoyaltyBps === "number"
        ? event.resaleRoyaltyBps
        : 0,
    createdAt: requireString(event, "createdAt", label),
    updatedAt: requireString(event, "updatedAt", label),
  }
  if (event.organizerProfile !== undefined && event.organizerProfile !== null) {
    const organizerProfile = expectRecord(
      event.organizerProfile,
      `${label} organizer profile`,
    )
    const primaryFeeBps =
      typeof organizerProfile.primaryFeeBps === "number"
        ? organizerProfile.primaryFeeBps
        : 500
    const primaryFeeBearer =
      organizerProfile.primaryFeeBearer === "organizer" ||
      organizerProfile.primaryFeeBearer === "buyer"
        ? organizerProfile.primaryFeeBearer
        : "buyer"
    parsed.organizerProfile = {
      displayName: requireString(
        organizerProfile,
        "displayName",
        `${label} organizer profile`,
      ),
      primaryFeeBps,
      primaryFeeBearer,
    }
  }
  if (event.ticketTypes !== undefined) {
    parsed.ticketTypes = expectArray(
      event.ticketTypes,
      `${label} ticket types`,
    ).map((ticketType) =>
      parseTicketType(
        ticketType,
        `${label} ticket type`,
        label.startsWith("organizer"),
      ),
    )
  }
  return parsed
}

export async function getPublicOrganizerEvents(): Promise<OrganizerEvent[]> {
  return expectArray(
    await request<unknown>("/organizer-events"),
    "public organizer events",
  ).map((event) => parseEvent(event, "public organizer event"))
}

export async function getPublicOrganizerEvent(
  eventId: string,
): Promise<OrganizerEvent> {
  return parseEvent(
    await request<unknown>(`/organizer-events/${encodeURIComponent(eventId)}`),
    "public organizer event",
  )
}

export type VerifiedResaleListing = {
  listingId: string
  ticketId: string
  ticketTypeName: string
  quantity: number
  price: number
  payoutDate: string
}

export async function getVerifiedResales(
  eventId: string,
): Promise<VerifiedResaleListing[]> {
  const values = await request<unknown[]>(
    `/organizer-events/${encodeURIComponent(eventId)}/resales`,
  )
  return expectArray(values, "verified resales").map((value) => {
    const record = expectRecord(value, "verified resale")
    return {
      listingId: requireString(record, "listingId", "verified resale"),
      ticketId: requireString(record, "ticketId", "verified resale"),
      ticketTypeName: requireString(record, "ticketTypeName", "verified resale"),
      quantity: requireNumber(record, "quantity", "verified resale"),
      price: requireNumber(record, "price", "verified resale"),
      payoutDate: requireString(record, "payoutDate", "verified resale"),
    }
  })
}

export async function getAssignedOrganizerEvents(): Promise<OrganizerEvent[]> {
  return expectArray(
    await authenticatedRequest<unknown>("/organizer-events/assigned"),
    "assigned organizer events",
  ).map((event) => parseEvent(event, "assigned organizer event"))
}

export async function getOrganizerProfile(): Promise<OrganizerProfile> {
  return parseProfile(
    await authenticatedRequest<unknown>("/organizers/me"),
    "organizer profile",
  )
}

export async function applyAsOrganizer(
  displayName: string,
): Promise<OrganizerProfile> {
  return parseProfile(
    await authenticatedRequest<unknown>("/organizers/apply", {
      method: "POST",
      body: JSON.stringify({ displayName }),
    }),
    "organizer profile",
  )
}

export async function getPendingOrganizerApplications(): Promise<OrganizerApplication[]> {
  return expectArray(
    await authenticatedRequest<unknown>("/organizers/admin/pending"),
    "pending organizer applications",
  ).map((value) => {
    const profile = expectRecord(value, "pending organizer application")
    const parsed: OrganizerApplication = {
      ...parseProfile(profile, "pending organizer application"),
    }
    if (profile.user !== undefined && profile.user !== null) {
      const user = expectRecord(profile.user, "pending organizer user")
      parsed.user = {
        id: requireString(user, "id", "pending organizer user"),
        email: requireString(user, "email", "pending organizer user"),
        firstName: nullableString(user, "firstName", "pending organizer user"),
        lastName: nullableString(user, "lastName", "pending organizer user"),
      }
    }
    return parsed
  })
}

export async function reviewOrganizerApplication(
  profileId: string,
  status: Exclude<OrganizerStatus, "pending">,
  note?: string,
): Promise<OrganizerProfile> {
  return parseProfile(
    await authenticatedRequest<unknown>(
      `/organizers/admin/profiles/${encodeURIComponent(profileId)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status, ...(note ? { note } : {}) }),
      },
    ),
    "organizer profile",
  )
}

export async function getOrganizerMembers(
  organizerProfileId: string,
): Promise<OrganizerMember[]> {
  return expectArray(
    await authenticatedRequest<unknown>(
      `/organizers/profiles/${encodeURIComponent(organizerProfileId)}/members`,
    ),
    "organizer members",
  ).map((member) => parseOrganizerMember(member, "organizer member"))
}

export async function addOrganizerMember(input: {
  organizerProfileId: string
  email: string
  role: Exclude<OrganizerMemberRole, "owner">
}): Promise<OrganizerMember> {
  return parseOrganizerMember(
    await authenticatedRequest<unknown>(
      `/organizers/profiles/${encodeURIComponent(input.organizerProfileId)}/members`,
      {
        method: "POST",
        body: JSON.stringify({ email: input.email, role: input.role }),
      },
    ),
    "organizer member",
  )
}

export async function updateOrganizerMemberRole(input: {
  organizerProfileId: string
  userId: string
  role: Exclude<OrganizerMemberRole, "owner">
}): Promise<void> {
  await authenticatedRequest<unknown>(
    `/organizers/profiles/${encodeURIComponent(input.organizerProfileId)}/members/${encodeURIComponent(input.userId)}`,
    { method: "PATCH", body: JSON.stringify({ role: input.role }) },
  )
}

export async function removeOrganizerMember(input: {
  organizerProfileId: string
  userId: string
}): Promise<void> {
  await authenticatedRequest<unknown>(
    `/organizers/profiles/${encodeURIComponent(input.organizerProfileId)}/members/${encodeURIComponent(input.userId)}`,
    { method: "DELETE" },
  )
}

export async function transferOrganizerOwnership(input: {
  organizerProfileId: string
  newOwnerId: string
}): Promise<void> {
  await authenticatedRequest<unknown>(
    `/organizers/profiles/${encodeURIComponent(input.organizerProfileId)}/transfer-ownership`,
    {
      method: "POST",
      body: JSON.stringify({ newOwnerId: input.newOwnerId }),
    },
  )
}

export async function getMyOrganizerEvents(): Promise<OrganizerEvent[]> {
  return expectArray(
    await authenticatedRequest<unknown>("/organizer-events/mine"),
    "organizer events",
  ).map((event) => parseEvent(event, "organizer event"))
}

export async function createOrganizerEvent(
  input: CreateOrganizerEvent,
): Promise<OrganizerEvent> {
  return parseEvent(
    await authenticatedRequest<unknown>("/organizer-events", {
      method: "POST",
      body: JSON.stringify(input),
    }),
    "organizer event",
  )
}

export async function updateOrganizerEvent(
  eventId: string,
  input: UpdateOrganizerEvent,
): Promise<OrganizerEvent> {
  return parseEvent(
    await authenticatedRequest<unknown>(
      `/organizer-events/${encodeURIComponent(eventId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    ),
    "organizer event",
  )
}

export async function publishOrganizerEvent(
  eventId: string,
): Promise<OrganizerEvent> {
  return parseEvent(
    await authenticatedRequest<unknown>(
      `/organizer-events/${encodeURIComponent(eventId)}/publish`,
      { method: "POST" },
    ),
    "organizer event",
  )
}

export async function cancelOrganizerEvent(
  eventId: string,
  reason: string,
): Promise<{
  cancelledPendingOrders: number
  paidOrdersRequireRefund: number
}> {
  const result = expectRecord(
    await authenticatedRequest<unknown>(
      `/organizer-events/${encodeURIComponent(eventId)}/cancel`,
      { method: "POST", body: JSON.stringify({ reason }) },
    ),
    "event cancellation result",
  )
  parseEvent(result.event, "cancelled organizer event")
  return {
    cancelledPendingOrders: requireNumber(
      result,
      "cancelledPendingOrders",
      "event cancellation result",
    ),
    paidOrdersRequireRefund: requireNumber(
      result,
      "paidOrdersRequireRefund",
      "event cancellation result",
    ),
  }
}

export async function createOrganizerTicketType(
  eventId: string,
  input: CreateEventTicketType,
): Promise<EventTicketType> {
  return parseTicketType(
    await authenticatedRequest<unknown>(
      `/organizer-events/${encodeURIComponent(eventId)}/ticket-types`,
      { method: "POST", body: JSON.stringify(input) },
    ),
    "organizer ticket type",
    true,
  )
}

export async function updateOrganizerTicketType(
  eventId: string,
  ticketTypeId: string,
  input: UpdateEventTicketType,
): Promise<EventTicketType> {
  return parseTicketType(
    await authenticatedRequest<unknown>(
      `/organizer-events/${encodeURIComponent(eventId)}/ticket-types/${encodeURIComponent(ticketTypeId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    ),
    "organizer ticket type",
    true,
  )
}

export async function getEventSales(
  eventId: string,
): Promise<EventSalesSummary> {
  const result = expectRecord(
    await authenticatedRequest<unknown>(
      `/organizer-events/${encodeURIComponent(eventId)}/sales`,
    ),
    "event sales summary",
  )
  if (
    requireBoolean(result, "amountsAreWholeNaira", "event sales summary") !==
    true
  ) {
    throw new Error(
      "Invalid API response: event sales amounts must be whole naira.",
    )
  }
  return {
    eventId: requireString(result, "eventId", "event sales summary"),
    currency: requireString(result, "currency", "event sales summary"),
    amountsAreWholeNaira: true,
    paidOrderCount: requireNumber(
      result,
      "paidOrderCount",
      "event sales summary",
    ),
    ticketsSold: requireNumber(result, "ticketsSold", "event sales summary"),
    grossSales: requireNumber(result, "grossSales", "event sales summary"),
    ticketTypes: expectArray(
      result.ticketTypes,
      "event sales ticket types",
    ).map((value) => {
      const type = expectRecord(value, "event sales ticket type")
      return {
        id: requireString(type, "id", "event sales ticket type"),
        name: requireString(type, "name", "event sales ticket type"),
        price: requireNumber(type, "price", "event sales ticket type"),
        totalQuantity: requireNumber(
          type,
          "totalQuantity",
          "event sales ticket type",
        ),
        soldQuantity: requireNumber(
          type,
          "soldQuantity",
          "event sales ticket type",
        ),
        reservedQuantity: requireNumber(
          type,
          "reservedQuantity",
          "event sales ticket type",
        ),
        availableQuantity: requireNumber(
          type,
          "availableQuantity",
          "event sales ticket type",
        ),
        active: requireBoolean(type, "active", "event sales ticket type"),
      }
    }),
  }
}

export async function getEventStaff(eventId: string): Promise<EventStaff[]> {
  return expectArray(
    await authenticatedRequest<unknown>(
      `/organizer-events/${encodeURIComponent(eventId)}/staff`,
    ),
    "event staff",
  ).map((value) => {
    const staff = expectRecord(value, "event staff member")
    return {
      userId: requireString(staff, "userId", "event staff member"),
      assignedBy: requireString(staff, "assignedBy", "event staff member"),
      createdAt: requireString(staff, "createdAt", "event staff member"),
      expiresAt: requireString(staff, "expiresAt", "event staff member"),
      firstName: nullableString(staff, "firstName", "event staff member"),
      lastName: nullableString(staff, "lastName", "event staff member"),
      email: nullableString(staff, "email", "event staff member"),
    }
  })
}

export async function getEventStaffInvitations(
  eventId: string,
): Promise<EventStaffInvitation[]> {
  return expectArray(
    await authenticatedRequest<unknown>(
      `/organizer-events/${encodeURIComponent(eventId)}/staff/invitations`,
    ),
    "event staff invitations",
  ).map((value) => {
    const invitation = expectRecord(value, "event staff invitation")
    return {
      id: requireString(invitation, "id", "event staff invitation"),
      email: requireString(invitation, "email", "event staff invitation"),
      invitedBy: requireString(
        invitation,
        "invitedBy",
        "event staff invitation",
      ),
      createdAt: requireString(
        invitation,
        "createdAt",
        "event staff invitation",
      ),
      expiresAt: requireString(
        invitation,
        "expiresAt",
        "event staff invitation",
      ),
    }
  })
}

export async function inviteEventStaff(
  eventId: string,
  email: string,
): Promise<void> {
  await authenticatedRequest<unknown>(
    `/organizer-events/${encodeURIComponent(eventId)}/staff/invitations`,
    { method: "POST", body: JSON.stringify({ email }) },
  )
}

export async function revokeEventStaffInvitation(
  eventId: string,
  invitationId: string,
): Promise<void> {
  await authenticatedRequest<unknown>(
    `/organizer-events/${encodeURIComponent(eventId)}/staff/invitations/${encodeURIComponent(invitationId)}`,
    { method: "DELETE" },
  )
}

export interface AcceptedEventStaffInvitation {
  eventId: string
  eventTitle: string
  expiresAt: string
}

export async function acceptEventStaffInvitation(
  token: string,
): Promise<AcceptedEventStaffInvitation> {
  const result = expectRecord(
    await authenticatedRequest<unknown>(
      "/organizers/event-staff-invitations/accept",
      {
        method: "POST",
        body: JSON.stringify({ token }),
      },
    ),
    "event staff invitation acceptance",
  )
  return {
    eventId: requireString(
      result,
      "eventId",
      "event staff invitation acceptance",
    ),
    eventTitle: requireString(
      result,
      "eventTitle",
      "event staff invitation acceptance",
    ),
    expiresAt: requireString(
      result,
      "expiresAt",
      "event staff invitation acceptance",
    ),
  }
}

export async function removeEventStaff(
  eventId: string,
  staffUserId: string,
): Promise<void> {
  await authenticatedRequest<unknown>(
    `/organizer-events/${encodeURIComponent(eventId)}/staff/${encodeURIComponent(staffUserId)}`,
    { method: "DELETE" },
  )
}

export async function checkInEventTicket(
  eventId: string,
  token: string,
): Promise<CheckInResult> {
  const result = expectRecord(
    await authenticatedRequest<unknown>(
      `/organizer-events/${encodeURIComponent(eventId)}/check-in`,
      { method: "POST", body: JSON.stringify({ token }) },
    ),
    "event ticket check-in",
  )
  return {
    ticketId: requireString(result, "ticketId", "event ticket check-in"),
    eventId: requireString(result, "eventId", "event ticket check-in"),
    status: requireOneOf(
      result,
      "status",
      ["redeemed"] as const,
      "event ticket check-in",
    ),
    checkedInAt: requireString(result, "checkedInAt", "event ticket check-in"),
  }
}

export async function getOrganizerPayoutSummary(): Promise<OrganizerPayoutSummary> {
  const result = expectRecord(
    await authenticatedRequest<unknown>("/organizers/payouts/summary"),
    "organizer payout summary",
  )
  const connect = expectRecord(
    result.connectAccount,
    "organizer payout connectAccount",
  )
  const feeConfig = expectRecord(result.feeConfig, "organizer payout feeConfig")
  const totals = expectRecord(result.totals, "organizer payout totals")
  return {
    organizerProfileId: requireString(
      result,
      "organizerProfileId",
      "organizer payout summary",
    ),
    displayName: requireString(
      result,
      "displayName",
      "organizer payout summary",
    ),
    connectAccount: {
      accountId: nullableString(
        connect,
        "accountId",
        "organizer payout connectAccount",
      ),
      transfersStatus: nullableString(
        connect,
        "transfersStatus",
        "organizer payout connectAccount",
      ),
      payoutsStatus: nullableString(
        connect,
        "payoutsStatus",
        "organizer payout connectAccount",
      ),
      readyForPublish: requireBoolean(
        connect,
        "readyForPublish",
        "organizer payout connectAccount",
      ),
    },
    feeConfig: {
      primaryFeeBps: requireNumber(
        feeConfig,
        "primaryFeeBps",
        "organizer payout feeConfig",
      ),
      primaryFeeBearer: requireOneOf(
        feeConfig,
        "primaryFeeBearer",
        feeBearers,
        "organizer payout feeConfig",
      ),
      settlementDelayHours: requireNumber(
        feeConfig,
        "settlementDelayHours",
        "organizer payout feeConfig",
      ),
    },
    totals: {
      currency: requireString(totals, "currency", "organizer payout totals"),
      amountsAreMinorUnits: requireBoolean(
        totals,
        "amountsAreMinorUnits",
        "organizer payout totals",
      ),
      grossTicketSalesMinor: optionalMinorString(
        totals,
        "grossTicketSalesMinor",
        "organizer payout totals",
      ),
      platformFeesMinor: optionalMinorString(
        totals,
        "platformFeesMinor",
        "organizer payout totals",
      ),
      netOrganizerRevenueMinor: optionalMinorString(
        totals,
        "netOrganizerRevenueMinor",
        "organizer payout totals",
      ),
      heldAmountMinor: optionalMinorString(
        totals,
        "heldAmountMinor",
        "organizer payout totals",
      ),
      pendingReleaseAmountMinor: optionalMinorString(
        totals,
        "pendingReleaseAmountMinor",
        "organizer payout totals",
      ),
      settledAmountMinor: optionalMinorString(
        totals,
        "settledAmountMinor",
        "organizer payout totals",
      ),
      refundedAmountMinor: optionalMinorString(
        totals,
        "refundedAmountMinor",
        "organizer payout totals",
      ),
    },
    events: expectArray(result.events, "organizer payout events").map((row) => {
      const item = expectRecord(row, "organizer payout event")
      return {
        eventId: requireString(item, "eventId", "organizer payout event"),
        title: requireString(item, "title", "organizer payout event"),
        status: requireOneOf(
          item,
          "status",
          eventStatuses,
          "organizer payout event",
        ),
        endsAt: requireString(item, "endsAt", "organizer payout event"),
        scheduledPayoutAt: requireString(
          item,
          "scheduledPayoutAt",
          "organizer payout event",
        ),
        grossMinor: optionalMinorString(
          item,
          "grossMinor",
          "organizer payout event",
        ),
        platformFeeMinor: optionalMinorString(
          item,
          "platformFeeMinor",
          "organizer payout event",
        ),
        netMinor: optionalMinorString(
          item,
          "netMinor",
          "organizer payout event",
        ),
        heldCount: requireNumber(item, "heldCount", "organizer payout event"),
        pendingReleaseCount: requireNumber(
          item,
          "pendingReleaseCount",
          "organizer payout event",
        ),
        settledCount: requireNumber(
          item,
          "settledCount",
          "organizer payout event",
        ),
        refundedCount: requireNumber(
          item,
          "refundedCount",
          "organizer payout event",
        ),
      }
    }),
  }
}

export async function startOrganizerPayoutOnboarding(
  idempotencyKey = createIdempotencyKey(),
): Promise<OrganizerOnboardingResult> {
  const result = expectRecord(
    await authenticatedRequest<unknown>("/organizers/payouts/onboarding", {
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey },
    }),
    "organizer payout onboarding",
  )
  return {
    accountId: requireString(
      result,
      "accountId",
      "organizer payout onboarding",
    ),
    transfersStatus: requireString(
      result,
      "transfersStatus",
      "organizer payout onboarding",
    ),
    payoutsStatus: requireString(
      result,
      "payoutsStatus",
      "organizer payout onboarding",
    ),
    onboardingUrl: requireString(
      result,
      "onboardingUrl",
      "organizer payout onboarding",
    ),
  }
}

export async function refreshOrganizerPayoutStatus(): Promise<OrganizerConnectStatus> {
  const result = expectRecord(
    await authenticatedRequest<unknown>("/organizers/payouts/refresh", {
      method: "POST",
    }),
    "organizer payout refresh",
  )
  return {
    accountId: nullableString(result, "accountId", "organizer payout refresh"),
    transfersStatus: nullableString(
      result,
      "transfersStatus",
      "organizer payout refresh",
    ),
    payoutsStatus: nullableString(
      result,
      "payoutsStatus",
      "organizer payout refresh",
    ),
    readyForPublish: requireBoolean(
      result,
      "readyForPublish",
      "organizer payout refresh",
    ),
  }
}

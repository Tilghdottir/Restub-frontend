import { authenticatedRequest } from "../auth/request"
import {
  expectArray,
  expectRecord,
  parseCursorPage,
  requireBoolean,
  requireNumber,
  requireOneOf,
  requireNullableString,
  requireString,
} from "../api/parse"
import { createIdempotencyKey } from "../api/device"
import type {
  AdminDeadLetterEvent,
  AdminDeadLetterPage,
  ExpiredPendingCheckout,
  ExpiredPendingCheckoutPage,
  ExpirePendingCheckoutResult,
  FinancialReport,
  FinancialReportRow,
  PlatformSummary,
} from "./types"

type CursorPaginationOptions = {
  limit?: number
  cursor?: string
}

export async function getPlatformSummary(): Promise<PlatformSummary> {
  const response = expectRecord(
    await authenticatedRequest<unknown>("/admin/platform/summary"),
    "platform summary",
  )
  return {
    users: requireNumber(response, "users", "platform summary"),
    listings: requireNumber(response, "listings", "platform summary"),
    orders: requireNumber(response, "orders", "platform summary"),
    escrows: requireNumber(response, "escrows", "platform summary"),
  }
}

export async function getFinancialReport(
  range: {
    from?: string
    to?: string
  } = {},
): Promise<FinancialReport> {
  const query = new URLSearchParams()
  if (range.from) query.set("from", range.from)
  if (range.to) query.set("to", range.to)
  const suffix = query.size ? `?${query.toString()}` : ""
  const response = expectRecord(
    await authenticatedRequest<unknown>(`/admin/reports/financial${suffix}`),
    "financial report",
  )
  if (response.amountsAreMinorUnits !== true) {
    throw new Error(
      "Invalid API response: financial report amountsAreMinorUnits must be true.",
    )
  }
  return {
    from: requireString(response, "from", "financial report"),
    to: requireString(response, "to", "financial report"),
    amountsAreMinorUnits: true,
    payments: parseReportRows(response.payments, "financial report payments"),
    transactions: parseReportRows(
      response.transactions,
      "financial report transactions",
    ),
  }
}

export async function getExpiredPendingCheckouts(
  pagination: CursorPaginationOptions = {},
): Promise<ExpiredPendingCheckoutPage> {
  const query = new URLSearchParams()
  if (pagination.limit !== undefined) {
    query.set("limit", String(pagination.limit))
  }
  if (pagination.cursor) query.set("cursor", pagination.cursor)
  const suffix = query.size ? `?${query.toString()}` : ""
  const response = await authenticatedRequest<unknown>(
    `/admin/pending-checkouts${suffix}`,
    {},
    { unwrapEnvelope: false },
  )
  const page = parseCursorPage(response, "expired pending checkouts")
  return {
    items: expectArray(page.items, "expired pending checkouts").map(
      parseExpiredPendingCheckout,
    ),
    nextCursor: page.nextCursor,
    hasMore: page.hasMore,
  }
}

export async function expirePendingCheckout(
  orderId: string,
  reason: string,
  idempotencyKey = createIdempotencyKey(),
): Promise<ExpirePendingCheckoutResult> {
  const response = expectRecord(
    await authenticatedRequest<unknown>(
      `/admin/pending-checkouts/${encodeURIComponent(orderId)}/expire`,
      {
        method: "POST",
        headers: { "idempotency-key": idempotencyKey },
        body: JSON.stringify({ reason }),
      },
    ),
    "expired pending checkout response",
  )
  return {
    orderId: requireString(
      response,
      "orderId",
      "expired pending checkout response",
    ),
    status: requireOneOf(
      response,
      "status",
      ["cancelled"] as const,
      "expired pending checkout response",
    ),
    alreadyResolved: requireBoolean(
      response,
      "alreadyResolved",
      "expired pending checkout response",
    ),
  }
}

function parseReportRows(value: unknown, label: string): FinancialReportRow[] {
  return expectArray(value, label).map((item) => {
    const row = expectRecord(item, label)
    const amount = row.amountMinor
    const amountMinor =
      typeof amount === "number"
        ? amount
        : typeof amount === "string" && amount.trim() !== ""
          ? Number(amount)
          : Number.NaN
    if (!Number.isFinite(amountMinor)) {
      throw new Error(
        `Invalid API response: ${label}.amountMinor must be a finite number.`,
      )
    }
    return {
      currency: requireString(row, "currency", label),
      status: requireString(row, "status", label),
      count: requireNumber(row, "count", label),
      amountMinor,
    }
  })
}

function parseExpiredPendingCheckout(value: unknown): ExpiredPendingCheckout {
  const checkout = expectRecord(value, "expired pending checkout")
  return {
    id: requireString(checkout, "id", "expired pending checkout"),
    buyerEmail: requireNullableString(
      checkout,
      "buyerEmail",
      "expired pending checkout",
    ),
    eventTicketTypeId: requireString(
      checkout,
      "eventTicketTypeId",
      "expired pending checkout",
    ),
    eventTitle: requireString(
      checkout,
      "eventTitle",
      "expired pending checkout",
    ),
    ticketTypeName: requireString(
      checkout,
      "ticketTypeName",
      "expired pending checkout",
    ),
    quantity: requireNumber(checkout, "quantity", "expired pending checkout"),
    status: requireOneOf(
      checkout,
      "status",
      ["pending", "verification_pending"] as const,
      "expired pending checkout",
    ),
    reservationExpiresAt: requireString(
      checkout,
      "reservationExpiresAt",
      "expired pending checkout",
    ),
    createdAt: requireString(checkout, "createdAt", "expired pending checkout"),
  }
}

function parseDeadLetterEvent(value: unknown): AdminDeadLetterEvent {
  const item = expectRecord(value, "dead-letter outbox event")
  return {
    id: requireString(item, "id", "dead-letter outbox event"),
    eventName: requireString(item, "eventName", "dead-letter outbox event"),
    aggregateId: requireNullableString(
      item,
      "aggregateId",
      "dead-letter outbox event",
    ),
    status: requireString(item, "status", "dead-letter outbox event"),
    attempts: requireNumber(item, "attempts", "dead-letter outbox event"),
    maxAttempts: requireNumber(item, "maxAttempts", "dead-letter outbox event"),
    nextAttemptAt: requireString(
      item,
      "nextAttemptAt",
      "dead-letter outbox event",
    ),
    createdAt: requireString(item, "createdAt", "dead-letter outbox event"),
    updatedAt: requireString(item, "updatedAt", "dead-letter outbox event"),
  }
}

export async function getAdminDeadLetters(
  pagination: CursorPaginationOptions = {},
): Promise<AdminDeadLetterPage> {
  const query = new URLSearchParams()
  if (pagination.limit !== undefined) {
    query.set("limit", String(pagination.limit))
  }
  if (pagination.cursor) query.set("cursor", pagination.cursor)
  const suffix = query.size ? `?${query.toString()}` : ""
  const response = await authenticatedRequest<unknown>(
    `/admin/infrastructure/dead-letters${suffix}`,
    {},
    { unwrapEnvelope: false },
  )
  const page = parseCursorPage(response, "dead-letter outbox events")
  return {
    items: expectArray(page.items, "dead-letter outbox events").map(
      parseDeadLetterEvent,
    ),
    nextCursor: page.nextCursor,
    hasMore: page.hasMore,
  }
}

export async function redriveAdminDeadLetter(
  id: string,
  reason: string,
  idempotencyKey = createIdempotencyKey(),
): Promise<AdminDeadLetterEvent> {
  const response = expectRecord(
    await authenticatedRequest<unknown>(
      `/admin/infrastructure/dead-letters/${encodeURIComponent(id)}/redrive`,
      {
        method: "POST",
        headers: { "idempotency-key": idempotencyKey },
        body: JSON.stringify({ reason }),
      },
    ),
    "dead-letter redrive response",
  )
  return parseDeadLetterEvent(response)
}

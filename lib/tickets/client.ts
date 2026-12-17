import { authenticatedRequest } from "../auth/request"
import {
  expectArray,
  expectRecord,
  parseCursorPage,
  requireNumber,
  requireOneOf,
  requireString,
} from "../api/parse"
import type {
  DashboardTicket,
  EventTicket,
  TicketPage,
  TicketStatus,
  EventTicketSwapBoard,
  EventTicketSwapResult,
} from "./types"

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

function parseTicket(value: unknown): EventTicket {
  const ticket = expectRecord(value, "ticket")
  return {
    id: requireString(ticket, "id", "ticket"),
    orderId: requireString(ticket, "orderId", "ticket"),
    code: requireString(ticket, "code", "ticket"),
    status: requireOneOf(
      ticket,
      "status",
      [
        "issued",
        "redeemed",
        "cancelled",
        "expired",
        "resold",
        "swapped",
      ] as const satisfies readonly TicketStatus[],
      "ticket",
    ),
    createdAt: requireString(ticket, "createdAt", "ticket"),
    buyerId: nullableString(ticket, "buyerId", "ticket"),
    sellerId: nullableString(ticket, "sellerId", "ticket"),
    listingId: nullableString(ticket, "listingId", "ticket"),
    eventTicketTypeId: nullableString(ticket, "eventTicketTypeId", "ticket"),
    admissionId: nullableString(ticket, "admissionId", "ticket"),
    eventId: nullableString(ticket, "eventId", "ticket"),
    expiresAt: nullableString(ticket, "expiresAt", "ticket"),
    checkInToken: nullableString(ticket, "checkInToken", "ticket"),
    eventTitle: nullableString(ticket, "eventTitle", "ticket"),
    eventStartsAt: nullableString(ticket, "eventStartsAt", "ticket"),
    eventEndsAt: nullableString(ticket, "eventEndsAt", "ticket"),
    ticketTypeName: nullableString(ticket, "ticketTypeName", "ticket"),
    venue: nullableString(ticket, "venue", "ticket"),
    parentTicketId: nullableString(ticket, "parentTicketId", "ticket"),
    resaleLocked:
      typeof ticket.resaleLocked === "boolean" ? ticket.resaleLocked : false,
    resaleListingId: nullableString(ticket, "resaleListingId", "ticket"),
    swapLocked:
      typeof ticket.swapLocked === "boolean" ? ticket.swapLocked : false,
  }
}

function parseDashboardTicket(value: unknown): DashboardTicket {
  const ticket = expectRecord(value, "dashboard ticket")
  return {
    id: requireString(ticket, "id", "dashboard ticket"),
    itemType: requireOneOf(
      ticket,
      "itemType",
      ["ticket", "listing"] as const,
      "dashboard ticket",
    ),
    relationship: requireOneOf(
      ticket,
      "relationship",
      ["buyer", "seller"] as const,
      "dashboard ticket",
    ),
    eventTitle: requireString(ticket, "eventTitle", "dashboard ticket"),
    eventDate: nullableString(ticket, "eventDate", "dashboard ticket"),
    venue: nullableString(ticket, "venue", "dashboard ticket"),
    status: requireString(ticket, "status", "dashboard ticket"),
    quantity: requireNumber(ticket, "quantity", "dashboard ticket"),
    orderId: nullableString(ticket, "orderId", "dashboard ticket"),
    listingId: nullableString(ticket, "listingId", "dashboard ticket"),
    actionHref: nullableString(ticket, "actionHref", "dashboard ticket"),
  }
}

async function getCursorPage<T>(
  path: string,
  cursor: string | undefined,
  parseItem: (item: unknown) => T,
  label: string,
): Promise<TicketPage<T>> {
  const query = new URLSearchParams({ limit: "25" })
  if (cursor) query.set("cursor", cursor)
  const response = await authenticatedRequest<unknown>(
    `${path}?${query.toString()}`,
    {},
    { unwrapEnvelope: false },
  )
  const page = parseCursorPage(response, label)
  return {
    items: expectArray(page.items, `${label} data`).map(parseItem),
    nextCursor: page.nextCursor,
    hasMore: page.hasMore,
  }
}

export function getMyTickets(
  cursor?: string,
): Promise<TicketPage<EventTicket>> {
  return getCursorPage("/tickets", cursor, parseTicket, "tickets")
}

export function getMyTicketDashboard(
  cursor?: string,
): Promise<TicketPage<DashboardTicket>> {
  return getCursorPage(
    "/tickets/dashboard",
    cursor,
    parseDashboardTicket,
    "ticket dashboard",
  )
}

export async function getTicket(ticketId: string): Promise<EventTicket> {
  return parseTicket(
    await authenticatedRequest<unknown>(
      `/tickets/${encodeURIComponent(ticketId)}`,
    ),
  )
}

export type ResaleListingResult = {
  listingId: string
  ticketId: string
  price: number
  maxPrice: number
  payoutDate: string
  status: "listed"
}

type DelistTicketResaleResult = {
  ticketId: string
  listingId: string
  status: "delisted"
}

type CreateEventTicketSwapInput = {
  desiredTicketTypeId?: string
  targetUserId?: string
}

export type ResaleBatchListingResult = {
  listingId: string
  ticketIds: string[]
  admissionIds: string[]
  pricePerAdmit: number
  status: "listed"
}

export async function createTicketResaleBatch(
  ticketIds: string[],
  pricePerAdmit: number,
): Promise<ResaleBatchListingResult> {
  const value = await authenticatedRequest<unknown>(
    "/tickets/resell-batch",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": `ticket-resale-batch-${ticketIds.slice().sort().join("-")}-${pricePerAdmit}`,
      },
      body: JSON.stringify({ ticketIds, pricePerAdmit }),
    },
  )
  const record = expectRecord(value, "ticket resale batch")
  return {
    listingId: requireString(record, "listingId", "ticket resale batch"),
    ticketIds: expectArray(record.ticketIds, "ticket resale batch.ticketIds")
      .map((value) => requireString({ value }, "value", "ticket resale batch.ticketIds")),
    admissionIds: expectArray(record.admissionIds, "ticket resale batch.admissionIds")
      .map((value) => requireString({ value }, "value", "ticket resale batch.admissionIds")),
    pricePerAdmit: requireNumber(record, "pricePerAdmit", "ticket resale batch"),
    status: "listed",
  }
}

export async function createTicketResale(
  ticketId: string,
  price: number,
): Promise<ResaleListingResult> {
  const value = await authenticatedRequest<unknown>(
    `/tickets/${encodeURIComponent(ticketId)}/resell`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": `ticket-resale-${ticketId}-${price}`,
      },
      body: JSON.stringify({ price }),
    },
  )
  const record = expectRecord(value, "ticket resale listing")
  return {
    listingId: requireString(record, "listingId", "ticket resale listing"),
    ticketId: requireString(record, "ticketId", "ticket resale listing"),
    price: requireNumber(record, "price", "ticket resale listing"),
    maxPrice: requireNumber(record, "maxPrice", "ticket resale listing"),
    payoutDate: requireString(record, "payoutDate", "ticket resale listing"),
    status: "listed",
  }
}

export async function delistTicketResale(
  ticketId: string,
): Promise<DelistTicketResaleResult> {
  const value = await authenticatedRequest<unknown>(
    `/tickets/${encodeURIComponent(ticketId)}/resell`,
    { method: "DELETE" },
  )
  const record = expectRecord(value, "ticket resale delisting")
  return {
    ticketId: requireString(record, "ticketId", "ticket resale delisting"),
    listingId: requireString(record, "listingId", "ticket resale delisting"),
    status: "delisted",
  }
}

export async function getEventTicketSwaps(
  eventId: string,
): Promise<EventTicketSwapBoard> {
  const value = expectRecord(
    await authenticatedRequest<unknown>(
      `/tickets/swaps?eventId=${encodeURIComponent(eventId)}`,
    ),
    "event ticket swaps",
  )
  const ticketTypes = expectArray(
    value.ticketTypes,
    "event ticket swaps ticketTypes",
  )
  const offers = expectArray(value.offers, "event ticket swaps offers")
  if (typeof value.swapWindowOpen !== "boolean") {
    throw new Error(
      "Invalid API response: event ticket swaps.swapWindowOpen must be a boolean.",
    )
  }
  return {
    eventId: requireString(value, "eventId", "event ticket swaps"),
    eventTitle: requireString(value, "eventTitle", "event ticket swaps"),
    swapWindowOpen: value.swapWindowOpen,
    ticketTypes: ticketTypes.map((item) => {
      const type = expectRecord(item, "swap ticket type")
      return {
        id: requireString(type, "id", "swap ticket type"),
        name: requireString(type, "name", "swap ticket type"),
        price: requireNumber(type, "price", "swap ticket type"),
      }
    }),
    offers: offers.map((item) => {
      const offer = expectRecord(item, "ticket swap offer")
      if (typeof offer.isMine !== "boolean") {
        throw new Error(
          "Invalid API response: ticket swap offer.isMine must be a boolean.",
        )
      }
      return {
        id: requireString(offer, "id", "ticket swap offer"),
        offeredTicketTypeId: nullableString(
          offer,
          "offeredTicketTypeId",
          "ticket swap offer",
        ),
        offeredTicketTypeName: requireString(
          offer,
          "offeredTicketTypeName",
          "ticket swap offer",
        ),
        offeredFaceValue:
          typeof offer.offeredFaceValue === "number" &&
          Number.isFinite(offer.offeredFaceValue)
            ? offer.offeredFaceValue
            : null,
        desiredTicketTypeId: nullableString(
          offer,
          "desiredTicketTypeId",
          "ticket swap offer",
        ),
        desiredTicketTypeName: nullableString(
          offer,
          "desiredTicketTypeName",
          "ticket swap offer",
        ),
        desiredFaceValue:
          typeof offer.desiredFaceValue === "number" &&
          Number.isFinite(offer.desiredFaceValue)
            ? offer.desiredFaceValue
            : null,
        isMine: offer.isMine,
        myTicketId: nullableString(offer, "myTicketId", "ticket swap offer"),
        createdAt: requireString(offer, "createdAt", "ticket swap offer"),
      }
    }),
  }
}

export async function createEventTicketSwap(
  ticketId: string,
  input: CreateEventTicketSwapInput,
) {
  const value = expectRecord(
    await authenticatedRequest<unknown>(
      `/tickets/${encodeURIComponent(ticketId)}/swaps`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": `ticket-swap-${ticketId}-${input.desiredTicketTypeId ?? "any"}-${input.targetUserId ?? "open"}`,
        },
        body: JSON.stringify(input),
      },
    ),
    "ticket swap offer",
  )
  return {
    id: requireString(value, "id", "ticket swap offer"),
    status: requireString(value, "status", "ticket swap offer"),
    offeredFaceValue:
      typeof value.offeredFaceValue === "number" &&
      Number.isFinite(value.offeredFaceValue)
        ? value.offeredFaceValue
        : null,
    desiredFaceValue:
      typeof value.desiredFaceValue === "number" &&
      Number.isFinite(value.desiredFaceValue)
        ? value.desiredFaceValue
        : null,
  }
}

export async function acceptEventTicketSwap(offerId: string, ticketId: string) {
  const result = expectRecord(
    await authenticatedRequest<unknown>(
      `/tickets/swaps/${encodeURIComponent(offerId)}/accept`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": `ticket-swap-accept-${offerId}-${ticketId}`,
        },
        body: JSON.stringify({ ticketId }),
      },
    ),
    "ticket swap result",
  )
  const tickets = expectArray(result.tickets, "ticket swap result tickets")
  return {
    offerId: requireString(result, "offerId", "ticket swap result"),
    status: requireOneOf(
      result,
      "status",
      ["completed"] as const,
      "ticket swap result",
    ),
    offeredFaceValue:
      typeof result.offeredFaceValue === "number" &&
      Number.isFinite(result.offeredFaceValue)
        ? result.offeredFaceValue
        : null,
    desiredFaceValue:
      typeof result.desiredFaceValue === "number" &&
      Number.isFinite(result.desiredFaceValue)
        ? result.desiredFaceValue
        : null,
    tickets: tickets.map((value, index) => {
      const ticket = expectRecord(value, `ticket swap result ticket ${index}`)
      return {
        id: requireString(ticket, "id", `ticket swap result ticket ${index}`),
        parentTicketId: requireString(
          ticket,
          "parentTicketId",
          `ticket swap result ticket ${index}`,
        ),
        recipientUserId: requireString(
          ticket,
          "recipientUserId",
          `ticket swap result ticket ${index}`,
        ),
      }
    }),
  } satisfies EventTicketSwapResult
}

export async function cancelEventTicketSwap(offerId: string) {
  return expectRecord(
    await authenticatedRequest<unknown>(
      `/tickets/swaps/${encodeURIComponent(offerId)}`,
      { method: "DELETE" },
    ),
    "ticket swap cancellation",
  )
}

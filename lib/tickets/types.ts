export type TicketStatus = "issued" | "redeemed" | "cancelled" | "expired" | "resold" | "swapped"

export type EventTicket = {
  id: string
  orderId: string
  code: string
  status: TicketStatus
  createdAt: string
  buyerId: string | null
  sellerId: string | null
  listingId: string | null
  eventTicketTypeId: string | null
  admissionId: string | null
  eventId: string | null
  expiresAt: string | null
  checkInToken: string | null
  eventTitle: string | null
  eventStartsAt: string | null
  eventEndsAt: string | null
  ticketTypeName: string | null
  venue: string | null
  parentTicketId: string | null
  resaleLocked: boolean
  resaleListingId: string | null
  swapLocked: boolean
}

export type EventTicketSwap = {
  id: string
  offeredTicketTypeId: string | null
  offeredTicketTypeName: string
  offeredFaceValue: number | null
  desiredTicketTypeId: string | null
  desiredTicketTypeName: string | null
  desiredFaceValue: number | null
  isMine: boolean
  myTicketId: string | null
  createdAt: string
}

export type EventTicketSwapTicketType = {
  id: string
  name: string
  price: number
}

export type EventTicketSwapBoard = {
  eventId: string
  eventTitle: string
  swapWindowOpen: boolean
  ticketTypes: EventTicketSwapTicketType[]
  offers: EventTicketSwap[]
}

export type EventTicketSwapResult = {
  offerId: string
  status: "completed"
  offeredFaceValue: number | null
  desiredFaceValue: number | null
  tickets: Array<{
    id: string
    parentTicketId: string
    recipientUserId: string
  }>
}

export type DashboardTicket = {
  id: string
  itemType: "ticket" | "listing"
  relationship: "buyer" | "seller"
  eventTitle: string
  eventDate: string | null
  venue: string | null
  status: string
  quantity: number
  orderId: string | null
  listingId: string | null
  actionHref: string | null
}

export type TicketPage<T,> = {
  items: T[]
  nextCursor: string | null
  hasMore: boolean
}

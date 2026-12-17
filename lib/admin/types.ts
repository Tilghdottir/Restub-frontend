export type PlatformSummary = {
  users: number
  listings: number
  orders: number
  escrows: number
}

export type FinancialReportRow = {
  currency: string
  status: string
  count: number
  amountMinor: number
}

export type FinancialReport = {
  from: string
  to: string
  amountsAreMinorUnits: true
  payments: FinancialReportRow[]
  transactions: FinancialReportRow[]
}

export type ExpiredPendingCheckout = {
  id: string
  buyerEmail: string | null
  eventTicketTypeId: string
  eventTitle: string
  ticketTypeName: string
  quantity: number
  status: "pending" | "verification_pending"
  reservationExpiresAt: string
  createdAt: string
}

export type ExpiredPendingCheckoutPage = {
  items: ExpiredPendingCheckout[]
  nextCursor: string | null
  hasMore: boolean
}

export type ExpirePendingCheckoutResult = {
  orderId: string
  status: "cancelled"
  alreadyResolved: boolean
}

export type AdminDeadLetterEvent = {
  id: string
  eventName: string
  aggregateId: string | null
  status: string
  attempts: number
  maxAttempts: number
  nextAttemptAt: string
  createdAt: string
  updatedAt: string
}

export type AdminDeadLetterPage = {
  items: AdminDeadLetterEvent[]
  nextCursor: string | null
  hasMore: boolean
}

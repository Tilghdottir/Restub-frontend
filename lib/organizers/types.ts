export type OrganizerStatus = "pending" | "approved" | "suspended" | "rejected"

export type OrganizerProfile = {
  id: string
  userId: string
  displayName: string
  status: OrganizerStatus
  reviewedBy: string | null
  reviewedAt: string | null
  reviewNote: string | null
  createdAt: string
  updatedAt: string
}

export type OrganizerMemberRole = "owner" | "manager" | "finance"

export type OrganizerMember = {
  organizerProfileId: string
  userId: string
  email: string | null
  firstName: string | null
  lastName: string | null
  role: OrganizerMemberRole
  createdAt: string
}

export type EventStatus = "draft" | "published" | "cancelled"

export type EventTicketType = {
  id: string
  eventId?: string
  name: string
  description: string | null
  price: number
  currency: string
  availableQuantity: number
  splittable: boolean
  minPurchaseQty: number
  allowOrphan: boolean
  stepQty: number
  maxPerBuyer: number | null
  totalQuantity?: number
  soldQuantity?: number
  reservedQuantity?: number
  saleStartsAt: string | null
  saleEndsAt: string | null
  maxPerOrder: number
  active?: boolean
  createdAt?: string
  updatedAt?: string
}

export type PublicOrganizerProfileSummary = {
  displayName: string
  primaryFeeBps?: number
  primaryFeeBearer?: "buyer" | "organizer"
}

export type OrganizerEvent = {
  id: string
  organizerProfileId: string
  title: string
  slug: string
  coverImageUrl: string | null
  city: string | null
  description: string | null
  venue: string
  address: string | null
  startsAt: string
  endsAt: string
  currency: string
  status: EventStatus
  publishedAt: string | null
  cancelledAt: string | null
  cancellationReason: string | null
  resaleEnabled: boolean
  resaleMaxPriceBps: number
  resaleCutoffHours: number
  resaleRoyaltyBps: number
  createdAt: string
  updatedAt: string
  organizerProfile?: PublicOrganizerProfileSummary
  ticketTypes?: EventTicketType[]
}

export type OrganizerConnectStatus = {
  accountId: string | null
  transfersStatus: string | null
  payoutsStatus: string | null
  readyForPublish: boolean
}

export type OrganizerPayoutFeeConfig = {
  primaryFeeBps: number
  primaryFeeBearer: "buyer" | "organizer"
  settlementDelayHours: number
}

export type OrganizerPayoutTotals = {
  currency: string
  amountsAreMinorUnits: boolean
  grossTicketSalesMinor: string
  platformFeesMinor: string
  netOrganizerRevenueMinor: string
  heldAmountMinor: string
  pendingReleaseAmountMinor: string
  settledAmountMinor: string
  refundedAmountMinor: string
}

export type OrganizerEventPayoutRow = {
  eventId: string
  title: string
  status: EventStatus
  endsAt: string
  scheduledPayoutAt: string
  grossMinor: string
  platformFeeMinor: string
  netMinor: string
  heldCount: number
  pendingReleaseCount: number
  settledCount: number
  refundedCount: number
}

export type OrganizerPayoutSummary = {
  organizerProfileId: string
  displayName: string
  connectAccount: OrganizerConnectStatus
  feeConfig: OrganizerPayoutFeeConfig
  totals: OrganizerPayoutTotals
  events: OrganizerEventPayoutRow[]
}

export type OrganizerOnboardingResult = {
  accountId: string
  transfersStatus: string
  payoutsStatus: string
  onboardingUrl: string
}

export type EventSalesSummary = {
  eventId: string
  currency: string
  amountsAreWholeNaira: true
  paidOrderCount: number
  ticketsSold: number
  grossSales: number
  ticketTypes: Array<Pick<EventTicketType, "id" | "name" | "price" | "totalQuantity" | "soldQuantity" | "reservedQuantity" | "availableQuantity" | "active">>
}

export type EventStaff = {
  userId: string
  assignedBy: string
  createdAt: string
  expiresAt: string
  firstName: string | null
  lastName: string | null
  email: string | null
}

export type EventStaffInvitation = {
  id: string
  email: string
  invitedBy: string
  createdAt: string
  expiresAt: string
}

export type OrganizerApplication = OrganizerProfile & {
  user?: {
    id: string
    email: string
    firstName: string | null
    lastName: string | null
  }
}

export type CreateOrganizerEvent = {
  title: string
  venue: string
  startsAt: string
  endsAt: string
  description?: string
  address?: string
  resaleEnabled?: boolean
  resaleMaxPriceBps?: number
  resaleCutoffHours?: number
  resaleRoyaltyBps?: number
}

export type UpdateOrganizerEvent = Omit<Partial<CreateOrganizerEvent>, "description" | "address"> & {
  description?: string | null
  address?: string | null
}

export type CreateEventTicketType = {
  name: string
  price: number
  totalQuantity: number
  description?: string
  saleStartsAt?: string
  saleEndsAt?: string
  maxPerOrder?: number
  splittable?: boolean
  minPurchaseQty?: number
  allowOrphan?: boolean
  stepQty?: number
  maxPerBuyer?: number | null
}

export type UpdateEventTicketType = Omit<Partial<CreateEventTicketType>, "description" | "saleStartsAt" | "saleEndsAt"> & {
  description?: string | null
  saleStartsAt?: string | null
  saleEndsAt?: string | null
  active?: boolean
}

export type CheckInResult = {
  ticketId: string
  eventId: string
  status: "redeemed"
  checkedInAt: string
}

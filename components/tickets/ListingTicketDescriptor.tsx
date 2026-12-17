import {
  LISTING_TICKET_TYPE_LABELS,
  isTicketPackage,
} from "../../lib/listings/ticket-types"
import type { ListingTicketType } from "../../lib/listings/types"

export default function ListingTicketDescriptor({
  category,
  ticketType,
  includedAdmissions,
  className = "text-xs text-ink-secondary",
}: {
  category?: string
  ticketType?: ListingTicketType
  includedAdmissions?: number
  className?: string
}) {
  const resolvedType = ticketType ?? "general_admission"
  const isPackage = isTicketPackage(resolvedType)
  const parts = [
    category?.trim(),
    LISTING_TICKET_TYPE_LABELS[resolvedType],
    isPackage && includedAdmissions
      ? `${includedAdmissions} admissions per package`
      : "",
  ].filter(Boolean)

  return <p className={className}>{parts.join(" · ")}</p>
}

"use client"

import { ArrowRight, Minus, Plus } from "lucide-react"
import Button from "../../../../components/ui/Button"
import Badge from "../../../../components/ui/Badge"
import ListingTicketDescriptor from "../../../../components/tickets/ListingTicketDescriptor"
import type { ListingDetail } from "../../../../lib/listings/models"
import { isTicketPackage } from "../../../../lib/listings/ticket-types"
import { formatNaira } from "../../../../lib/money"

export default function CheckoutReviewSection({
  listing,
  quantity,
  onQuantityChange,
  onContinue,
}: {
  listing: ListingDetail
  quantity: number
  onQuantityChange: (quantity: number) => void
  onContinue: () => void
}) {
  const isPackage = isTicketPackage(listing.ticketType)
  const unitLabel = isPackage ? "package" : "ticket"

  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
          Step 1 of 2
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
          Review your order
        </h1>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <Badge variant="violet">Ticket listing</Badge>
            <p className="mt-3 font-display text-lg leading-snug font-bold text-ink">
              {listing.title}
            </p>
            {listing.description ? (
              <p className="mt-1 text-sm text-ink-secondary">
                {listing.description}
              </p>
            ) : null}
            <ListingTicketDescriptor
              className="mt-2 font-mono-data text-xs text-ink-muted"
              category={listing.ticketCategory}
              ticketType={listing.ticketType}
              includedAdmissions={listing.ticketDetails?.includedAdmissions}
            />
          </div>
          <div className="shrink-0 sm:text-right">
            <p className="font-mono-data text-lg font-bold text-ink">
              {formatNaira(listing.price)}
            </p>
            <p className="text-xs text-ink-muted">per {unitLabel}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-sm font-bold tracking-wide text-ink uppercase">
              {isPackage ? "Packages" : "Tickets"}
            </h2>
            <p className="mt-0.5 font-mono-data text-xs text-ink-muted">
              {listing.quantity} {unitLabel}
              {listing.quantity === 1 ? "" : "s"} available
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
              className="flex size-11 items-center justify-center rounded-xl border border-border-strong bg-card text-ink transition-colors hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            >
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <span className="min-w-[3ch] text-center font-mono-data text-base font-bold text-ink">
              {quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={quantity >= listing.quantity}
              onClick={() =>
                onQuantityChange(Math.min(listing.quantity, quantity + 1))
              }
              className="flex size-11 items-center justify-center rounded-xl border border-border-strong bg-card text-ink transition-colors hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            >
              <Plus className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <Button
        variant="primary"
        size="lg"
        fullWidth
        onClick={onContinue}
      >
        Continue to Contact Details
        <ArrowRight className="size-4" aria-hidden="true" />
      </Button>
    </div>
  )
}

"use client"

import { ShieldCheck } from "lucide-react"
import Button from "../../../../components/ui/Button"
import EventPosterArt from "../../../../components/ui/EventPosterArt"

const nairaFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
})

export default function ListingPreview({
  eventName,
  eventDate,
  eventVenue,
  ticketTypeLabel,
  ticketDetails,
  quantity,
  isPackage,
  showPrice,
  price,
  onPriceChange,
  isSubmitting,
  onPublish,
  publishDisabled,
  publishLabel,
}: {
  eventName: string
  eventDate: string
  eventVenue: string
  ticketTypeLabel: string
  ticketDetails: (string | undefined)[]
  quantity: number
  isPackage: boolean
  showPrice: boolean
  price: number
  onPriceChange: (price: number) => void
  isSubmitting: boolean
  onPublish: () => void
  publishDisabled: boolean
  publishLabel: string
}) {
  const unitLabel = isPackage ? "package" : "ticket"
  const metaLine = [eventDate, eventVenue]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" · ")

  return (
    <aside className="overflow-hidden rounded-2xl border border-stage-border bg-stage text-stage-ink lg:sticky lg:top-24 lg:self-start">
      <EventPosterArt
        seed={`preview:${eventName || "draft"}`}
        title={eventName || "Your event listing"}
        subtitle="Live Stub Preview"
        badge={ticketTypeLabel}
        dateLabel={`${quantity} ${unitLabel}${quantity === 1 ? "" : "s"}`}
        venue={metaLine || "Event date & venue"}
        variant="hero"
      />

      <div className="border-t border-dashed border-stage-border p-6">
        <div className="space-y-1.5 text-xs text-stage-muted">
          <p className="font-semibold text-stage-ink">{ticketTypeLabel}</p>
          {ticketDetails
            .filter((detail): detail is string => Boolean(detail))
            .map((detail) => (
              <p key={detail}>{detail}</p>
            ))}
          <p className="font-mono-data">
            {quantity} {unitLabel}
            {quantity === 1 ? "" : "s"} available
          </p>
        </div>

        {showPrice ? (
          <div className="mt-5 border-t border-dashed border-stage-border pt-5">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <label
                htmlFor="listing-price-input"
                className="text-xs font-semibold text-stage-ink"
              >
                {isPackage
                  ? "Price per package (NGN)"
                  : "Price per ticket (NGN)"}
              </label>
              <span className="font-mono-data text-lg font-bold text-lime">
                {nairaFormatter.format(price || 0)}
              </span>
            </div>
            <input
              id="listing-price-input"
              type="number"
              inputMode="numeric"
              min={0}
              max={21474836}
              step={1}
              required
              disabled={isSubmitting}
              value={price}
              onChange={(event) => onPriceChange(Number(event.target.value) || 0)}
              className="min-h-11 w-full rounded-xl border border-stage-border bg-stage-elevated px-3.5 py-2 font-mono-data text-base text-stage-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:opacity-60 sm:text-sm"
            />
            <Button
              variant="stage"
              size="lg"
              fullWidth
              disabled={publishDisabled}
              onClick={onPublish}
              className="mt-5"
            >
              {publishLabel}
            </Button>
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-stage-border bg-stage-elevated px-4 py-3 text-center text-xs text-stage-muted">
            Your asking price is set after ticket screening completes.
          </div>
        )}

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-stage-muted">
          <ShieldCheck className="size-3.5 text-success-dark" aria-hidden="true" />
          <span>No listing fees until your ticket sells</span>
        </div>
      </div>
    </aside>
  )
}

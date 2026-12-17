"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { ArrowLeft } from "lucide-react"
import SellerPageShell from "../../../../components/account/SellerPageShell"
import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import Badge from "../../../../components/ui/Badge"
import { buttonStyles } from "../../../../components/ui/Button"
import ResourceCard from "../../../../components/ui/ResourceCard"
import { Skeleton } from "../../../../components/ui/Skeleton"
import { formatNaira } from "../../../../lib/money"
import { getApiErrorMessage } from "../../../../lib/rtk-api"
import {
  isTicketPackage,
  LISTING_TICKET_TYPE_LABELS,
} from "../../../../lib/listings/ticket-types"
import type { ListingDetail } from "../../../../lib/listings/models"
import { useLazyGetMyListingByIdQuery } from "../../../../lib/listings/rtk"

export default function AccountListingDetailsPage() {
  const [fetchListing] = useLazyGetMyListingByIdQuery()
  const [listing, setListing] = useState<ListingDetail | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)

  const loadListing = useCallback(() => {
    const id = new URLSearchParams(window.location.search).get("id")
    if (!id) {
      setError("Listing ID is missing.")
      setLoading(false)
      return
    }

    setLoading(true)
    setError("")
    void fetchListing(id)
      .unwrap()
      .then(setListing)
      .catch((reason: unknown) => {
        setError(getApiErrorMessage(reason, "Unable to load listing."))
      })
      .finally(() => setLoading(false))
  }, [fetchListing])

  useEffect(() => {
    loadListing()
  }, [loadListing])

  return (
    <SellerPageShell
      eyebrow="Seller workspace"
      title="Listing details"
      headerAction={
        <Link
          href="/account/my-listings"
          className={buttonStyles({ variant: "secondary", size: "sm" })}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to listings
        </Link>
      }
    >
      {error ? (
        <ApiErrorNotice
          error={{ message: error }}
          fallback="Unable to load listing."
          onRetry={loadListing}
        />
      ) : loading || !listing ? (
        <ResourceCard>
          <div className="space-y-4" role="status" aria-label="Loading listing">
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
        </ResourceCard>
      ) : (
        <ResourceCard>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
              My listing
            </p>
            <Badge
              variant={
                listing.status === "published"
                  ? "success"
                  : listing.status === "rejected" || listing.status === "suspended"
                    ? "danger"
                    : "neutral"
              }
            >
              {listing.status}
            </Badge>
          </div>

          <h2 className="mt-2 font-display text-2xl font-bold text-ink">
            {listing.title}
          </h2>
          {listing.description ? (
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              {listing.description}
            </p>
          ) : null}

          <div className="mt-5 rounded-xl border border-border bg-canvas p-4">
            <p className="text-xs font-semibold text-ink">
              {listing.ticketCategory ?? "General Admission"} ·{" "}
              {
                LISTING_TICKET_TYPE_LABELS[
                  listing.ticketType ?? "general_admission"
                ]
              }
            </p>
            {listing.ticketDetails?.includedAdmissions ? (
              <p className="mt-1 font-mono-data text-xs text-ink-secondary">
                {listing.ticketDetails.includedAdmissions} admissions per
                package
              </p>
            ) : null}
          </div>

          <dl className="mt-6 grid gap-4 border-t border-dashed border-border pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs font-medium text-ink-muted">
                {isTicketPackage(listing.ticketType)
                  ? "Price per package"
                  : "Price per ticket"}
              </dt>
              <dd className="mt-1 font-mono-data text-base font-bold text-ink">
                {formatNaira(listing.price)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-ink-muted">
                {isTicketPackage(listing.ticketType) ? "Packages" : "Tickets"}
              </dt>
              <dd className="mt-1 font-mono-data text-base font-bold text-ink">
                {listing.quantity}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-ink-muted">Status</dt>
              <dd className="mt-1 text-sm font-semibold text-ink capitalize">
                {listing.status}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-ink-muted">Updated</dt>
              <dd className="mt-1 font-mono-data text-xs text-ink-secondary">
                {listing.updatedAt
                  ? new Date(listing.updatedAt).toLocaleString("en-NG")
                  : "—"}
              </dd>
            </div>
          </dl>
        </ResourceCard>
      )}
    </SellerPageShell>
  )
}

"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Layers, Search, X } from "lucide-react"
import ApiErrorNotice from "../../../../../components/ui/ApiErrorNotice"
import Badge, { type BadgeVariant } from "../../../../../components/ui/Badge"
import Button, { buttonStyles } from "../../../../../components/ui/Button"
import EmptyState from "../../../../../components/ui/EmptyState"
import ResourceCard from "../../../../../components/ui/ResourceCard"
import { Skeleton } from "../../../../../components/ui/Skeleton"
import { formatNaira } from "../../../../../lib/money"
import type { ListingSummary } from "../../../../../lib/listings/models"

type InventoryFilter = "all" | "published" | "draft" | "review"

function listingStatusLabel(
  status: "draft" | "published" | "suspended" | "rejected",
  manualReviewStatus?: "not_submitted" | "pending" | "approved" | "rejected",
  publicationBlockers: string[] = [],
): string {
  if (status === "published") return "Published"
  if (manualReviewStatus === "pending") return "Under review · not live"
  if (manualReviewStatus === "approved" && publicationBlockers.length > 0) {
    return "Approved · action needed"
  }
  if (manualReviewStatus === "approved") return "Approved · ready to publish"
  if (manualReviewStatus === "rejected")
    return "Review rejected · replace evidence"
  if (status === "suspended") return "Suspended"
  if (status === "rejected") return "Rejected"
  return "Draft · continue setup"
}

function listingBadgeVariant(
  status: "draft" | "published" | "suspended" | "rejected",
  manualReviewStatus?: "not_submitted" | "pending" | "approved" | "rejected",
  publicationBlockers: string[] = [],
): BadgeVariant {
  if (status === "published") return "success"
  if (status === "suspended" || status === "rejected" || manualReviewStatus === "rejected") {
    return "danger"
  }
  if (manualReviewStatus === "pending" || (manualReviewStatus === "approved" && publicationBlockers.length > 0)) {
    return "warning"
  }
  if (manualReviewStatus === "approved") return "violet"
  return "neutral"
}

export default function MyListingInventory({
  listings,
  error,
  isLoading,
}: {
  listings: ListingSummary[]
  error: unknown
  isLoading: boolean
}) {
  const [filter, setFilter] = useState<InventoryFilter>("all")
  const [searchQuery, setSearchQuery] = useState("")

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return listings.filter((listing) => {
      const matchesFilter =
        filter === "all"
          ? true
          : filter === "published"
            ? listing.status === "published"
            : filter === "review"
              ? listing.manualReviewStatus === "pending" ||
                listing.manualReviewStatus === "approved" ||
                listing.manualReviewStatus === "rejected"
              : listing.status === "draft"
      const matchesSearch =
        !q ||
        listing.eventTitle.toLowerCase().includes(q) ||
        (listing.ticketCategory ?? "").toLowerCase().includes(q) ||
        (listing.venue ?? "").toLowerCase().includes(q)
      return matchesFilter && matchesSearch
    })
  }, [filter, listings, searchQuery])

  return (
    <section aria-labelledby="seller-listings-heading">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono-data text-[11px] font-semibold tracking-wider text-violet uppercase">
            Inventory and review
          </p>
          <h2
            id="seller-listings-heading"
            className="mt-1 font-display text-xl font-bold text-ink"
          >
            Listings
          </h2>
        </div>
      </div>

      <ApiErrorNotice error={error} fallback="Unable to load your listings." />

      {listings.length > 0 ? (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div role="group" aria-label="Filter listings" className="flex flex-wrap gap-2">
            {(
              [
                ["all", "All"],
                ["published", "Published"],
                ["draft", "Drafts"],
                ["review", "Under review"],
              ] as const
            ).map(([id, label]) => {
              const active = filter === id
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(id)}
                  className={[
                    "min-h-9 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
                    active
                      ? "border-ink bg-ink text-stage-ink"
                      : "border-border bg-card text-ink-secondary hover:border-border-strong hover:text-ink",
                  ].join(" ")}
                >
                  {label}
                </button>
              )
            })}
          </div>

          <search aria-label="Search my listings" className="w-full sm:max-w-xs">
            <div className="relative">
              <label htmlFor="seller-listings-search" className="sr-only">
                Search listings
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                id="seller-listings-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Filter by event or tier…"
                className="min-h-10 w-full rounded-xl border border-border-strong bg-card py-2 pr-9 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet"
              />
              {searchQuery ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                  className="absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted hover:bg-subtle hover:text-ink"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </search>
        </div>
      ) : null}

      {isLoading ? (
        <div role="status" aria-label="Loading listings" className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : listings.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No listings yet"
          description="List extra tickets securely with automated upload screening and escrow payouts."
          action={
            <Link
              href="/sell"
              className={buttonStyles({ variant: "primary", size: "md" })}
            >
              Start listing tickets
            </Link>
          }
        />
      ) : filteredListings.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching listings"
          description="Try clearing your search or selecting another status filter."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setFilter("all")
                setSearchQuery("")
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredListings.map((listing) => (
            <ResourceCard key={listing.id}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-display text-base font-bold text-ink">
                      {listing.eventTitle}
                    </h3>
                    <Badge
                      variant={listingBadgeVariant(
                        listing.status,
                        listing.manualReviewStatus,
                        listing.publicationBlockers,
                      )}
                    >
                      {listingStatusLabel(
                        listing.status,
                        listing.manualReviewStatus,
                        listing.publicationBlockers,
                      )}
                    </Badge>
                  </div>

                  <p className="mt-1.5 font-mono-data text-xs text-ink-secondary">
                    {listing.ticketCategory ?? "General Admission"} ·{" "}
                    {listing.quantity} ticket{listing.quantity === 1 ? "" : "s"}{" "}
                    ·{" "}
                    <span className="font-bold text-ink">
                      {formatNaira(listing.askingPrice)}
                    </span>
                  </p>

                  {listing.publicationBlockers?.length ? (
                    <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-warning">
                      {listing.publicationBlockers.map((blocker) => (
                        <li key={blocker}>{blocker}</li>
                      ))}
                    </ul>
                  ) : null}

                  {listing.manualReviewNote ? (
                    <p className="mt-2 text-xs font-medium text-danger">
                      Reviewer note: {listing.manualReviewNote}
                    </p>
                  ) : null}
                </div>

                {listing.status === "draft" ? (
                  <Link
                    href={`/sell?listingId=${encodeURIComponent(listing.id)}`}
                    className={buttonStyles({
                      variant: "primary",
                      size: "sm",
                    })}
                  >
                    {listing.manualReviewStatus === "pending"
                      ? "View review status"
                      : listing.manualReviewStatus === "approved"
                        ? listing.publicationBlockers?.length
                          ? "Complete next steps"
                          : "Publish listing"
                        : listing.manualReviewStatus === "rejected"
                          ? "Replace rejected files"
                          : "Continue draft"}
                  </Link>
                ) : (
                  <Link
                    href={`/account/listings?id=${encodeURIComponent(listing.id)}`}
                    className={buttonStyles({
                      variant: "secondary",
                      size: "sm",
                    })}
                  >
                    View listing
                  </Link>
                )}
              </div>
            </ResourceCard>
          ))}
        </div>
      )}
    </section>
  )
}

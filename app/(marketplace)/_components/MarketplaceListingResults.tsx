import Link from "next/link"
import { Search, Ticket } from "lucide-react"
import EventMetadata from "../../../components/events/EventMetadata"
import ApiErrorNotice from "../../../components/ui/ApiErrorNotice"
import Button from "../../../components/ui/Button"
import EmptyState from "../../../components/ui/EmptyState"
import EventPosterArt from "../../../components/ui/EventPosterArt"
import { ListingCardSkeleton } from "../../../components/ui/Skeleton"
import type { ListingSummary } from "../../../lib/listings/models"
import {
  LISTING_TICKET_TYPE_LABELS,
  isTicketPackage,
} from "../../../lib/listings/ticket-types"
import { formatNaira } from "../../../lib/money"

export default function MarketplaceListingResults({
  listings,
  isLoading,
  error,
  hasActiveFilters,
  hasMore,
  isLoadingMore,
  loadMoreError,
  onClearFilters,
  onRetry,
  onLoadMore,
}: {
  listings: ListingSummary[]
  isLoading: boolean
  error: string | null
  hasActiveFilters: boolean
  hasMore: boolean
  isLoadingMore: boolean
  loadMoreError: string | null
  onClearFilters: () => void
  onRetry: () => void
  onLoadMore: () => void
}) {
  if (isLoading) {
    return (
      <div
        aria-label="Loading resale listings"
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <ListingCardSkeleton key={index} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <ApiErrorNotice
        error={{ message: error }}
        fallback="Unable to load listings."
        onRetry={onRetry}
      />
    )
  }

  if (!listings.length) {
    return (
      <EmptyState
        icon={hasActiveFilters ? Search : Ticket}
        title={
          hasActiveFilters ? "No matching listings" : "No resale listings yet"
        }
        description={
          hasActiveFilters
            ? "Try clearing your search or switching ticket filters."
            : "Check back shortly or browse live primary events from organizers."
        }
        action={
          hasActiveFilters ? (
            <Button variant="secondary" size="sm" onClick={onClearFilters}>
              Clear filters
            </Button>
          ) : undefined
        }
      />
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>

      {hasMore ? (
        <div className="mt-10 text-center">
          {loadMoreError ? (
            <p className="mb-3 text-sm font-medium text-danger" role="alert">
              Unable to load more listings. {loadMoreError}
            </p>
          ) : null}
          <Button
            variant="secondary"
            size="lg"
            onClick={onLoadMore}
            disabled={isLoadingMore}
          >
            {isLoadingMore ? "Loading…" : "Load more listings"}
          </Button>
        </div>
      ) : null}
    </>
  )
}

function ListingCard({ listing }: { listing: ListingSummary }) {
  const isPackage = isTicketPackage(listing.ticketType)
  const typeLabel =
    listing.ticketCategory?.trim() ||
    LISTING_TICKET_TYPE_LABELS[listing.ticketType ?? "general_admission"]
  const lowStock = listing.quantity <= 3

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-150 hover:-translate-y-0.5 hover:border-ink focus-within:ring-2 focus-within:ring-violet focus-within:ring-offset-2">
      <div className="relative aspect-[16/10] overflow-hidden bg-stage">
        <EventPosterArt
          seed={listing.id}
          title={listing.eventTitle}
          badge={lowStock ? "Low stock" : typeLabel}
          dateLabel={listing.quantity <= 20 ? `${listing.quantity} left` : undefined}
          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="truncate font-mono-data text-[11px] font-medium tracking-wide text-violet uppercase">
          {typeLabel}
        </p>
        <h3 className="mt-1 line-clamp-2 font-display text-base leading-snug font-bold text-ink">
          <Link
            href={`/listings/${encodeURIComponent(listing.id)}`}
            className="after:absolute after:inset-0 focus:outline-none"
          >
            {listing.eventTitle}
          </Link>
        </h3>
        <p className="mt-0.5 font-mono-data text-xs text-ink-muted">
          {listing.quantity} {isPackage ? "package" : "ticket"}
          {listing.quantity === 1 ? "" : "s"} available
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-dashed border-border pt-3.5">
          <EventMetadata
            event={{
              date: listing.date || "Date TBA",
              time: "",
              venue: listing.venue || "Online marketplace",
            }}
            variant="card"
          />
          <div className="shrink-0 text-right">
            <p className="text-[10px] font-medium text-ink-muted uppercase">
              from
            </p>
            <span className="font-mono-data text-base font-bold text-ink">
              {formatNaira(listing.askingPrice)}
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}

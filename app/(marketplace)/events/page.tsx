"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Calendar, MapPin, RefreshCw, Search, Ticket, X } from "lucide-react"
import Header from "../../../components/ui/Header"
import ApiErrorNotice from "../../../components/ui/ApiErrorNotice"
import Button from "../../../components/ui/Button"
import EmptyState from "../../../components/ui/EmptyState"
import EventPosterArt from "../../../components/ui/EventPosterArt"
import { EventCardSkeleton } from "../../../components/ui/Skeleton"
import MarketplaceFooter from "../_components/MarketplaceFooter"
import { formatNaira } from "../../../lib/money"
import { useGetPublicOrganizerEventsQuery } from "../../../lib/organizers/rtk"

function formatEventDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date)
}

export default function OrganizerEventsBrowsePage() {
  const {
    data: events = [],
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetPublicOrganizerEventsQuery()
  const [searchQuery, setSearchQuery] = useState("")

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return events
    return events.filter(
      (event) =>
        event.title.toLowerCase().includes(q) ||
        event.venue.toLowerCase().includes(q) ||
        (event.address ?? "").toLowerCase().includes(q) ||
        (event.organizerProfile?.displayName ?? "").toLowerCase().includes(q),
    )
  }, [events, searchQuery])

  return (
    <div className="min-h-screen bg-canvas">
      <Header />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <section className="relative mb-8 overflow-hidden rounded-3xl border border-stage-border bg-stage p-6 text-stage-ink sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 right-0 size-64 rounded-full bg-violet/30 blur-3xl"
          />
          <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-data text-[11px] font-semibold tracking-wider text-lime uppercase">
                Primary tickets
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-stage-ink sm:text-4xl">
                Discover events
              </h1>
              <p className="mt-2 max-w-xl text-sm text-stage-muted">
                Buy general-admission tickets directly from verified event
                organizers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              aria-label="Refresh events"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-stage-border bg-stage-elevated px-4 py-2 text-xs font-semibold text-stage-ink transition-colors hover:border-stage-muted disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
            >
              <RefreshCw
                className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              {isFetching ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </section>

        <search aria-label="Search primary events" className="mb-6">
          <div className="relative max-w-xl">
            <label htmlFor="events-search" className="sr-only">
              Search events, venues, or organizers
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="events-search"
              type="search"
              placeholder="Search events, venues, or organizers…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              className="min-h-12 w-full rounded-2xl border border-border-strong bg-card py-2.5 pr-11 pl-10 text-base sm:text-sm text-ink placeholder:text-ink-muted transition-colors hover:border-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </search>

        {error ? (
          <ApiErrorNotice
            error={error}
            fallback="Events could not be loaded. Please try again."
            onRetry={() => void refetch()}
          />
        ) : isLoading ? (
          <div
            role="status"
            aria-label="Loading events"
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <EventCardSkeleton key={index} />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <EmptyState
            icon={searchQuery ? Search : Ticket}
            title={
              searchQuery ? "No events match your search" : "No upcoming events yet"
            }
            description={
              searchQuery
                ? "Try searching a different event title, venue, or organizer."
                : "Check back soon for primary tickets from ReStub organizers."
            }
            action={
              searchQuery ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSearchQuery("")}
                >
                  Clear search
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => {
              const lowestPrice = event.ticketTypes?.reduce<number | null>(
                (lowest, ticket) =>
                  lowest === null
                    ? ticket.price
                    : Math.min(lowest, ticket.price),
                null,
              )
              const available = event.ticketTypes?.reduce(
                (total, ticket) => total + ticket.availableQuantity,
                0,
              )
              const organizerName =
                event.organizerProfile?.displayName ?? "ReStub event"

              return (
                <article
                  key={event.id}
                  className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-150 hover:-translate-y-0.5 hover:border-ink focus-within:ring-2 focus-within:ring-violet focus-within:ring-offset-2"
                >
                  <div className="aspect-[16/9] overflow-hidden bg-stage">
                    <EventPosterArt
                      seed={event.id}
                      title={event.title}
                      subtitle={organizerName}
                      badge="Primary"
                      dateLabel={
                        available !== undefined
                          ? `${available} left`
                          : undefined
                      }
                      className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="font-mono-data text-[11px] font-medium tracking-wider text-violet uppercase">
                      {organizerName}
                    </p>
                    <h2 className="mt-1 font-display text-xl leading-snug font-bold text-ink">
                      <Link
                        href={`/events/${encodeURIComponent(event.id)}`}
                        className="after:absolute after:inset-0 focus:outline-none"
                      >
                        {event.title}
                      </Link>
                    </h2>

                    <div className="mt-3 space-y-1.5 text-sm text-ink-secondary">
                      <p className="flex items-center gap-2">
                        <MapPin
                          className="size-3.5 shrink-0 text-ink-muted"
                          aria-hidden="true"
                        />
                        <span className="truncate">{event.venue}</span>
                      </p>
                      <p className="flex items-center gap-2 font-mono-data text-xs">
                        <Calendar
                          className="size-3.5 shrink-0 text-ink-muted"
                          aria-hidden="true"
                        />
                        <span>{formatEventDate(event.startsAt)}</span>
                      </p>
                    </div>

                    {event.description ? (
                      <p className="mt-3 line-clamp-2 text-sm text-ink-secondary">
                        {event.description}
                      </p>
                    ) : null}

                    <div className="mt-auto flex items-end justify-between gap-3 border-t border-dashed border-border pt-4">
                      <span className="font-mono-data text-xs text-ink-muted">
                        {available ?? 0} available
                      </span>
                      <span className="font-mono-data text-sm font-bold text-ink">
                        {lowestPrice === null || lowestPrice === undefined
                          ? "Tickets unavailable"
                          : `From ${formatNaira(lowestPrice)}`}
                      </span>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      <MarketplaceFooter />
    </div>
  )
}

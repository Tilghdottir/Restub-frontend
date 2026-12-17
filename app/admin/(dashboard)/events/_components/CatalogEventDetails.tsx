"use client"

import { CalendarCog, ExternalLink } from "lucide-react"
import AdminDetail from "../../../../../components/admin/AdminDetail"
import Badge from "../../../../../components/ui/Badge"
import { buttonStyles } from "../../../../../components/ui/Button"
import EmptyState from "../../../../../components/ui/EmptyState"
import type { CatalogEvent } from "../../../../../lib/events/models"

export default function CatalogEventDetails({
  selected,
  duplicates,
  isLoading,
  formatDate,
  getEventDate,
  safeExternalUrl,
}: {
  selected: CatalogEvent | null
  duplicates: CatalogEvent[]
  isLoading: boolean
  formatDate: (value: string | null) => string
  getEventDate: (event: CatalogEvent) => string | null
  safeExternalUrl: (value: string) => string | null
}) {
  if (!selected) {
    return (
      <EmptyState
        icon={CalendarCog}
        title={isLoading ? "Loading event details…" : "No event selected"}
        description={
          isLoading
            ? "Fetching event catalog metadata."
            : "Select an event from the list to view partner metadata and duplicate matches."
        }
      />
    )
  }

  const sourceUrl = safeExternalUrl(selected.url)

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="border-b border-border p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono-data text-xs text-ink-muted">
              {selected.id}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-ink">
              {selected.name}
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              {selected.venue ?? "Venue not provided"} ·{" "}
              {formatDate(getEventDate(selected))}
            </p>
          </div>
          <Badge variant={selected.resaleEnabled ? "success" : "neutral"}>
            {selected.resaleEnabled ? "Resale enabled" : "Resale disabled"}
          </Badge>
        </div>
      </div>

      <dl className="grid gap-x-8 gap-y-5 p-5 sm:grid-cols-2 sm:p-6">
        <AdminDetail label="Ticketing partner" value={selected.partnerSlug} />
        <AdminDetail
          label="Source event ID"
          value={selected.externalEventId}
          mono
        />
        <AdminDetail
          label="Address"
          value={selected.address ?? "Not provided"}
        />
        <AdminDetail
          label="Price range"
          value={
            selected.priceRange ??
            (selected.currency ? selected.currency : "Not provided")
          }
          mono
        />
        <AdminDetail
          label="Last partner sync"
          value={formatDate(selected.lastScrapedAt)}
        />
        <div>
          <dt className="font-mono-data text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            Source
          </dt>
          <dd className="mt-1.5">
            {sourceUrl ? (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noreferrer"
                className={buttonStyles({ variant: "secondary", size: "sm" })}
              >
                <span>Open partner event</span>
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            ) : (
              <span className="text-sm text-ink-secondary">
                No secure source link
              </span>
            )}
          </dd>
        </div>
      </dl>

      <div className="border-t border-border p-5 sm:p-6">
        <h3 className="font-mono-data text-xs font-semibold tracking-wider text-ink uppercase">
          Ticket categories
        </h3>
        {selected.tickets.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {selected.tickets.map((ticket, index) => (
              <li key={`${ticket.name}-${index}`}>
                <Badge variant="neutral">{ticket.name}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink-secondary">
            No ticket categories provided by the partner.
          </p>
        )}
        {selected.description ? (
          <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-ink-secondary">
            {selected.description}
          </p>
        ) : null}
      </div>

      {duplicates.length > 0 ? (
        <div className="border-t border-border bg-warning-soft/30 p-5 sm:p-6">
          <h3 className="font-mono-data text-xs font-semibold tracking-wider text-ink uppercase">
            Potential duplicate matches
          </h3>
          <p className="mt-1 text-xs text-ink-secondary">
            Heuristic only: same venue, within 24 hours, and similar title.
            Verify before taking action.
          </p>
          <ul className="mt-3 space-y-2">
            {duplicates.map((event) => (
              <li
                key={event.id}
                className="rounded-xl border border-warning-border bg-card px-3.5 py-2.5 text-xs text-ink"
              >
                <span className="font-semibold">{event.name}</span> ·{" "}
                <span className="font-mono-data uppercase text-ink-secondary">
                  {event.partnerSlug}
                </span>{" "}
                · {formatDate(getEventDate(event))}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}

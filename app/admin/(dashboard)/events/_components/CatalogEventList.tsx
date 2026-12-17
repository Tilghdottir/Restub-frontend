"use client"

import Badge from "../../../../../components/ui/Badge"
import type { CatalogEvent } from "../../../../../lib/events/models"

export default function CatalogEventList({
  events,
  filteredEvents,
  selectedId,
  search,
  isLoading,
  onSearchChange,
  onSelect,
  formatDate,
  getEventDate,
  isPotentialDuplicate,
}: {
  events: CatalogEvent[]
  filteredEvents: CatalogEvent[]
  selectedId: string | null
  search: string
  isLoading: boolean
  onSearchChange: (value: string) => void
  onSelect: (id: string) => void
  formatDate: (value: string | null) => string
  getEventDate: (event: CatalogEvent) => string | null
  isPotentialDuplicate: (
    candidate: CatalogEvent,
    selected: CatalogEvent,
  ) => boolean
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="border-b border-border p-4">
        <label
          htmlFor="catalog-search"
          className="font-mono-data text-xs font-semibold tracking-wider text-ink uppercase"
        >
          Search catalog
        </label>
        <input
          id="catalog-search"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Event, venue, or partner"
          className="mt-2 min-h-10 w-full rounded-xl border border-border-strong bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-violet"
        />
        <p className="mt-2 font-mono-data text-[11px] text-ink-muted">
          {filteredEvents.length} events
        </p>
      </div>

      {isLoading ? (
        <p className="px-4 py-6 text-sm text-ink-secondary">
          Loading live events…
        </p>
      ) : filteredEvents.length === 0 ? (
        <p className="px-4 py-6 text-sm text-ink-secondary">
          {events.length === 0
            ? "The backend returned no catalog events."
            : "No events match this search."}
        </p>
      ) : (
        <ul className="divide-y divide-border xl:max-h-[720px] xl:overflow-y-auto">
          {filteredEvents.map((event) => {
            const isSelected = selectedId === event.id
            const isDuplicate = events.some((candidate) =>
              isPotentialDuplicate(candidate, event),
            )
            return (
              <li key={event.id}>
                <button
                  type="button"
                  onClick={() => onSelect(event.id)}
                  aria-pressed={isSelected}
                  className={`w-full border-l-4 px-4 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-violet ${
                    isSelected
                      ? "border-l-violet bg-violet-soft/60"
                      : "border-l-transparent bg-card hover:bg-subtle"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-ink">
                        {event.name}
                      </p>
                      <p className="mt-1 text-xs text-ink-secondary">
                        {event.venue ?? "Venue not provided"} ·{" "}
                        {formatDate(getEventDate(event))}
                      </p>
                      <p className="mt-1 font-mono-data text-[11px] text-ink-muted uppercase">
                        {event.partnerSlug}
                      </p>
                    </div>
                    {isDuplicate ? (
                      <Badge variant="warning" className="shrink-0 uppercase">
                        Possible duplicate
                      </Badge>
                    ) : null}
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

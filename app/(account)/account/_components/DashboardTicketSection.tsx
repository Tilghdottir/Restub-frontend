"use client"

import Link from "next/link"
import { Ticket } from "lucide-react"
import type { DashboardTicketSummary } from "../../../../lib/account-data/types"
import { buttonStyles } from "../../../../components/ui/Button"
import EmptyState from "../../../../components/ui/EmptyState"
import ResourceCard from "../../../../components/ui/ResourceCard"
import { Skeleton } from "../../../../components/ui/Skeleton"
import DashboardTicketRow from "./DashboardTicketRow"

const filters = ["All", "Upcoming", "Transferred", "Past"] as const
type TicketFilter = (typeof filters)[number]

export default function DashboardTicketSection({
  activeFilter,
  onFilterChange,
  isLoading,
  hasError,
  tickets,
}: {
  activeFilter: TicketFilter
  onFilterChange: (filter: TicketFilter) => void
  isLoading: boolean
  hasError: boolean
  tickets: DashboardTicketSummary[]
}) {
  return (
    <section aria-labelledby="tickets-heading">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono-data text-[11px] font-semibold tracking-wider text-violet uppercase">
            Your tickets
          </p>
          <h2
            id="tickets-heading"
            className="mt-1 scroll-mt-20 font-display text-xl font-bold text-ink"
          >
            My tickets
          </h2>
        </div>
        <Link
          href="/account/tickets"
          className="text-xs font-semibold text-ink underline decoration-violet underline-offset-4 hover:text-violet"
        >
          Open ticket library
        </Link>
      </div>

      <div
        role="group"
        aria-label="Filter tickets"
        className="mb-4 flex gap-2 overflow-x-auto pb-1"
      >
        {filters.map((filter) => {
          const active = activeFilter === filter
          return (
            <button
              key={filter}
              type="button"
              aria-pressed={active}
              onClick={() => onFilterChange(filter)}
              className={[
                "min-h-9 shrink-0 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
                active
                  ? "border-ink bg-ink text-stage-ink"
                  : "border-border bg-card text-ink-secondary hover:border-border-strong hover:text-ink",
              ].join(" ")}
            >
              {filter}
            </button>
          )
        })}
      </div>

      {isLoading ? (
        <div role="status" aria-label="Loading tickets" className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : hasError ? (
        <ResourceCard>
          <p className="text-sm text-ink-secondary">
            Your ticket list is unavailable right now.
          </p>
        </ResourceCard>
      ) : tickets.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title={
            activeFilter === "All"
              ? "No tickets yet"
              : `No ${activeFilter.toLowerCase()} tickets`
          }
          description="Purchased primary passes and resale tickets will appear here."
          action={
            activeFilter === "All" ? (
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/events"
                  className={buttonStyles({ variant: "primary", size: "sm" })}
                >
                  Find events
                </Link>
                <Link
                  href="/sell"
                  className={buttonStyles({ variant: "secondary", size: "sm" })}
                >
                  Sell a ticket
                </Link>
              </div>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <DashboardTicketRow key={ticket.id} ticket={ticket} />
          ))}
        </div>
      )}
    </section>
  )
}

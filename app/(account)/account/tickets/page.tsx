"use client"

import { skipToken } from "@reduxjs/toolkit/query"
import Link from "next/link"
import { useMemo, useState } from "react"
import { Calendar, MapPin, Search, Ticket, X } from "lucide-react"
import BuyerPageShell from "../../../../components/account/BuyerPageShell"
import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import Badge, { type BadgeVariant } from "../../../../components/ui/Badge"
import Button, { buttonStyles } from "../../../../components/ui/Button"
import EmptyState from "../../../../components/ui/EmptyState"
import { Skeleton } from "../../../../components/ui/Skeleton"
import {
  useCreateTicketResaleBatchMutation,
  useGetMyTicketDashboardQuery,
  useGetMyTicketsQuery,
} from "../../../../lib/tickets/rtk"
import type { DashboardTicket } from "../../../../lib/tickets/types"

type TicketView = "tickets" | "dashboard"

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function resolveDashboardHref(ticket: DashboardTicket): string | null {
  if (
    ticket.actionHref &&
    ticket.actionHref.startsWith("/") &&
    !ticket.actionHref.startsWith("//")
  ) {
    return ticket.actionHref
  }
  if (ticket.itemType === "ticket" && UUID_PATTERN.test(ticket.id)) {
    return `/account/tickets/${encodeURIComponent(ticket.id)}`
  }
  if (ticket.orderId) {
    return `/account/purchases/${encodeURIComponent(ticket.orderId)}`
  }
  return null
}

function ticketBadgeVariant(status: string): BadgeVariant {
  const normalized = status.toLowerCase()
  if (normalized === "issued" || normalized === "valid" || normalized === "paid") {
    return "success"
  }
  if (normalized === "redeemed" || normalized === "used" || normalized === "transferred") {
    return "violet"
  }
  if (normalized.includes("pending") || normalized === "hold") {
    return "warning"
  }
  if (
    normalized === "cancelled" ||
    normalized === "refunded" ||
    normalized === "expired" ||
    normalized === "invalid"
  ) {
    return "danger"
  }
  return "neutral"
}

export default function BuyerTicketsPage() {
  const [view, setView] = useState<TicketView>("tickets")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTicketIds, setSelectedTicketIds] = useState<string[]>([])
  const [batchPrice, setBatchPrice] = useState("")
  const [createBatchResale, batchResaleState] = useCreateTicketResaleBatchMutation()
  const [cursorHistory, setCursorHistory] = useState<(string | undefined)[]>([
    undefined,
  ])
  const cursor = cursorHistory.at(-1)
  const ticketsQuery = useGetMyTicketsQuery(
    view === "tickets" ? cursor : skipToken,
  )
  const dashboardQuery = useGetMyTicketDashboardQuery(
    view === "dashboard" ? cursor : skipToken,
  )
  const query = view === "tickets" ? ticketsQuery : dashboardQuery
  const page = query.data

  const switchView = (nextView: TicketView) => {
    setView(nextView)
    setCursorHistory([undefined])
    setSearchQuery("")
  }

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredTickets = useMemo(() => {
    const items = ticketsQuery.data?.items ?? []
    if (!normalizedQuery) return items
    return items.filter(
      (ticket) =>
        (ticket.eventTitle ?? "").toLowerCase().includes(normalizedQuery) ||
        (ticket.ticketTypeName ?? "").toLowerCase().includes(normalizedQuery) ||
        (ticket.venue ?? "").toLowerCase().includes(normalizedQuery) ||
        ticket.code.toLowerCase().includes(normalizedQuery),
    )
  }, [normalizedQuery, ticketsQuery.data?.items])

  const groupedTickets = useMemo(() => {
    const groups = new Map<string, typeof filteredTickets>()
    filteredTickets.forEach((ticket) => {
      const key = ticket.eventTicketTypeId
        ? `${ticket.eventId ?? "event"}:${ticket.eventTicketTypeId}:${ticket.orderId}`
        : ticket.orderId
      const group = groups.get(key) ?? []
      group.push(ticket)
      groups.set(key, group)
    })
    return [...groups.values()]
  }, [filteredTickets])

  const filteredDashboardItems = useMemo(() => {
    const items = dashboardQuery.data?.items ?? []
    if (!normalizedQuery) return items
    return items.filter(
      (ticket) =>
        ticket.eventTitle.toLowerCase().includes(normalizedQuery) ||
        (ticket.venue ?? "").toLowerCase().includes(normalizedQuery) ||
        ticket.status.toLowerCase().includes(normalizedQuery),
    )
  }, [dashboardQuery.data?.items, normalizedQuery])

  const visibleCount =
    view === "tickets" ? filteredTickets.length : filteredDashboardItems.length

  return (
    <BuyerPageShell eyebrow="Account" title="My tickets">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Ticket view" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={view === "tickets"}
            onClick={() => switchView("tickets")}
            className={[
              "min-h-10 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
              view === "tickets"
                ? "border-ink bg-ink text-stage-ink"
                : "border-border bg-card text-ink-secondary hover:border-border-strong hover:text-ink",
            ].join(" ")}
          >
            Issued passes
          </button>
          <button
            type="button"
            aria-pressed={view === "dashboard"}
            onClick={() => switchView("dashboard")}
            className={[
              "min-h-10 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
              view === "dashboard"
                ? "border-ink bg-ink text-stage-ink"
                : "border-border bg-card text-ink-secondary hover:border-border-strong hover:text-ink",
            ].join(" ")}
          >
            All ticket activity
          </button>
        </div>

        <search aria-label="Search tickets on this page" className="w-full sm:max-w-xs">
          <div className="relative">
            <label htmlFor="buyer-tickets-search" className="sr-only">
              Filter tickets
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="buyer-tickets-search"
              type="search"
              placeholder="Filter event, venue, or code…"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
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

      {view === "tickets" && filteredTickets.length > 0 ? (
        <div className="mb-4 flex flex-wrap items-end gap-2 rounded-xl border border-border bg-card p-3">
          <label className="block text-xs font-semibold text-ink">
            <span>Price per selected admit (NGN)</span>
            <input
              type="number"
              min={1}
              step={1}
              value={batchPrice}
              onChange={(event) => setBatchPrice(event.target.value)}
              className="mt-1 min-h-10 w-48 rounded-xl border border-border-strong px-3 font-mono-data"
            />
          </label>
          <Button
            variant="secondary"
            size="sm"
            disabled={selectedTicketIds.length === 0 || batchResaleState.isLoading}
            onClick={async () => {
              const price = Number(batchPrice)
              if (!Number.isInteger(price) || price < 1) return
              await createBatchResale({
                ticketIds: selectedTicketIds,
                pricePerAdmit: price,
              }).unwrap()
              setSelectedTicketIds([])
              setBatchPrice("")
            }}
          >
            {batchResaleState.isLoading
              ? "Listing..."
              : `List ${selectedTicketIds.length} selected`}
          </Button>
        </div>
      ) : null}

      {query.error ? (
        <ApiErrorNotice
          error={query.error}
          fallback="Your tickets could not be loaded."
          onRetry={() => void query.refetch()}
        />
      ) : query.isLoading ? (
        <div role="status" aria-label="Loading tickets" className="space-y-3">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      ) : !page?.items.length ? (
        <EmptyState
          icon={Ticket}
          title="No tickets on this page"
          description="Tickets issued to your account will appear here."
          action={
            <Link
              href="/events"
              className={buttonStyles({ variant: "primary", size: "md" })}
            >
              Discover events
            </Link>
          }
        />
      ) : visibleCount === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching tickets"
          description="Try clearing your filter or switching to another page."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSearchQuery("")}
            >
              Clear filter
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {view === "tickets"
            ? groupedTickets.map((pack) => (
                <section
                  key={`${pack[0]?.orderId ?? pack[0]?.id}-${pack[0]?.eventTicketTypeId ?? "ticket"}`}
                  className="space-y-2"
                  aria-label={`${pack[0]?.eventTitle ?? pack[0]?.ticketTypeName ?? "Ticket"} pack`}
                >
                  <h2 className="font-mono-data text-xs font-bold text-ink-secondary">
                    {(pack[0]?.eventTitle ?? pack[0]?.ticketTypeName ?? "Ticket")} · {pack.length} {pack.length === 1 ? "admit" : "admits"}
                  </h2>
                  {pack.map((ticket) => (
                <article
                  key={ticket.id}
                  className="group relative rounded-2xl border border-border bg-card p-5 transition-colors hover:border-ink focus-within:ring-2 focus-within:ring-violet focus-within:ring-offset-2"
                >
                  {ticket.status === "issued" && !ticket.resaleLocked ? (
                    <label className="absolute right-5 top-5 z-10">
                      <input
                        type="checkbox"
                        checked={selectedTicketIds.includes(ticket.id)}
                        onChange={(event) => {
                          setSelectedTicketIds((current) =>
                            event.target.checked
                              ? [...new Set([...current, ticket.id])]
                              : current.filter((id) => id !== ticket.id),
                          )
                        }}
                        className="size-4 accent-violet"
                        aria-label={`Select ${ticket.code}`}
                      />
                    </label>
                  ) : null}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-lg font-bold text-ink">
                        <Link
                          href={`/account/tickets/${encodeURIComponent(ticket.id)}`}
                          className="after:absolute after:inset-0 focus:outline-none"
                        >
                          {ticket.eventTitle ??
                            ticket.ticketTypeName ??
                            "Ticket"}
                        </Link>
                      </h2>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-secondary">
                        <MapPin
                          className="size-3.5 shrink-0 text-ink-muted"
                          aria-hidden="true"
                        />
                        <span>{ticket.venue ?? "Event venue not provided"}</span>
                      </p>
                    </div>
                    <Badge variant={ticketBadgeVariant(ticket.status)}>
                      {ticket.status.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <p className="mt-3 font-mono-data text-xs text-ink-muted">
                    Ticket code: {ticket.code}
                  </p>
                </article>
                  ))}
                </section>
              ))
            : filteredDashboardItems.map((ticket) => {
                const href = resolveDashboardHref(ticket)
                return (
                  <article
                    key={`${ticket.itemType}-${ticket.id}`}
                    className="rounded-2xl border border-border bg-card p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-display text-lg font-bold text-ink">
                          {ticket.eventTitle}
                        </h2>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin
                              className="size-3.5 text-ink-muted"
                              aria-hidden="true"
                            />
                            {ticket.venue ?? "Venue not provided"}
                          </span>
                          {ticket.eventDate ? (
                            <span className="inline-flex items-center gap-1.5 font-mono-data">
                              <Calendar
                                className="size-3.5 text-ink-muted"
                                aria-hidden="true"
                              />
                              {new Date(ticket.eventDate).toLocaleString()}
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <Badge variant={ticketBadgeVariant(ticket.status)}>
                        {ticket.status.replace(/_/g, " ")}
                      </Badge>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-border pt-3">
                      <p className="font-mono-data text-xs text-ink-muted">
                        {ticket.relationship === "seller" ? "Seller" : "Buyer"}{" "}
                        · {ticket.quantity} admission
                        {ticket.quantity === 1 ? "" : "s"}
                      </p>
                      {href ? (
                        <Link
                          href={href}
                          className="text-xs font-semibold text-ink underline decoration-violet underline-offset-4 hover:text-violet"
                        >
                          {ticket.itemType === "ticket" &&
                          UUID_PATTERN.test(ticket.id)
                            ? "View ticket pass"
                            : "View details"}
                        </Link>
                      ) : null}
                    </div>
                  </article>
                )
              })}
        </div>
      )}

      {page ? (
        <nav
          aria-label="Ticket pages"
          className="mt-6 flex items-center justify-between gap-3"
        >
          <Button
            variant="secondary"
            size="sm"
            disabled={cursorHistory.length <= 1 || query.isFetching}
            onClick={() =>
              setCursorHistory((history) =>
                history.length > 1 ? history.slice(0, -1) : history,
              )
            }
          >
            Previous
          </Button>
          <span className="font-mono-data text-xs text-ink-muted">
            {query.isFetching ? "Loading…" : `Page ${cursorHistory.length}`}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={!page.hasMore || !page.nextCursor || query.isFetching}
            onClick={() => {
              if (!page.nextCursor) return
              setCursorHistory((history) => [...history, page.nextCursor!])
            }}
          >
            Next
          </Button>
        </nav>
      ) : null}
    </BuyerPageShell>
  )
}

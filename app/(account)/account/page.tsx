"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { ArrowRight } from "lucide-react"
import BuyerPageShell from "../../../components/account/BuyerPageShell"
import ApiErrorNotice from "../../../components/ui/ApiErrorNotice"
import { buttonStyles } from "../../../components/ui/Button"
import AccountSummaryCard from "./_components/AccountSummaryCard"
import AccountActionRequired from "./_components/AccountActionRequired"
import DashboardActivitySection from "./_components/DashboardActivitySection"
import DashboardTicketSection from "./_components/DashboardTicketSection"
import NextEventSummary from "./_components/NextEventSummary"
import {
  useGetDashboardTicketsQuery,
  useGetNotificationsQuery,
} from "../../../lib/account-data/rtk"
import type { DashboardTicketSummary } from "../../../lib/account-data/types"

type TicketFilter = "All" | "Upcoming" | "Transferred" | "Past"

function isUpcoming(ticket: DashboardTicketSummary, now: number): boolean {
  const date = ticket.eventDate ? new Date(ticket.eventDate).getTime() : NaN
  return Number.isFinite(date) && date >= now
}

function filterTickets(
  tickets: DashboardTicketSummary[],
  filter: TicketFilter,
): DashboardTicketSummary[] {
  const now = Date.now()
  return tickets.filter((ticket) => {
    switch (filter) {
      case "Upcoming":
        return ticket.status === "valid" && isUpcoming(ticket, now)
      case "Transferred":
        return ticket.status === "transferred"
      case "Past":
        return (
          ticket.status === "used" ||
          ticket.status === "expired" ||
          ticket.status === "cancelled" ||
          ticket.status === "refunded" ||
          ticket.status === "invalid" ||
          (ticket.eventDate !== null &&
            new Date(ticket.eventDate).getTime() < now)
        )
      default:
        return true
    }
  })
}

function nextEventLabel(value: string | null): string {
  if (!value) return ""
  const difference = new Date(value).getTime() - Date.now()
  if (!Number.isFinite(difference) || difference < 0) return ""
  const days = Math.ceil(difference / (1000 * 60 * 60 * 24))
  if (days === 0) return "Today"
  if (days === 1) return "Tomorrow"
  return `In ${days} days`
}

export default function AccountPage() {
  const [activeFilter, setActiveFilter] = useState<TicketFilter>("All")
  const {
    data: tickets = [],
    error: ticketsError,
    isLoading: ticketsLoading,
  } = useGetDashboardTicketsQuery()
  const {
    data: notifications = [],
    error: notificationsError,
    isLoading: notificationsLoading,
  } = useGetNotificationsQuery()

  const buyerTickets = useMemo(
    () => tickets.filter((ticket) => ticket.relationship === "buyer"),
    [tickets],
  )

  const sortedTickets = useMemo(
    () =>
      [...buyerTickets].sort((left, right) => {
        const leftDate = left.eventDate
          ? new Date(left.eventDate).getTime()
          : Number.MAX_SAFE_INTEGER
        const rightDate = right.eventDate
          ? new Date(right.eventDate).getTime()
          : Number.MAX_SAFE_INTEGER
        return leftDate - rightDate || left.id.localeCompare(right.id)
      }),
    [buyerTickets],
  )

  const nextEvent = sortedTickets.find(
    (ticket) =>
      ticket.status === "valid" &&
      !ticket.eventCancelled &&
      isUpcoming(ticket, Date.now()),
  )

  const ticketsOwned = buyerTickets
    .filter((ticket) => ticket.status === "valid" || ticket.status === "listed")
    .reduce((count, ticket) => count + ticket.quantity, 0)

  const visibleTickets = filterTickets(sortedTickets, activeFilter)

  const urgentItems = [
    ...new Map(
      buyerTickets
        .filter((ticket) => ticket.attention)
        .map((ticket) => [
          `${ticket.attention}|${ticket.orderId ?? ticket.listingId ?? ticket.id}`,
          ticket,
        ]),
    ).values(),
  ]

  return (
    <BuyerPageShell
      eyebrow="Your purchases and tickets"
      title="My account"
      headerAction={
        <Link
          href="/account/my-listings"
          className={buttonStyles({ variant: "primary", size: "sm" })}
        >
          Switch to seller workspace
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      }
    >
      {ticketsError ? (
        <ApiErrorNotice
          error={ticketsError}
          fallback="Unable to load your tickets."
        />
      ) : null}

      <AccountActionRequired items={urgentItems} />

      <section
        aria-label="Account summary"
        className="-mx-4 mb-8 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3"
      >
        <NextEventSummary event={nextEvent} relativeDate={nextEventLabel} />
        <AccountSummaryCard
          label="Tickets owned"
          value={ticketsLoading ? "…" : String(ticketsOwned)}
          detail="Active tickets from your purchases"
        />
        <AccountSummaryCard
          label="Recent updates"
          value={notificationsLoading ? "…" : String(notifications.length)}
          detail="Purchases and account activity"
          href="#activity-heading"
        />
      </section>

      <DashboardTicketSection
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        isLoading={ticketsLoading}
        hasError={Boolean(ticketsError)}
        tickets={visibleTickets}
      />

      <DashboardActivitySection
        notifications={notifications}
        isLoading={notificationsLoading}
        error={notificationsError}
      />
    </BuyerPageShell>
  )
}

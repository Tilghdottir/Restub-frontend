"use client"

import Link from "next/link"
import { Plus } from "lucide-react"
import SellerPageShell from "../../../../components/account/SellerPageShell"
import { buttonStyles } from "../../../../components/ui/Button"
import { useGetDashboardTicketsQuery } from "../../../../lib/account-data/rtk"
import type { DashboardTicketSummary } from "../../../../lib/account-data/types"
import { useGetMyListingsQuery } from "../../../../lib/listings/rtk"
import MyListingInventory from "./_components/MyListingInventory"
import MyListingSales from "./_components/MyListingSales"
import AccountActionRequired from "../_components/AccountActionRequired"
import DashboardMoneyDetails from "../_components/DashboardMoneyDetails"
import DashboardPayoutSummary from "../_components/DashboardPayoutSummary"
import { useGetPayoutAccountsQuery } from "../../../../lib/payouts/rtk"
import { useGetSellerEarningsQuery } from "../../../../lib/payments/rtk"

function hasSellerOrder(
  ticket: DashboardTicketSummary,
): ticket is DashboardTicketSummary & { orderId: string } {
  return ticket.relationship === "seller" && ticket.orderId !== null
}

export default function MyListingsPage() {
  const {
    data: listings = [],
    error: listingsError,
    isLoading: listingsLoading,
  } = useGetMyListingsQuery()
  const {
    data: tickets = [],
    error: ticketsError,
    isLoading: ticketsLoading,
  } = useGetDashboardTicketsQuery()
  const sales = [
    ...new Map(
      tickets.filter(hasSellerOrder).map((ticket) => [ticket.orderId, ticket]),
    ).values(),
  ]
  const sellerTickets = tickets.filter(
    (ticket) => ticket.relationship === "seller",
  )
  const sellerActions = sellerTickets.filter((ticket) => ticket.attention)
  const {
    data: earnings,
    error: earningsError,
    isLoading: earningsLoading,
  } = useGetSellerEarningsQuery()
  const { data: payoutAccounts = [], error: payoutsError } =
    useGetPayoutAccountsQuery()
  const payoutStatus =
    earnings?.payoutAccountStatus ?? payoutAccounts[0]?.status ?? null
  const currencies = earnings?.currencies ?? []

  return (
    <SellerPageShell
      eyebrow="Seller workspace"
      title="My listings and sales"
      headerAction={
        <Link
          href="/sell"
          className={buttonStyles({ variant: "primary", size: "sm" })}
        >
          <Plus className="size-4" aria-hidden="true" />
          List tickets
        </Link>
      }
    >
      <AccountActionRequired
        items={sellerActions}
        payoutBlocked={
          payoutStatus === "failed" || payoutStatus === "suspended"
        }
      />
      <MyListingInventory
        listings={listings}
        error={listingsError}
        isLoading={listingsLoading}
      />
      <MyListingSales
        sales={sales}
        error={ticketsError}
        isLoading={ticketsLoading}
      />
      <section className="mt-10 grid items-start gap-4 lg:grid-cols-2">
        <DashboardPayoutSummary
          currencies={currencies}
          payoutStatus={payoutStatus}
          isLoading={earningsLoading}
          earningsError={earningsError}
          payoutsError={payoutsError}
        />
        <DashboardMoneyDetails
          currencies={currencies}
          earningsLoading={earningsLoading}
          earningsError={earningsError}
        />
      </section>
    </SellerPageShell>
  )
}

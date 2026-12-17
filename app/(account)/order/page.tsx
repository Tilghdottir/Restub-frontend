"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { ArrowRight, Calendar, MapPin, Search, ShoppingBag, X } from "lucide-react"
import BuyerPageShell from "../../../components/account/BuyerPageShell"
import ApiErrorNotice from "../../../components/ui/ApiErrorNotice"
import Badge, { type BadgeVariant } from "../../../components/ui/Badge"
import Button, { buttonStyles } from "../../../components/ui/Button"
import EmptyState from "../../../components/ui/EmptyState"
import ResourceCard from "../../../components/ui/ResourceCard"
import { Skeleton } from "../../../components/ui/Skeleton"
import { useGetAccountSummaryQuery } from "../../../lib/account/rtk"
import { formatNaira } from "../../../lib/money"

type OrderFilter = "all" | "paid" | "pending" | "cancelled"

const FILTERS: Array<{ id: OrderFilter; label: string }> = [
  { id: "all", label: "All orders" },
  { id: "paid", label: "Paid & fulfilled" },
  { id: "pending", label: "Pending" },
  { id: "cancelled", label: "Cancelled" },
]

function orderStatusVariant(status: string): BadgeVariant {
  const normalized = status.toLowerCase()
  if (normalized === "paid" || normalized === "fulfilled") return "success"
  if (normalized === "pending") return "warning"
  if (normalized === "disputed" || normalized === "cancelled" || normalized === "refunded") {
    return "danger"
  }
  return "neutral"
}

export default function OrderPage() {
  const { data, error, isLoading, refetch } = useGetAccountSummaryQuery()
  const orders = data?.purchases ?? []
  const [filter, setFilter] = useState<OrderFilter>("all")
  const [searchQuery, setSearchQuery] = useState("")

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return orders.filter((order) => {
      const status = order.status.toLowerCase()
      const matchesFilter =
        filter === "all"
          ? true
          : filter === "paid"
            ? status === "paid" || status === "fulfilled"
            : status === filter
      const matchesSearch =
        !q ||
        order.eventTitle.toLowerCase().includes(q) ||
        order.venue.toLowerCase().includes(q) ||
        order.id.toLowerCase().includes(q)
      return matchesFilter && matchesSearch
    })
  }, [filter, orders, searchQuery])

  return (
    <BuyerPageShell eyebrow="Orders" title="All orders">
      <ApiErrorNotice
        error={error}
        fallback="Unable to load your orders."
        onRetry={() => void refetch()}
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filter orders by status" className="flex flex-wrap gap-2">
          {FILTERS.map((item) => {
            const active = filter === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.id)}
                className={[
                  "min-h-10 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
                  active
                    ? "border-ink bg-ink text-stage-ink"
                    : "border-border bg-card text-ink-secondary hover:border-border-strong hover:text-ink",
                ].join(" ")}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        <search aria-label="Search orders" className="w-full sm:max-w-xs">
          <div className="relative">
            <label htmlFor="orders-search" className="sr-only">
              Search orders
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="orders-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search event, venue, or ID…"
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

      {isLoading ? (
        <div role="status" aria-label="Loading purchases" className="space-y-3">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      ) : error ? null : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No purchases yet"
          description="Your ticket orders and escrow delivery statuses will appear here."
          action={
            <Link
              href="/"
              className={buttonStyles({ variant: "primary", size: "md" })}
            >
              Browse tickets
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching orders"
          description="Try clearing your search or selecting a different status filter."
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
          {filtered.map((order) => (
            <ResourceCard
              key={order.id}
              className="transition-colors hover:border-ink"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-data text-[11px] text-ink-muted">
                      {order.id}
                    </span>
                    <Badge variant={orderStatusVariant(order.status)}>
                      {order.status.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <h2 className="mt-1.5 truncate font-display text-base font-bold text-ink">
                    {order.eventTitle}
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary">
                    <span className="inline-flex items-center gap-1.5 font-mono-data">
                      <Calendar className="size-3.5 text-ink-muted" aria-hidden="true" />
                      {order.date}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5 text-ink-muted" aria-hidden="true" />
                      {order.venue}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-dashed border-border pt-3 md:border-t-0 md:pt-0">
                  <span className="font-mono-data text-base font-bold text-ink">
                    {formatNaira(order.total)}
                  </span>
                  <Link
                    href={`/account/purchases/${encodeURIComponent(order.id)}`}
                    className={buttonStyles({ variant: "secondary", size: "sm" })}
                  >
                    View order
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </ResourceCard>
          ))}
        </div>
      )}
    </BuyerPageShell>
  )
}

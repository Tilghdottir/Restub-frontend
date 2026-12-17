import Link from "next/link"
import { ArrowRight } from "lucide-react"
import ApiErrorNotice from "../../../../../components/ui/ApiErrorNotice"
import Badge, { type BadgeVariant } from "../../../../../components/ui/Badge"
import { buttonStyles } from "../../../../../components/ui/Button"
import ResourceCard from "../../../../../components/ui/ResourceCard"
import { Skeleton } from "../../../../../components/ui/Skeleton"
import type { DashboardTicketSummary } from "../../../../../lib/account-data/types"

function saleBadgeVariant(status: string): BadgeVariant {
  const normalized = status.toLowerCase()
  if (normalized === "valid" || normalized === "fulfilled" || normalized === "paid") {
    return "success"
  }
  if (normalized === "sold" || normalized.includes("pending")) return "warning"
  if (normalized === "cancelled" || normalized === "refunded") return "danger"
  return "neutral"
}

export default function MyListingSales({
  sales,
  error,
  isLoading,
}: {
  sales: Array<DashboardTicketSummary & { orderId: string }>
  error: unknown
  isLoading: boolean
}) {
  return (
    <section className="mt-10" aria-labelledby="seller-sales-heading">
      <div className="mb-4">
        <p className="font-mono-data text-[11px] font-semibold tracking-wider text-violet uppercase">
          Orders, delivery, and settlement
        </p>
        <h2
          id="seller-sales-heading"
          className="mt-1 font-display text-xl font-bold text-ink"
        >
          Sales
        </h2>
      </div>

      <ApiErrorNotice
        error={error}
        fallback="Unable to load seller order status."
      />

      {isLoading ? (
        <div role="status" aria-label="Loading sales" className="space-y-3">
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      ) : sales.length === 0 ? (
        <ResourceCard>
          <p className="text-sm text-ink-secondary">
            Sales and delivery updates will appear here. Open an order to manage
            ticket delivery and escrow status.
          </p>
        </ResourceCard>
      ) : (
        <div className="space-y-3">
          {sales.map((sale) => (
            <ResourceCard key={sale.orderId}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-base font-bold text-ink">
                      {sale.eventTitle}
                    </p>
                    <Badge variant={saleBadgeVariant(sale.status)}>
                      {sale.status.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <p className="mt-1 font-mono-data text-xs text-ink-secondary">
                    {sale.quantity} ticket{sale.quantity === 1 ? "" : "s"}
                    {sale.eventDate
                      ? ` · ${new Date(sale.eventDate).toLocaleDateString("en-NG")}`
                      : ""}
                    {sale.attention ? ` · ${sale.attention}` : ""}
                  </p>
                </div>

                <Link
                  href={`/account/purchases/${encodeURIComponent(sale.orderId)}?from=seller`}
                  className={buttonStyles({ variant: "secondary", size: "sm" })}
                >
                  Manage delivery & payout
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </ResourceCard>
          ))}
        </div>
      )}
    </section>
  )
}

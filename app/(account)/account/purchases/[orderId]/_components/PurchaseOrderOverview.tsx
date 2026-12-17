import { Calendar, MapPin, ShieldCheck } from "lucide-react"
import Badge, { type BadgeVariant } from "../../../../../../components/ui/Badge"
import { formatNaira } from "../../../../../../lib/money"
import type { OrderDetailResponse } from "../../../../../../lib/orders/models"

function statusBadgeVariant(status: string): BadgeVariant {
  const normalized = status.toLowerCase()
  if (normalized === "paid" || normalized === "fulfilled") return "success"
  if (normalized === "pending") return "warning"
  if (normalized === "disputed" || normalized === "cancelled" || normalized === "refunded") {
    return "danger"
  }
  return "neutral"
}

export default function PurchaseOrderOverview({
  order,
}: {
  order: OrderDetailResponse
}) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge variant={statusBadgeVariant(order.status)}>
            {order.status.replace(/_/g, " ")}
          </Badge>
          <span className="font-mono-data text-xs text-ink-muted">
            {new Date(order.createdAt).toLocaleString()}
          </span>
        </div>

        <h2 className="mt-4 font-display text-xl font-bold text-ink">
          {order.eventTitle}
        </h2>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-secondary">
          <span className="inline-flex items-center gap-1.5 font-mono-data text-xs">
            <Calendar className="size-3.5 text-ink-muted" aria-hidden="true" />
            {order.eventDate}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs">
            <MapPin className="size-3.5 text-ink-muted" aria-hidden="true" />
            {order.venue}
          </span>
        </div>

        <dl className="mt-6 space-y-3 border-t border-dashed border-border pt-5 text-sm">
          {[
            ["Section", order.section],
            ["Row / Seats", `Row ${order.row} · ${order.seats}`],
            [
              "Quantity",
              `${order.quantity} ticket${order.quantity > 1 ? "s" : ""}`,
            ],
            ["Delivery", order.deliveryMethod],
          ].map(([label, value]) => (
            <div
              key={String(label)}
              className="flex items-center justify-between gap-4"
            >
              <dt className="text-ink-secondary">{label}</dt>
              <dd className="font-mono-data font-medium text-ink">
                {String(value)}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <aside className="overflow-hidden rounded-2xl border border-stage-border bg-stage p-6 text-stage-ink lg:sticky lg:top-24 lg:self-start">
        <h2 className="font-mono-data text-[11px] font-semibold tracking-widest text-lime uppercase">
          Order Total
        </h2>

        <div className="mt-4 space-y-2 border-b border-dashed border-stage-border pb-4 text-sm">
          <div className="flex justify-between text-stage-muted">
            <span className="font-mono-data">
              {order.quantity} × {formatNaira(order.unitPrice)}
            </span>
            <span className="font-mono-data text-stage-ink">
              {formatNaira(order.subtotal)}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-baseline justify-between">
          <span className="font-display text-sm font-semibold text-stage-ink">
            Total
          </span>
          <span className="font-mono-data text-2xl font-bold text-lime">
            {formatNaira(order.total)}
          </span>
        </div>

        <div className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-stage-muted">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-success-dark"
            aria-hidden="true"
          />
          <span>
            If anything changes with delivery or escrow, support updates will be
            sent by email.
          </span>
        </div>
      </aside>
    </div>
  )
}

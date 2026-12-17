"use client"

import { ShieldCheck } from "lucide-react"
import Badge from "../../../../components/ui/Badge"
import { formatNaira } from "../../../../lib/money"

function formatListingStatusLabel(status: string): string {
  if (status === "published") return "Verified resale listing"
  if (status === "primary" || status === "event_ticket") {
    return "Primary event ticket"
  }
  return status.replace(/_/g, " ")
}

export default function CheckoutOrderSummary({
  title,
  subtitle,
  status,
  quantity,
  isPackage = false,
  unitLabel,
  subtotal,
  serviceFee = 0,
  feeBps,
  feeBearer,
  total,
  note,
}: {
  title: string
  subtitle?: string
  status: string
  quantity: number
  isPackage?: boolean
  unitLabel?: string
  subtotal: number
  serviceFee?: number
  feeBps?: number
  feeBearer?: "buyer" | "organizer"
  total: number
  note?: string
}) {
  const itemUnit = unitLabel ?? (isPackage ? "package" : "ticket")
  const showServiceFee =
    feeBearer === "buyer" && serviceFee > 0 && feeBps !== undefined

  return (
    <aside className="overflow-hidden rounded-2xl border border-stage-border bg-stage text-stage-ink md:sticky md:top-24 md:self-start">
      <div className="p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-mono-data text-[11px] font-semibold tracking-widest text-lime uppercase">
            Order Summary
          </h2>
          <Badge variant="stage" className="text-[10px]">
            NGN
          </Badge>
        </div>

        <div className="mt-4 border-b border-dashed border-stage-border pb-4">
          <p className="font-display text-base leading-snug font-bold text-stage-ink">
            {title}
          </p>
          {subtitle ? (
            <p className="mt-1 text-xs text-stage-muted">{subtitle}</p>
          ) : null}
          <p className="mt-2 inline-flex items-center gap-1.5 font-mono-data text-[11px] text-success-dark">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-success-dark"
            />
            {formatListingStatusLabel(status)}
          </p>
        </div>

        <div className="mt-4 space-y-2.5 border-b border-dashed border-stage-border pb-4 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-stage-muted">
              {quantity} {itemUnit}
              {quantity === 1 ? "" : "s"}
            </span>
            <span className="font-mono-data text-stage-ink">
              {formatNaira(subtotal)}
            </span>
          </div>

          {showServiceFee ? (
            <div className="flex items-center justify-between gap-2">
              <span className="text-stage-muted">
                Service fee (
                {(feeBps / 100).toFixed(feeBps % 100 === 0 ? 0 : 2)}%)
              </span>
              <span className="font-mono-data text-stage-ink">
                {formatNaira(serviceFee)}
              </span>
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex items-baseline justify-between">
          <span className="font-display text-sm font-semibold text-stage-ink">
            Total
          </span>
          <span className="font-mono-data text-2xl font-bold text-lime">
            {formatNaira(total)}
          </span>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-stage-border bg-stage-elevated p-3.5 text-xs leading-relaxed text-stage-muted">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-success-dark"
            aria-hidden="true"
          />
          <span>
            {note ??
              "Your payment provider may display its own processing fee before you confirm payment."}
          </span>
        </div>
      </div>
    </aside>
  )
}

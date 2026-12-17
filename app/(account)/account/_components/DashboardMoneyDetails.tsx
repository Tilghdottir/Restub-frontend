import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import { Skeleton } from "../../../../components/ui/Skeleton"
import { formatMinorCurrencyAmount } from "../../../../lib/money"
import type { SellerEarnings } from "../../../../lib/payments/models"

export default function DashboardMoneyDetails({
  currencies,
  earningsLoading,
  earningsError,
}: {
  currencies: SellerEarnings["currencies"]
  earningsLoading: boolean
  earningsError: unknown
}) {
  return (
    <details className="rounded-2xl border border-border bg-card">
      <summary className="cursor-pointer px-5 py-4 font-display text-sm font-bold text-ink">
        Money and settlement breakdown
      </summary>
      <div className="space-y-4 border-t border-border p-5">
        <div>
          <h2 className="font-display text-sm font-bold text-ink">
            Earnings and escrow (last 30 days)
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-secondary">
            Amounts below track pending releases, funds currently held in
            escrow, settled payouts, and refunds across the past 30 days.
          </p>
        </div>

        <ApiErrorNotice
          error={earningsError}
          fallback="Unable to load earnings."
        />

        {earningsLoading ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        ) : currencies.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {currencies.flatMap((summary) =>
              [
                ["Pending", summary.pendingAmountMinor],
                ["Held in escrow", summary.heldAmountMinor],
                ["Released", summary.releasedAmountMinor],
                ["Refunded", summary.refundedAmountMinor],
              ].map(([label, amount]) => (
                <div
                  key={`${summary.currency}-${label}`}
                  className="rounded-xl border border-border bg-canvas p-4"
                >
                  <p className="font-mono-data text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                    {label} · {summary.currency}
                  </p>
                  <p className="mt-1.5 font-mono-data text-lg font-bold text-ink">
                    {formatMinorCurrencyAmount(amount, summary.currency)}
                  </p>
                </div>
              )),
            )}
          </div>
        ) : (
          <p className="text-sm text-ink-secondary">
            No earnings were recorded in the last 30 days.
          </p>
        )}

        {currencies.some(
          (summary) => summary.sellerFeesStatus === "not_recorded",
        ) ? (
          <p className="text-xs text-ink-muted">
            Detailed fee line items will appear once settlement processing
            completes.
          </p>
        ) : null}
      </div>
    </details>
  )
}

import Link from "next/link"
import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import Badge from "../../../../components/ui/Badge"
import ResourceCard from "../../../../components/ui/ResourceCard"
import { Skeleton } from "../../../../components/ui/Skeleton"
import { formatMinorCurrencyAmount } from "../../../../lib/money"
import type { SellerEarnings } from "../../../../lib/payments/models"

export default function DashboardPayoutSummary({
  currencies,
  payoutStatus,
  isLoading,
  earningsError,
  payoutsError,
}: {
  currencies: SellerEarnings["currencies"]
  payoutStatus: string | null
  isLoading: boolean
  earningsError: unknown
  payoutsError: unknown
}) {
  const hasEarnings = currencies.some(
    (summary) =>
      summary.pendingAmountMinor !== "0" ||
      summary.heldAmountMinor !== "0" ||
      summary.releasedAmountMinor !== "0",
  )

  return (
    <ResourceCard>
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono-data text-[11px] font-semibold tracking-wider text-violet uppercase">
          Payouts
        </p>
        {payoutStatus ? (
          <Badge
            variant={
              payoutStatus === "verified"
                ? "success"
                : payoutStatus === "failed" || payoutStatus === "suspended"
                  ? "danger"
                  : "warning"
            }
          >
            {payoutStatus}
          </Badge>
        ) : null}
      </div>

      {isLoading ? (
        <div className="mt-3 space-y-2">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-48" />
        </div>
      ) : hasEarnings ? (
        currencies.map((summary) => (
          <div key={summary.currency} className="mt-3">
            <p className="font-mono-data text-xl font-bold text-ink">
              {formatMinorCurrencyAmount(
                summary.pendingAmountMinor,
                summary.currency,
              )}{" "}
              <span className="text-xs font-medium text-ink-secondary">
                pending
              </span>
            </p>
            <p className="mt-1 font-mono-data text-xs text-ink-muted">
              {formatMinorCurrencyAmount(
                summary.heldAmountMinor,
                summary.currency,
              )}{" "}
              held in escrow · {summary.currency}, last 30 days
            </p>
          </div>
        ))
      ) : (
        <p className="mt-3 text-sm text-ink-secondary">
          {payoutStatus
            ? `Your payout account is currently ${payoutStatus}.`
            : "No payout activity recorded in the last 30 days."}
        </p>
      )}

      {earningsError || payoutsError ? (
        <div className="mt-3">
          <ApiErrorNotice
            error={earningsError ?? payoutsError}
            fallback="Payout information is unavailable."
          />
        </div>
      ) : null}

      {payoutStatus !== "verified" ? (
        <Link
          href="/payout-account"
          className="mt-4 inline-block text-xs font-semibold text-ink underline decoration-violet underline-offset-4 hover:text-violet"
        >
          Set up payouts
        </Link>
      ) : null}
    </ResourceCard>
  )
}

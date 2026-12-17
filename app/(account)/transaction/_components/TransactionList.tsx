import Link from "next/link"
import Badge, { type BadgeVariant } from "../../../../components/ui/Badge"
import { formatNaira } from "../../../../lib/money"
import type { TransactionSummary } from "../../../../lib/account-data/types"

function formatAmount(transaction: TransactionSummary): string {
  return transaction.currency === "NGN"
    ? formatNaira(transaction.amount)
    : `${transaction.currency} ${transaction.amount.toLocaleString()}`
}

function transactionVariant(status: string): BadgeVariant {
  const normalized = status.toLowerCase()
  if (normalized === "paid" || normalized === "succeeded" || normalized === "settled") {
    return "success"
  }
  if (normalized === "pending") return "warning"
  if (normalized === "refunded" || normalized === "failed") return "danger"
  return "neutral"
}

export default function TransactionList({
  transactions,
  sellerView = false,
}: {
  transactions: TransactionSummary[]
  sellerView?: boolean
}) {
  return (
    <div className="divide-y divide-border">
      {transactions.map((transaction) => (
        <div
          key={transaction.id}
          className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 md:flex-row md:items-center md:justify-between"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">
              {transaction.status === "refunded" ? "Refund" : "Payment"} for{" "}
              {transaction.orderId ? (
                <Link
                  href={`/account/purchases/${encodeURIComponent(transaction.orderId)}${
                    sellerView ? "?from=seller" : ""
                  }`}
                  className="font-mono-data underline decoration-violet underline-offset-4 hover:text-violet"
                >
                  order {transaction.orderId}
                </Link>
              ) : (
                "order"
              )}
            </p>
            <p className="mt-1 font-mono-data text-xs text-ink-muted">
              {transaction.provider} ·{" "}
              {new Date(transaction.createdAt).toLocaleString("en-NG")} ·{" "}
              {transaction.providerReference ?? transaction.id}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-data text-base font-bold text-ink">
              {formatAmount(transaction)}
            </span>
            <Badge variant={transactionVariant(transaction.status)}>
              {transaction.status.replace(/_/g, " ")}
            </Badge>
          </div>
        </div>
      ))}
    </div>
  )
}

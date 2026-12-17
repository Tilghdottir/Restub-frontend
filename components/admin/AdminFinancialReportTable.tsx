import { formatMinorCurrencyAmount } from "../../lib/money"
import type { FinancialReportRow } from "../../lib/admin/types"
import Badge from "../ui/Badge"

function statusBadgeVariant(
  status: string,
): "success" | "warning" | "danger" | "neutral" {
  const normalized = status.toLowerCase()
  if (
    normalized.includes("settled") ||
    normalized.includes("paid") ||
    normalized.includes("released") ||
    normalized.includes("completed")
  ) {
    return "success"
  }
  if (
    normalized.includes("pending") ||
    normalized.includes("held") ||
    normalized.includes("processing")
  ) {
    return "warning"
  }
  if (normalized.includes("fail") || normalized.includes("refund")) {
    return "danger"
  }
  return "neutral"
}

export default function AdminFinancialReportTable({
  rows,
  isLoading,
  hasError,
}: {
  rows: Array<FinancialReportRow & { kind: string }>
  isLoading: boolean
  hasError: boolean
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
      <table className="w-full min-w-[620px] text-left text-sm">
        <thead className="border-b border-border bg-subtle font-mono-data text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
          <tr>
            <th scope="col" className="px-4 py-3">
              Type
            </th>
            <th scope="col" className="px-4 py-3">
              Currency
            </th>
            <th scope="col" className="px-4 py-3">
              Status
            </th>
            <th scope="col" className="px-4 py-3 text-right">
              Records
            </th>
            <th scope="col" className="px-4 py-3 text-right">
              Amount
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-card">
          {isLoading ? (
            <tr>
              <td
                colSpan={5}
                className="px-4 py-6 text-sm text-ink-secondary"
              >
                Loading financial report…
              </td>
            </tr>
          ) : hasError ? (
            <tr>
              <td
                colSpan={5}
                className="px-4 py-6 text-sm text-ink-secondary"
              >
                Report data is unavailable.
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td
                colSpan={5}
                className="px-4 py-6 text-sm text-ink-secondary"
              >
                No financial records were returned for this period.
              </td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr key={`${row.kind}-${row.currency}-${row.status}-${index}`}>
                <td className="px-4 py-3 font-medium text-ink">{row.kind}</td>
                <td className="px-4 py-3 font-mono-data text-xs text-ink-secondary">
                  {row.currency}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={statusBadgeVariant(row.status)}>
                    {row.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right font-mono-data text-ink">
                  {row.count.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-right">
                  <p className="font-mono-data font-semibold text-ink">
                    {formatMinorCurrencyAmount(
                      String(row.amountMinor),
                      row.currency,
                    )}
                  </p>
                  <p className="font-mono-data text-[11px] text-ink-muted">
                    {row.amountMinor.toLocaleString()} minor
                  </p>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

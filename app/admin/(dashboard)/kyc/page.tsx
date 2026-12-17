"use client"

import { RefreshCw } from "lucide-react"
import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import Badge from "../../../../components/ui/Badge"
import Button from "../../../../components/ui/Button"
import { ProtectedRoute } from "../../../../components/ui/ProtectedRoute"
import { useGetKycCasesQuery } from "../../../../lib/kyc/rtk"

function formatSubmittedDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

function kycStatusVariant(
  status: string,
): "success" | "warning" | "danger" | "neutral" {
  const normalized = status.toLowerCase()
  if (normalized.includes("approv") || normalized.includes("verif")) {
    return "success"
  }
  if (normalized.includes("pending") || normalized.includes("review")) {
    return "warning"
  }
  if (normalized.includes("reject") || normalized.includes("fail")) {
    return "danger"
  }
  return "neutral"
}

export default function AdminKycPage() {
  return (
    <ProtectedRoute requiredPermission="kyc:review">
      <AdminKycContent />
    </ProtectedRoute>
  )
}

function AdminKycContent() {
  const {
    data: items = [],
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetKycCasesQuery()

  return (
    <main className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
            Admin · Compliance
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            KYC reviews
          </h1>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void refetch()}
          disabled={isFetching}
        >
          <RefreshCw
            className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{isFetching ? "Refreshing…" : "Refresh reviews"}</span>
        </Button>
      </header>

      <ApiErrorNotice error={error} fallback="Unable to load KYC reviews." />

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
        <table className="w-full min-w-[540px] text-left text-sm">
          <thead className="border-b border-border bg-subtle font-mono-data text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            <tr>
              <th scope="col" className="px-5 py-3.5">
                Applicant user ID
              </th>
              <th scope="col" className="px-5 py-3.5">
                Status
              </th>
              <th scope="col" className="px-5 py-3.5">
                Submitted
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-card">
            {isLoading ? (
              <tr>
                <td colSpan={3} className="px-5 py-6 text-sm text-ink-secondary">
                  Loading KYC reviews…
                </td>
              </tr>
            ) : items.length === 0 && !error ? (
              <tr>
                <td colSpan={3} className="px-5 py-8 text-sm text-ink-secondary">
                  No KYC reviews are pending.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-4 font-mono-data text-xs text-ink">
                    {item.applicant}
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      variant={kycStatusVariant(item.status)}
                      className="capitalize"
                    >
                      {item.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-xs text-ink-secondary">
                    {formatSubmittedDate(item.submittedAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  )
}

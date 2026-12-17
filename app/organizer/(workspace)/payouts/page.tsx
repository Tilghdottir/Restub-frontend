"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, ExternalLink, RefreshCw, ShieldCheck } from "lucide-react"
import OrganizerPageShell from "../../../../components/organizer/OrganizerPageShell"
import Badge from "../../../../components/ui/Badge"
import Button from "../../../../components/ui/Button"
import ResourceCard from "../../../../components/ui/ResourceCard"
import { Skeleton } from "../../../../components/ui/Skeleton"
import { useAuth } from "../../../../lib/auth/useAuth"
import { formatMinorCurrencyAmount } from "../../../../lib/money"
import { getApiErrorMessage } from "../../../../lib/rtk-api"
import {
  useGetOrganizerPayoutSummaryQuery,
  useRefreshOrganizerPayoutStatusMutation,
  useStartOrganizerPayoutOnboardingMutation,
} from "../../../../lib/organizers/rtk"

function formatDateTime(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date)
}

function connectStatusLabel(
  accountId: string | null,
  transfersStatus: string | null,
): string {
  if (!accountId) return "Not connected"
  if (transfersStatus === "active") return "Active"
  return `Pending verification (${transfersStatus ?? "pending"})`
}

function OrganizerPayoutsContent() {
  const searchParams = useSearchParams()
  const connectedRedirect = searchParams.get("connected") === "1"
  const { user } = useAuth()
  const activeMembership = user?.organizerMemberships.find(
    (membership) =>
      membership.organizerProfileId === user.activeOrganizerProfileId,
  )
  const isOwner = activeMembership?.role === "owner"
  const canRefresh = isOwner || activeMembership?.role === "finance"

  const {
    data: summary,
    error,
    isLoading,
    refetch,
  } = useGetOrganizerPayoutSummaryQuery()
  const [startOnboarding, { isLoading: startingOnboarding }] =
    useStartOrganizerPayoutOnboardingMutation()
  const [refreshStatus, { isLoading: refreshing }] =
    useRefreshOrganizerPayoutStatusMutation()

  const [actionError, setActionError] = useState("")
  const [actionNotice, setActionNotice] = useState("")
  const syncedAfterRedirectRef = useRef(false)

  useEffect(() => {
    if (
      !connectedRedirect ||
      !canRefresh ||
      syncedAfterRedirectRef.current ||
      !summary?.connectAccount.accountId
    ) {
      return
    }
    syncedAfterRedirectRef.current = true
    void refreshStatus()
      .unwrap()
      .then((status) => {
        setActionNotice(
          status.readyForPublish
            ? "Bachs payout account is active for automated event settlements."
            : "Bachs payout status synced. Verification is still in progress.",
        )
      })
      .catch((err) => {
        setActionError(
          getApiErrorMessage(err, "Unable to refresh Bachs onboarding status."),
        )
      })
  }, [
    canRefresh,
    connectedRedirect,
    refreshStatus,
    summary?.connectAccount.accountId,
  ])

  const handleConnect = async () => {
    setActionError("")
    setActionNotice("")
    try {
      const result = await startOnboarding().unwrap()
      const parsedUrl = new URL(result.onboardingUrl)
      if (parsedUrl.protocol !== "https:") {
        throw new Error("Bachs onboarding returned a non-HTTPS URL.")
      }
      window.location.assign(parsedUrl.toString())
    } catch (err) {
      setActionError(
        getApiErrorMessage(err, "Unable to start Bachs Connect onboarding."),
      )
    }
  }

  const handleRefresh = async () => {
    setActionError("")
    setActionNotice("")
    try {
      const status = await refreshStatus().unwrap()
      setActionNotice(
        status.readyForPublish
          ? "Bachs payout account is active."
          : "Bachs onboarding is still pending verification.",
      )
    } catch (err) {
      setActionError(
        getApiErrorMessage(err, "Unable to refresh Bachs Connect status."),
      )
    }
  }

  const feePercent = summary
    ? (summary.feeConfig.primaryFeeBps / 100).toFixed(
        summary.feeConfig.primaryFeeBps % 100 === 0 ? 0 : 2,
      )
    : "5"
  const currency = summary?.totals.currency ?? "NGN"
  const statusHeading = summary
    ? connectStatusLabel(
        summary.connectAccount.accountId,
        summary.connectAccount.transfersStatus,
      )
    : "Not connected"
  const statusBadgeVariant = !summary?.connectAccount.accountId
    ? "neutral"
    : summary.connectAccount.transfersStatus === "active"
      ? "success"
      : "warning"

  return (
    <OrganizerPageShell eyebrow="Organizer" title="Payouts & settlement">
      {isLoading ? (
        <div className="space-y-6">
          <p role="status" className="sr-only">
            Loading payout summary…
          </p>
          <Skeleton className="h-36 w-full" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[0, 1, 2, 3, 4].map((index) => (
              <Skeleton key={index} className="h-24 w-full" />
            ))}
          </div>
          <Skeleton className="h-56 w-full" />
        </div>
      ) : error || !summary ? (
        <ResourceCard>
          <p
            role="alert"
            className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
          >
            {getApiErrorMessage(
              error,
              "Unable to load organizer payout summary.",
            )}
          </p>
          <Button
            variant="primary"
            className="mt-4"
            onClick={() => void refetch()}
          >
            Try again
          </Button>
        </ResourceCard>
      ) : (
        <div className="space-y-6">
          <ResourceCard
            className={
              summary.connectAccount.readyForPublish
                ? "border-success-border"
                : "border-warning-border"
            }
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-mono-data text-xs font-semibold tracking-wider text-ink-muted uppercase">
                    Bachs Connect workspace account
                  </p>
                  <Badge variant={statusBadgeVariant}>
                    {summary.connectAccount.readyForPublish ? (
                      <ShieldCheck className="size-3" aria-hidden="true" />
                    ) : null}
                    <span>{statusHeading}</span>
                  </Badge>
                </div>
                <h2 className="font-display text-xl font-bold text-ink">
                  {statusHeading}
                </h2>
                <p className="text-sm text-ink-secondary">
                  {feePercent}%{" "}
                  {summary.feeConfig.primaryFeeBearer === "buyer"
                    ? "buyer-paid"
                    : "organizer-absorbed"}{" "}
                  service fee · Auto-payout T+
                  {summary.feeConfig.settlementDelayHours}h after event ends
                </p>
                {!summary.connectAccount.readyForPublish ? (
                  <p className="text-xs text-warning">
                    Paid events require an active Bachs Connect payout account
                    before publishing.
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-3">
                {isOwner ? (
                  <Button
                    variant="primary"
                    disabled={startingOnboarding}
                    onClick={() => void handleConnect()}
                  >
                    <span>
                      {startingOnboarding
                        ? "Opening onboarding…"
                        : summary.connectAccount.accountId
                          ? "Manage Bachs onboarding"
                          : "Connect Bachs payout account"}
                    </span>
                    <ExternalLink className="size-4" aria-hidden="true" />
                  </Button>
                ) : null}
                {canRefresh && summary.connectAccount.accountId ? (
                  <Button
                    variant="secondary"
                    disabled={refreshing}
                    onClick={() => void handleRefresh()}
                  >
                    <RefreshCw
                      className={`size-4 ${refreshing ? "animate-spin" : ""}`}
                      aria-hidden="true"
                    />
                    <span>{refreshing ? "Refreshing…" : "Refresh status"}</span>
                  </Button>
                ) : null}
              </div>
            </div>

            {actionError ? (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
              >
                {actionError}
              </p>
            ) : null}
            {actionNotice ? (
              <p
                role="status"
                className="mt-4 flex items-center gap-2 rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-success"
              >
                <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                <span>{actionNotice}</span>
              </p>
            ) : null}
          </ResourceCard>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <ResourceCard>
              <p className="font-mono-data text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                Net organizer revenue
              </p>
              <p className="mt-2 font-mono-data text-xl font-bold text-ink">
                {formatMinorCurrencyAmount(
                  summary.totals.netOrganizerRevenueMinor,
                  currency,
                )}
              </p>
            </ResourceCard>
            <ResourceCard>
              <p className="font-mono-data text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                Held awaiting T+{summary.feeConfig.settlementDelayHours}h
              </p>
              <p className="mt-2 font-mono-data text-xl font-bold text-ink">
                {formatMinorCurrencyAmount(
                  summary.totals.heldAmountMinor,
                  currency,
                )}
              </p>
            </ResourceCard>
            <ResourceCard>
              <p className="font-mono-data text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                Transfer pending
              </p>
              <p className="mt-2 font-mono-data text-xl font-bold text-ink">
                {formatMinorCurrencyAmount(
                  summary.totals.pendingReleaseAmountMinor,
                  currency,
                )}
              </p>
            </ResourceCard>
            <ResourceCard>
              <p className="font-mono-data text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                Settled
              </p>
              <p className="mt-2 font-mono-data text-xl font-bold text-success">
                {formatMinorCurrencyAmount(
                  summary.totals.settledAmountMinor,
                  currency,
                )}
              </p>
            </ResourceCard>
            <ResourceCard>
              <p className="font-mono-data text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                Refunded
              </p>
              <p className="mt-2 font-mono-data text-xl font-bold text-ink-secondary">
                {formatMinorCurrencyAmount(
                  summary.totals.refundedAmountMinor,
                  currency,
                )}
              </p>
            </ResourceCard>
          </div>

          <ResourceCard>
            <h2 className="font-display text-base font-bold text-ink">
              Event settlement schedule
            </h2>
            {summary.events.length === 0 ? (
              <p className="mt-3 text-sm text-ink-secondary">
                No events recorded for this workspace yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[46rem] text-left text-sm">
                  <thead className="border-b border-border bg-subtle font-mono-data text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                    <tr>
                      <th scope="col" className="px-4 py-3">
                        Event
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Ends
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Scheduled payout
                      </th>
                      <th scope="col" className="px-4 py-3 text-right">
                        Gross
                      </th>
                      <th scope="col" className="px-4 py-3 text-right">
                        Platform fee
                      </th>
                      <th scope="col" className="px-4 py-3 text-right">
                        Net
                      </th>
                      <th scope="col" className="px-4 py-3 text-right">
                        Orders
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-card">
                    {summary.events.map((eventRow) => (
                      <tr key={eventRow.eventId}>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-ink">
                            {eventRow.title}
                          </p>
                          <p className="mt-0.5 font-mono-data text-[11px] text-ink-muted uppercase">
                            {eventRow.status}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-secondary">
                          {formatDateTime(eventRow.endsAt)}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-secondary">
                          {formatDateTime(eventRow.scheduledPayoutAt)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono-data text-ink">
                          {formatMinorCurrencyAmount(
                            eventRow.grossMinor,
                            currency,
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono-data text-ink-secondary">
                          {formatMinorCurrencyAmount(
                            eventRow.platformFeeMinor,
                            currency,
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono-data font-bold text-ink">
                          {formatMinorCurrencyAmount(
                            eventRow.netMinor,
                            currency,
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono-data text-xs text-ink-secondary">
                          {eventRow.heldCount} held ·{" "}
                          {eventRow.pendingReleaseCount} pending ·{" "}
                          {eventRow.settledCount} settled ·{" "}
                          {eventRow.refundedCount} refunded
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </ResourceCard>
        </div>
      )}
    </OrganizerPageShell>
  )
}

export default function OrganizerPayoutsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-canvas p-8">
          <div className="mx-auto max-w-5xl space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      }
    >
      <OrganizerPayoutsContent />
    </Suspense>
  )
}

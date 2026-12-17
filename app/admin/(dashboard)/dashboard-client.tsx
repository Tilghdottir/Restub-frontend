"use client"

import Link from "next/link"
import { useState } from "react"
import { skipToken } from "@reduxjs/toolkit/query"
import { ArrowRight, CheckCircle2, RotateCcw } from "lucide-react"
import AdminFinancialReportTable from "../../../components/admin/AdminFinancialReportTable"
import AdminSummaryCard from "../../../components/admin/AdminSummaryCard"
import ApiErrorNotice from "../../../components/ui/ApiErrorNotice"
import Badge from "../../../components/ui/Badge"
import Button from "../../../components/ui/Button"
import Dialog from "../../../components/ui/Dialog"
import { ProtectedRoute } from "../../../components/ui/ProtectedRoute"
import { Skeleton } from "../../../components/ui/Skeleton"
import { createIdempotencyKey } from "../../../lib/api/device"
import { useAuth } from "../../../lib/auth/useAuth"
import { getApiErrorMessage } from "../../../lib/rtk-api"
import {
  useGetAdminDeadLettersQuery,
  useGetFinancialReportQuery,
  useGetPlatformSummaryQuery,
  useRedriveAdminDeadLetterMutation,
} from "../../../lib/admin/rtk"
import { useGetDisputesQuery } from "../../../lib/disputes/rtk"
import { useGetPendingEventsQuery } from "../../../lib/events/rtk"
import { useGetKycCasesQuery } from "../../../lib/kyc/rtk"
import { useGetManualReviewListingsQuery } from "../../../lib/listings/rtk"

type PendingRedrive = {
  id: string
  eventName: string
  aggregateId: string | null
  reason: string
}

export default function AdminPage() {
  return (
    <ProtectedRoute requiredPermission="platform:read">
      <AdminOverview />
    </ProtectedRoute>
  )
}

function AdminOverview() {
  const { hasPermission } = useAuth()
  const canResolveDisputes = hasPermission("disputes:resolve")
  const canReviewKyc = hasPermission("kyc:review")
  const canReviewTickets = hasPermission("tickets:review")
  const canManageEvents = hasPermission("events:manage")
  const canReadReports = hasPermission("financial-reports:read")
  const canReadInfra = hasPermission("infrastructure:read")
  const canOverrideEscrow = hasPermission("escrow:override")

  const [redriveReasons, setRedriveReasons] = useState<Record<string, string>>(
    {},
  )
  const [redriveError, setRedriveError] = useState("")
  const [redriveNotice, setRedriveNotice] = useState("")
  const [pendingRedrive, setPendingRedrive] = useState<PendingRedrive | null>(
    null,
  )

  const {
    data: platform,
    error: platformError,
    isLoading: platformLoading,
  } = useGetPlatformSummaryQuery()
  const {
    data: deadLettersPage,
    error: deadLettersError,
    isLoading: deadLettersLoading,
  } = useGetAdminDeadLettersQuery(canReadInfra ? { limit: 50 } : skipToken)
  const [redriveDeadLetter, { isLoading: redriving }] =
    useRedriveAdminDeadLetterMutation()
  const {
    data: financialReport,
    error: financialError,
    isLoading: financialLoading,
  } = useGetFinancialReportQuery(canReadReports ? undefined : skipToken)
  const {
    data: disputePage,
    error: disputesError,
    isLoading: disputesLoading,
  } = useGetDisputesQuery(canResolveDisputes ? { limit: 100 } : skipToken)
  const {
    data: kycCases = [],
    error: kycError,
    isLoading: kycLoading,
  } = useGetKycCasesQuery(canReviewKyc ? undefined : skipToken)
  const {
    data: manualReviews = [],
    error: ticketError,
    isLoading: ticketLoading,
  } = useGetManualReviewListingsQuery(canReviewTickets ? undefined : skipToken)
  const {
    data: pendingEvents,
    error: eventsError,
    isLoading: eventsLoading,
  } = useGetPendingEventsQuery(canManageEvents ? { limit: 100 } : skipToken)

  const summaryCards = [
    { label: "Users", value: platform?.users },
    { label: "Listings", value: platform?.listings },
    { label: "Orders", value: platform?.orders },
    { label: "Escrows", value: platform?.escrows },
  ]
  const queueCards = [
    ...(canResolveDisputes
      ? [
          {
            label: "Dispute cases",
            count: disputePage?.items.length,
            hasMore: disputePage?.hasMore,
            loading: disputesLoading,
            unavailable: Boolean(disputesError),
            href: "/admin/disputes",
          },
        ]
      : []),
    ...(canReviewKyc
      ? [
          {
            label: "KYC reviews",
            count: kycCases.length,
            loading: kycLoading,
            unavailable: Boolean(kycError),
            href: "/admin/kyc",
          },
        ]
      : []),
    ...(canReviewTickets
      ? [
          {
            label: "Ticket reviews",
            count: manualReviews.length,
            loading: ticketLoading,
            unavailable: Boolean(ticketError),
            href: "/admin/tickets",
          },
        ]
      : []),
    ...(canManageEvents
      ? [
          {
            label: "Pending events",
            count: pendingEvents?.items.length,
            hasMore: pendingEvents?.hasMore,
            loading: eventsLoading,
            unavailable: Boolean(eventsError),
            href: "/admin/events",
          },
        ]
      : []),
  ]
  const financialRows = [
    ...(financialReport?.payments ?? []).map((row) => ({
      ...row,
      kind: "Payment",
    })),
    ...(financialReport?.transactions ?? []).map((row) => ({
      ...row,
      kind: "Transaction",
    })),
  ]

  const confirmRedrive = async () => {
    if (!pendingRedrive) return
    setRedriveError("")
    setRedriveNotice("")
    try {
      await redriveDeadLetter({
        id: pendingRedrive.id,
        reason: pendingRedrive.reason,
        idempotencyKey: createIdempotencyKey(),
      }).unwrap()
      setRedriveReasons((current) => {
        const next = { ...current }
        delete next[pendingRedrive.id]
        return next
      })
      setRedriveNotice(`Requeued ${pendingRedrive.eventName} for delivery.`)
      setPendingRedrive(null)
    } catch (err) {
      setRedriveError(
        getApiErrorMessage(
          err,
          "Unable to redrive outbox event. Ensure step-up MFA is active.",
        ),
      )
      setPendingRedrive(null)
    }
  }

  return (
    <main className="space-y-8">
      <header>
        <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
          Operations
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Operations overview
        </h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Live platform counts and queues available to your permissions.
        </p>
      </header>

      <ApiErrorNotice
        error={platformError}
        fallback="Unable to load platform summary."
      />

      <section
        aria-label="Platform summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summaryCards.map((card) => (
          <AdminSummaryCard
            key={card.label}
            label={card.label}
            value={card.value}
            loading={platformLoading}
            unavailable={Boolean(platformError)}
            large
          />
        ))}
      </section>

      <section aria-labelledby="queues-heading" className="space-y-4">
        <h2
          id="queues-heading"
          className="font-mono-data text-xs font-semibold tracking-wider text-ink-muted uppercase"
        >
          Review queues
        </h2>
        <ApiErrorNotice
          error={disputesError}
          fallback="Unable to load the dispute queue."
        />
        <ApiErrorNotice
          error={kycError}
          fallback="Unable to load KYC reviews."
        />
        <ApiErrorNotice
          error={ticketError}
          fallback="Unable to load ticket reviews."
        />
        <ApiErrorNotice
          error={eventsError}
          fallback="Unable to load pending events."
        />
        {queueCards.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {queueCards.map((card) => (
              <Link
                key={card.label}
                href={card.href}
                className="group rounded-2xl border border-border bg-card p-5 shadow-xs transition-colors hover:border-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono-data text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                    {card.label}
                  </p>
                  <ArrowRight
                    className="size-4 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-violet"
                    aria-hidden="true"
                  />
                </div>
                {card.loading ? (
                  <div className="mt-3">
                    <span role="status" className="sr-only">
                      Loading…
                    </span>
                    <Skeleton className="h-9 w-20" />
                  </div>
                ) : (
                  <p
                    className={`mt-3 font-mono-data text-3xl font-bold ${
                      card.unavailable || card.count === undefined
                        ? "text-base font-medium text-ink-muted"
                        : "text-ink"
                    }`}
                  >
                    {card.unavailable || card.count === undefined
                      ? "Unavailable"
                      : `${card.count}${card.hasMore ? "+" : ""}`}
                  </p>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-border bg-card p-5 text-sm text-ink-secondary">
            No review queues are available for your permissions.
          </p>
        )}
      </section>

      {canReadReports ? (
        <section aria-labelledby="financial-report-heading" className="space-y-4">
          <div>
            <h2
              id="financial-report-heading"
              className="font-mono-data text-xs font-semibold tracking-wider text-ink-muted uppercase"
            >
              Financial report
            </h2>
            <p className="mt-1 text-xs text-ink-secondary">
              {financialReport
                ? `${formatDate(financialReport.from)} – ${formatDate(financialReport.to)}`
                : "Default backend reporting range"}
            </p>
          </div>
          <ApiErrorNotice
            error={financialError}
            fallback="Unable to load the financial report."
          />
          <AdminFinancialReportTable
            rows={financialRows}
            isLoading={financialLoading}
            hasError={Boolean(financialError)}
          />
        </section>
      ) : null}

      {canReadInfra ? (
        <section aria-labelledby="dead-letter-heading" className="space-y-4">
          <h2
            id="dead-letter-heading"
            className="font-mono-data text-xs font-semibold tracking-wider text-ink-muted uppercase"
          >
            Dead-letter outbox
          </h2>
          <ApiErrorNotice
            error={deadLettersError}
            fallback="Unable to load dead-letter outbox events."
          />
          {redriveError ? (
            <p
              role="alert"
              className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
            >
              {redriveError}
            </p>
          ) : null}
          {redriveNotice ? (
            <p
              role="status"
              className="flex items-center gap-2 rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-success"
            >
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              <span>{redriveNotice}</span>
            </p>
          ) : null}
          {deadLettersLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : !deadLettersPage?.items.length ? (
            <p className="rounded-2xl border border-border bg-card p-5 text-sm text-ink-secondary">
              No dead-letter outbox events.
            </p>
          ) : (
            <div className="space-y-3">
              {deadLettersPage.items.map((item) => {
                const reason = redriveReasons[item.id] ?? ""
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-mono-data text-sm font-bold text-ink">
                            {item.eventName}
                          </p>
                          <Badge variant="warning" mono>
                            {item.attempts}/{item.maxAttempts} attempts
                          </Badge>
                        </div>
                        <p className="mt-1 font-mono-data text-xs text-ink-secondary">
                          Aggregate: {item.aggregateId ?? "—"} · Updated{" "}
                          {formatDate(item.updatedAt)}
                        </p>
                      </div>
                    </div>
                    {canOverrideEscrow ? (
                      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={reason}
                          onChange={(input) =>
                            setRedriveReasons((current) => ({
                              ...current,
                              [item.id]: input.target.value,
                            }))
                          }
                          placeholder="Redrive reason (10–500 characters)"
                          aria-label={`Redrive reason for ${item.eventName}`}
                          className="min-h-10 w-full min-w-0 rounded-xl border border-border-strong bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-violet sm:flex-1"
                        />
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={redriving || reason.trim().length < 10}
                          onClick={() =>
                            setPendingRedrive({
                              id: item.id,
                              eventName: item.eventName,
                              aggregateId: item.aggregateId ?? null,
                              reason: reason.trim(),
                            })
                          }
                        >
                          <RotateCcw className="size-3.5" aria-hidden="true" />
                          <span>Redrive</span>
                        </Button>
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      ) : null}

      <Dialog
        open={pendingRedrive !== null}
        onClose={() => {
          if (!redriving) setPendingRedrive(null)
        }}
        dismissible={!redriving}
        title="Redrive dead-letter event?"
        description="This requeues the outbox event for immediate delivery and logs an audited escrow-override action."
      >
        {pendingRedrive ? (
          <div className="space-y-4">
            <dl className="space-y-2 rounded-xl border border-border bg-canvas p-4 text-xs">
              <div>
                <dt className="font-mono-data font-semibold text-ink-muted uppercase">
                  Event
                </dt>
                <dd className="mt-0.5 font-mono-data font-semibold text-ink">
                  {pendingRedrive.eventName}
                </dd>
              </div>
              <div>
                <dt className="font-mono-data font-semibold text-ink-muted uppercase">
                  Aggregate ID
                </dt>
                <dd className="mt-0.5 font-mono-data text-ink-secondary">
                  {pendingRedrive.aggregateId ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="font-mono-data font-semibold text-ink-muted uppercase">
                  Reason
                </dt>
                <dd className="mt-0.5 text-ink-secondary">
                  {pendingRedrive.reason}
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap justify-end gap-2.5">
              <Button
                variant="secondary"
                disabled={redriving}
                onClick={() => setPendingRedrive(null)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                disabled={redriving}
                onClick={() => void confirmRedrive()}
              >
                {redriving ? "Requeuing…" : "Confirm redrive"}
              </Button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </main>
  )
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date)
}

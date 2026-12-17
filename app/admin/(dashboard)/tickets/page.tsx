"use client"

import { useState } from "react"
import { CheckCircle2, RefreshCw, TicketCheck } from "lucide-react"
import AdminDetail from "../../../../components/admin/AdminDetail"
import AdminSummaryCard from "../../../../components/admin/AdminSummaryCard"
import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import Badge from "../../../../components/ui/Badge"
import Button from "../../../../components/ui/Button"
import EmptyState from "../../../../components/ui/EmptyState"
import { ProtectedRoute } from "../../../../components/ui/ProtectedRoute"
import { formatNaira } from "../../../../lib/money"
import { getApiErrorMessage } from "../../../../lib/rtk-api"
import {
  useGetManualReviewEvidenceQuery,
  useGetManualReviewListingsQuery,
  useReviewManualListingMutation,
} from "../../../../lib/listings/rtk"
import type { ManualReviewDecision } from "../../../../lib/listings/types"
import TicketEvidencePanel from "./_components/TicketEvidencePanel"
import TicketReviewDecision, {
  TICKET_REJECTION_REASONS,
  type TicketRejectionReason,
} from "./_components/TicketReviewDecision"
import TicketReviewQueue from "./_components/TicketReviewQueue"

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Date unavailable"
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

export default function AdminTicketVerificationPage() {
  return (
    <ProtectedRoute requiredPermission="tickets:review">
      <TicketVerificationContent />
    </ProtectedRoute>
  )
}

function TicketVerificationContent() {
  const {
    data: submissions = [],
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetManualReviewListingsQuery()
  const manualReviewDisabled = getApiErrorMessage(error, "")
    .toLowerCase()
    .includes("manual ticket review is not enabled")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = manualReviewDisabled
    ? null
    : (submissions.find((submission) => submission.id === selectedId) ??
      submissions[0] ??
      null)
  const {
    data: evidence = [],
    error: evidenceError,
    isFetching: evidenceLoading,
    refetch: refreshEvidence,
  } = useGetManualReviewEvidenceQuery(selected?.id ?? "", {
    skip: !selected,
    refetchOnMountOrArgChange: true,
  })
  const [review, reviewState] = useReviewManualListingMutation()
  const [rejectionReason, setRejectionReason] = useState<TicketRejectionReason>(
    TICKET_REJECTION_REASONS[0],
  )
  const [note, setNote] = useState("")
  const [rejecting, setRejecting] = useState(false)
  const [notice, setNotice] = useState("")

  const decide = async (decision: ManualReviewDecision) => {
    if (!selected) return
    reviewState.reset()
    const reviewNote =
      decision === "reject" ? `${rejectionReason}: ${note.trim()}` : undefined
    const result = await review({
      listingId: selected.id,
      decision,
      ...(reviewNote ? { note: reviewNote } : {}),
    })
    if ("error" in result) return
    setSelectedId(null)
    setNote("")
    setRejecting(false)
    setNotice(
      decision === "approve"
        ? "Ticket evidence approved. The backend has saved the decision."
        : "Ticket evidence rejected. The backend has saved the reason.",
    )
  }

  const evidenceCount = submissions.reduce(
    (total, submission) => total + submission.quantity,
    0,
  )

  return (
    <main className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
            Admin · Ticket operations
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Ticket verification
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Review private seller evidence and record an approval or rejection
            decision.
          </p>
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
          <span>{isFetching ? "Refreshing…" : "Refresh queue"}</span>
        </Button>
      </header>

      {notice ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-success"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </p>
      ) : null}

      {manualReviewDisabled ? (
        <p
          role="alert"
          className="rounded-xl border border-warning-border bg-warning-soft px-4 py-3 text-sm font-medium text-warning"
        >
          Manual ticket review is disabled by the backend
          (MANUAL_TICKET_REVIEW_ENABLED). The queue and review actions are
          unavailable until the backend enables this feature.
        </p>
      ) : (
        <ApiErrorNotice
          error={error}
          fallback="Unable to load the ticket review queue."
        />
      )}
      <ApiErrorNotice
        error={evidenceError}
        fallback="Unable to load private ticket evidence."
      />
      <ApiErrorNotice
        error={reviewState.error}
        fallback="Unable to save the ticket review decision."
      />

      <section
        aria-label="Queue summary"
        className="grid gap-4 sm:grid-cols-2"
      >
        <AdminSummaryCard
          label="Pending listings"
          value={error ? "Unavailable" : submissions.length}
        />
        <AdminSummaryCard
          label="Tickets in pending listings"
          value={error ? "Unavailable" : evidenceCount}
        />
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.5fr)]">
        <TicketReviewQueue
          submissions={submissions}
          selectedId={selected?.id ?? null}
          isLoading={isLoading}
          hasError={Boolean(error)}
          disabled={manualReviewDisabled}
          onSelect={(submissionId) => {
            setSelectedId(submissionId)
            setRejecting(false)
            setNote("")
            setNotice("")
          }}
        />

        {selected ? (
          <section
            aria-labelledby="submission-heading"
            className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
          >
            <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
              <div className="min-w-0">
                <p className="font-mono-data text-xs text-ink-muted">
                  {selected.id}
                </p>
                <h2
                  id="submission-heading"
                  className="mt-1 font-display text-xl font-bold text-ink"
                >
                  {selected.title}
                </h2>
                <p className="mt-1 text-xs text-ink-secondary">
                  Submitted {formatDate(selected.createdAt)}
                </p>
              </div>
              <Badge variant="warning" className="w-fit shrink-0">
                Pending review
              </Badge>
            </div>

            <dl className="grid gap-x-8 gap-y-5 p-5 sm:grid-cols-2 sm:p-6">
              <AdminDetail
                label="Seller account ID"
                value={selected.ownerId}
                mono
              />
              <AdminDetail
                label="Partner event ID"
                value={selected.partnerEventId ?? "Not linked"}
                mono
              />
              <AdminDetail
                label="Ticket category"
                value={selected.ticketCategory}
              />
              <AdminDetail
                label="Quantity"
                value={`${selected.quantity} ${
                  selected.quantity === 1 ? "ticket" : "tickets"
                }`}
                mono
              />
              <AdminDetail
                label="Listing price"
                value={formatNaira(selected.price)}
                mono
              />
            </dl>

            <TicketEvidencePanel
              evidence={evidence}
              isLoading={evidenceLoading}
              onRefresh={() => void refreshEvidence()}
              formatDate={formatDate}
            />
            <TicketReviewDecision
              listingTitle={selected.title}
              rejecting={rejecting}
              rejectionReason={rejectionReason}
              note={note}
              isSaving={reviewState.isLoading}
              onReasonChange={setRejectionReason}
              onNoteChange={setNote}
              onApprove={() => void decide("approve")}
              onReject={() => void decide("reject")}
              onBeginReject={() => setRejecting(true)}
              onCancelReject={() => setRejecting(false)}
            />
          </section>
        ) : (
          <EmptyState
            icon={TicketCheck}
            title={isLoading ? "Loading review details…" : "No listing selected"}
            description={
              isLoading
                ? "Fetching seller submission details."
                : "Select a pending listing from the queue to inspect private seller evidence."
            }
          />
        )}
      </div>
    </main>
  )
}

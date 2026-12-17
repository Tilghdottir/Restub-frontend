"use client"

import { useState } from "react"
import { Building2, CheckCircle2, RefreshCw } from "lucide-react"
import ApiErrorNotice from "../../../../components/ui/ApiErrorNotice"
import Badge from "../../../../components/ui/Badge"
import Button from "../../../../components/ui/Button"
import Dialog from "../../../../components/ui/Dialog"
import EmptyState from "../../../../components/ui/EmptyState"
import { ProtectedRoute } from "../../../../components/ui/ProtectedRoute"
import { Skeleton } from "../../../../components/ui/Skeleton"
import { getApiErrorMessage } from "../../../../lib/rtk-api"
import {
  useGetPendingOrganizerApplicationsQuery,
  useReviewOrganizerApplicationMutation,
} from "../../../../lib/organizers/rtk"
import type {
  OrganizerApplication,
  OrganizerStatus,
} from "../../../../lib/organizers/types"

type ReviewTargetStatus = Exclude<OrganizerStatus, "pending">

type PendingDecision = {
  application: OrganizerApplication
  targetStatus: ReviewTargetStatus
}

const ACTION_LABELS: Record<ReviewTargetStatus, string> = {
  approved: "Approve",
  rejected: "Reject",
  suspended: "Suspend",
}

const CONFIRM_LABELS: Record<ReviewTargetStatus, string> = {
  approved: "Confirm approval",
  rejected: "Confirm rejection",
  suspended: "Confirm suspension",
}

export default function OrganizerApplicationsAdminPage() {
  return (
    <ProtectedRoute requiredPermission="events:manage">
      <OrganizerApplicationsContent />
    </ProtectedRoute>
  )
}

function OrganizerApplicationsContent() {
  const {
    data: applications = [],
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetPendingOrganizerApplicationsQuery()
  const [review, reviewState] = useReviewOrganizerApplicationMutation()
  const [pendingDecision, setPendingDecision] =
    useState<PendingDecision | null>(null)
  const [note, setNote] = useState("")
  const [submittingId, setSubmittingId] = useState<string | null>(null)
  const [notice, setNotice] = useState("")

  const openDecisionDialog = (
    application: OrganizerApplication,
    targetStatus: ReviewTargetStatus,
  ) => {
    reviewState.reset()
    setNote("")
    setPendingDecision({ application, targetStatus })
  }

  const confirmDecision = async (formEvent: React.FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    if (!pendingDecision) return
    setNotice("")
    setSubmittingId(pendingDecision.application.id)
    const cleanNote = note.trim()
    try {
      await review({
        profileId: pendingDecision.application.id,
        status: pendingDecision.targetStatus,
        ...(cleanNote ? { note: cleanNote } : {}),
      }).unwrap()
      setNotice(
        `Application updated to ${pendingDecision.targetStatus}.`,
      )
      setPendingDecision(null)
      setNote("")
    } catch {
      setNotice("")
      setPendingDecision(null)
    } finally {
      setSubmittingId(null)
    }
  }

  return (
    <main className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono-data text-xs font-semibold tracking-wider text-violet uppercase">
            Admin · Organizer applications
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Organizer review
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
          <span>{isFetching ? "Refreshing…" : "Refresh"}</span>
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

      {reviewState.error ? (
        <p
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
        >
          {getApiErrorMessage(
            reviewState.error,
            "The organizer status could not be updated.",
          )}
        </p>
      ) : null}

      {error ? (
        <div className="space-y-3">
          <ApiErrorNotice
            error={error}
            fallback="Applications could not be loaded."
          />
          <Button variant="primary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          <p role="status" className="sr-only">
            Loading pending applications…
          </p>
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Queue clear"
          description="There are no pending organizer applications."
        />
      ) : (
        <div className="space-y-4">
          {applications.map((application) => {
            const fullName = [
              application.user?.firstName,
              application.user?.lastName,
            ]
              .filter(Boolean)
              .join(" ")
            const isRowBusy = submittingId === application.id
            return (
              <article
                key={application.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-ink">
                      {application.displayName}
                    </h2>
                    <Badge variant="warning" className="capitalize">
                      {application.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-ink-secondary">
                    {application.user
                      ? `${fullName || "Applicant"} · ${application.user.email}`
                      : application.userId}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(["approved", "suspended", "rejected"] as const).map(
                    (status) => (
                      <Button
                        key={status}
                        variant={
                          status === "approved"
                            ? "primary"
                            : status === "rejected"
                              ? "danger"
                              : "secondary"
                        }
                        size="sm"
                        disabled={isRowBusy}
                        onClick={() => openDecisionDialog(application, status)}
                      >
                        {ACTION_LABELS[status]}
                      </Button>
                    ),
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Dialog
        open={pendingDecision !== null}
        onClose={() => {
          if (!reviewState.isLoading) setPendingDecision(null)
        }}
        dismissible={!reviewState.isLoading}
        title={
          pendingDecision
            ? `${ACTION_LABELS[pendingDecision.targetStatus]} ${pendingDecision.application.displayName}?`
            : "Confirm organizer review"
        }
        description={
          pendingDecision?.targetStatus === "approved"
            ? "This grants access to create primary events and onboard Bachs Connect payouts."
            : pendingDecision?.targetStatus === "suspended"
              ? "This suspends organizer workspace capabilities for this organization."
              : "This rejects the pending organizer application."
        }
      >
        <form onSubmit={confirmDecision} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="organizer-review-note"
              className="block text-xs font-semibold text-ink"
            >
              Review note (optional)
            </label>
            <textarea
              id="organizer-review-note"
              maxLength={1000}
              rows={3}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Optional internal or applicant context"
              className="w-full rounded-xl border border-border-strong bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-violet"
            />
          </div>
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button
              variant="secondary"
              disabled={reviewState.isLoading}
              onClick={() => setPendingDecision(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={
                pendingDecision?.targetStatus === "approved"
                  ? "primary"
                  : "danger"
              }
              disabled={reviewState.isLoading}
            >
              {reviewState.isLoading
                ? "Updating…"
                : pendingDecision
                  ? CONFIRM_LABELS[pendingDecision.targetStatus]
                  : "Confirm"}
            </Button>
          </div>
        </form>
      </Dialog>
    </main>
  )
}

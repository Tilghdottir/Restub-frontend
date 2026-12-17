"use client"

import { useState } from "react"
import { AlertTriangle, CheckCircle2, UserCheck } from "lucide-react"
import Button from "../../../../../components/ui/Button"
import Dialog from "../../../../../components/ui/Dialog"
import type {
  DisputeDetail,
  DisputeOutcome,
} from "../../../../../lib/disputes/types"

type ConfirmAction = "escalate" | "resolve" | null

export default function DisputeActions({
  detail,
  canModify,
  canRetryResolution,
  currentUserId,
  assigning,
  escalating,
  resolving,
  escalationReason,
  resolutionNote,
  resolutionOutcome,
  onEscalationReasonChange,
  onResolutionNoteChange,
  onResolutionOutcomeChange,
  onAssign,
  onEscalate,
  onResolve,
}: {
  detail: DisputeDetail
  canModify: boolean
  canRetryResolution: boolean
  currentUserId?: string
  assigning: boolean
  escalating: boolean
  resolving: boolean
  escalationReason: string
  resolutionNote: string
  resolutionOutcome: DisputeOutcome
  onEscalationReasonChange: (value: string) => void
  onResolutionNoteChange: (value: string) => void
  onResolutionOutcomeChange: (value: DisputeOutcome) => void
  onAssign: () => void
  onEscalate: () => void
  onResolve: () => void
}) {
  const [activeAction, setActiveAction] = useState<"resolve" | "escalate">(
    "resolve",
  )
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null)

  const effectiveOutcome =
    canRetryResolution && detail.resolutionOutcome
      ? detail.resolutionOutcome
      : resolutionOutcome

  const handleConfirm = () => {
    if (confirmAction === "escalate") {
      setConfirmAction(null)
      onEscalate()
    } else if (confirmAction === "resolve") {
      setConfirmAction(null)
      onResolve()
    }
  }

  return (
    <div className="space-y-6 p-5 sm:p-6">
      {canModify ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-canvas px-4 py-3">
          <div>
            <h3 className="font-mono-data text-xs font-semibold tracking-wider text-ink uppercase">
              Assignment
            </h3>
            <p className="mt-0.5 text-xs text-ink-secondary">
              {detail.assignedToUserId === currentUserId
                ? "Assigned to your account."
                : detail.assignedToUserId
                  ? `Currently assigned to ${detail.assignedToUserId}`
                  : "Case is unassigned."}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={onAssign}
            disabled={
              !currentUserId ||
              assigning ||
              detail.assignedToUserId === currentUserId
            }
          >
            <UserCheck className="size-3.5" aria-hidden="true" />
            <span>
              {assigning
                ? "Assigning…"
                : detail.assignedToUserId === currentUserId
                  ? "Assigned to you"
                  : "Assign to me"}
            </span>
          </Button>
        </div>
      ) : null}

      {(canModify || canRetryResolution) && (
        <div className="space-y-4">
          {canModify ? (
            <div
              role="group"
              aria-label="Case action mode"
              className="inline-flex rounded-xl border border-border bg-subtle p-1"
            >
              <button
                type="button"
                onClick={() => setActiveAction("resolve")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeAction === "resolve"
                    ? "bg-ink text-stage-ink"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                {canRetryResolution ? "Retry resolution" : "Resolve case"}
              </button>
              <button
                type="button"
                onClick={() => setActiveAction("escalate")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeAction === "escalate"
                    ? "bg-ink text-stage-ink"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                Escalate case
              </button>
            </div>
          ) : null}

          {activeAction === "escalate" && canModify ? (
            <div className="space-y-3 rounded-2xl border border-border bg-canvas p-4">
              <h3 className="font-mono-data text-xs font-semibold tracking-wider text-ink uppercase">
                Escalate case
              </h3>
              <label className="block space-y-1.5 text-xs font-semibold text-ink">
                <span>Reason</span>
                <textarea
                  value={escalationReason}
                  onChange={(event) =>
                    onEscalationReasonChange(event.target.value)
                  }
                  maxLength={1000}
                  rows={3}
                  placeholder="Describe why this dispute requires senior escalation"
                  className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm font-normal text-ink placeholder:text-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-violet"
                />
              </label>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmAction("escalate")}
                disabled={!escalationReason.trim() || escalating}
              >
                <AlertTriangle className="size-3.5" aria-hidden="true" />
                <span>{escalating ? "Escalating…" : "Escalate"}</span>
              </Button>
            </div>
          ) : (
            <div className="space-y-4 rounded-2xl border border-border bg-canvas p-4">
              <h3 className="font-mono-data text-xs font-semibold tracking-wider text-ink uppercase">
                {canRetryResolution ? "Retry failed resolution" : "Resolve case"}
              </h3>
              <label className="block space-y-1.5 text-xs font-semibold text-ink">
                <span>Outcome</span>
                <select
                  value={effectiveOutcome}
                  onChange={(event) =>
                    onResolutionOutcomeChange(
                      event.target.value as DisputeOutcome,
                    )
                  }
                  disabled={canRetryResolution}
                  className="min-h-10 w-full rounded-xl border border-border-strong bg-card px-3.5 py-2 text-sm font-normal text-ink focus:border-ink focus-visible:outline-2 focus-visible:outline-violet disabled:opacity-50"
                >
                  <option value="refund">Refund buyer from escrow</option>
                  <option value="uphold">
                    Uphold order and restore escrow to hold
                  </option>
                </select>
              </label>
              <label className="block space-y-1.5 text-xs font-semibold text-ink">
                <span>Resolution note</span>
                <textarea
                  value={resolutionNote}
                  onChange={(event) =>
                    onResolutionNoteChange(event.target.value)
                  }
                  maxLength={2000}
                  rows={3}
                  placeholder="Summarize the evidence basis for this decision"
                  className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm font-normal text-ink placeholder:text-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-violet"
                />
              </label>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-md text-xs text-ink-muted">
                  Resolution can trigger escrow refund or restore the order. The
                  backend records the decision and requires an idempotency key.
                </p>
                <Button
                  variant={
                    effectiveOutcome === "refund" ? "danger" : "primary"
                  }
                  onClick={() => setConfirmAction("resolve")}
                  disabled={!resolutionNote.trim() || resolving}
                >
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  <span>
                    {resolving
                      ? "Submitting…"
                      : canRetryResolution
                        ? "Retry resolution"
                        : "Submit resolution"}
                  </span>
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <Dialog
        open={confirmAction !== null}
        onClose={() => {
          if (!escalating && !resolving) setConfirmAction(null)
        }}
        dismissible={!escalating && !resolving}
        title={
          confirmAction === "escalate"
            ? "Escalate this dispute?"
            : "Confirm dispute resolution?"
        }
        description={
          confirmAction === "escalate"
            ? "Marks the case escalated and records your escalation note in the case history."
            : effectiveOutcome === "refund"
              ? "Outcome: Refund buyer from escrow. This initiates an escrow refund for the disputed order."
              : "Outcome: Uphold order and restore escrow to hold."
        }
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-canvas p-3.5 text-xs">
            <p className="font-mono-data font-semibold text-ink-muted uppercase">
              {confirmAction === "escalate"
                ? "Escalation reason"
                : "Resolution note"}
            </p>
            <p className="mt-1 wrap-break-word text-ink">
              {confirmAction === "escalate"
                ? escalationReason.trim()
                : resolutionNote.trim()}
            </p>
          </div>
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button
              variant="secondary"
              disabled={escalating || resolving}
              onClick={() => setConfirmAction(null)}
            >
              Cancel
            </Button>
            <Button
              variant={
                confirmAction === "resolve" && effectiveOutcome === "refund"
                  ? "danger"
                  : "primary"
              }
              disabled={escalating || resolving}
              onClick={handleConfirm}
            >
              {confirmAction === "escalate"
                ? "Confirm escalation"
                : canRetryResolution
                  ? "Confirm retry"
                  : "Confirm resolution"}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}

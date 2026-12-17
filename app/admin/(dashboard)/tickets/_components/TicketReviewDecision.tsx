"use client"

import { useState } from "react"
import { Check, XCircle } from "lucide-react"
import Button from "../../../../../components/ui/Button"
import Dialog from "../../../../../components/ui/Dialog"
import Select from "../../../../../components/ui/Select"

export const TICKET_REJECTION_REASONS = [
  "Proof is invalid or unreadable",
  "Event or ticket details do not match",
  "Duplicate or reused ticket evidence",
  "Other policy reason",
] as const

export type TicketRejectionReason = (typeof TICKET_REJECTION_REASONS)[number]

export default function TicketReviewDecision({
  listingTitle,
  rejecting,
  rejectionReason,
  note,
  isSaving,
  onReasonChange,
  onNoteChange,
  onApprove,
  onReject,
  onBeginReject,
  onCancelReject,
}: {
  listingTitle?: string
  rejecting: boolean
  rejectionReason: TicketRejectionReason
  note: string
  isSaving: boolean
  onReasonChange: (reason: TicketRejectionReason) => void
  onNoteChange: (note: string) => void
  onApprove: () => void
  onReject: () => void
  onBeginReject: () => void
  onCancelReject: () => void
}) {
  const [confirmApproveOpen, setConfirmApproveOpen] = useState(false)

  const handleConfirmApprove = () => {
    setConfirmApproveOpen(false)
    onApprove()
  }

  return (
    <div className="border-t border-border p-5 sm:p-6">
      {rejecting ? (
        <div className="space-y-4 rounded-2xl border border-danger-border/60 bg-danger-soft/30 p-4">
          <Select
            label="Rejection reason"
            value={rejectionReason}
            onChange={(event) =>
              onReasonChange(event.target.value as TicketRejectionReason)
            }
          >
            {TICKET_REJECTION_REASONS.map((reason) => (
              <option key={reason} value={reason}>
                {reason}
              </option>
            ))}
          </Select>
          <label className="block space-y-1.5 text-xs font-semibold text-ink">
            <span>Explanation for the seller</span>
            <textarea
              value={note}
              onChange={(event) => onNoteChange(event.target.value)}
              rows={3}
              maxLength={900}
              required
              placeholder="Provide clear guidance on why this proof could not be verified"
              className="w-full resize-y rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm font-normal text-ink placeholder:text-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-violet"
            />
          </label>
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="danger"
              disabled={!note.trim() || isSaving}
              onClick={onReject}
            >
              {isSaving ? "Saving…" : "Confirm rejection"}
            </Button>
            <Button
              variant="secondary"
              disabled={isSaving}
              onClick={onCancelReject}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button
            variant="primary"
            disabled={isSaving}
            onClick={() => setConfirmApproveOpen(true)}
          >
            <Check className="size-4" aria-hidden="true" />
            <span>{isSaving ? "Saving…" : "Approve evidence"}</span>
          </Button>
          <Button
            variant="secondary"
            disabled={isSaving}
            className="text-danger hover:bg-danger-soft"
            onClick={onBeginReject}
          >
            <XCircle className="size-4" aria-hidden="true" />
            <span>Reject evidence</span>
          </Button>
        </div>
      )}

      <Dialog
        open={confirmApproveOpen}
        onClose={() => {
          if (!isSaving) setConfirmApproveOpen(false)
        }}
        dismissible={!isSaving}
        title="Approve ticket verification?"
        description={
          listingTitle
            ? `Marks "${listingTitle}" verified so it can appear on the resale marketplace.`
            : "Marks this listing verified so it can appear on the resale marketplace."
        }
      >
        <div className="flex flex-wrap justify-end gap-2.5">
          <Button
            variant="secondary"
            disabled={isSaving}
            onClick={() => setConfirmApproveOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={isSaving}
            onClick={handleConfirmApprove}
          >
            {isSaving ? "Saving…" : "Confirm approval"}
          </Button>
        </div>
      </Dialog>
    </div>
  )
}

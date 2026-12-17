"use client"

import { useState } from "react"
import Button from "../../../../../../components/ui/Button"
import Dialog from "../../../../../../components/ui/Dialog"
import Toast from "../../../../../../components/ui/Toast"

export default function PurchaseTicketProblem({
  orderStatus,
  canOpenDispute,
  showForm,
  reason,
  submitting,
  error,
  message,
  supportMailto,
  onShowForm,
  onReasonChange,
  onConfirmSubmit,
  onCancel,
}: {
  orderStatus: string
  canOpenDispute: boolean
  showForm: boolean
  reason: string
  submitting: boolean
  error: string
  message: string
  supportMailto: string
  onShowForm: () => void
  onReasonChange: (value: string) => void
  onConfirmSubmit: () => void
  onCancel: () => void
}) {
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <section className="mt-6 rounded-2xl border border-border bg-card p-6">
      <h2 className="font-display text-lg font-bold text-ink">
        Problem with your ticket?
      </h2>

      {orderStatus === "disputed" ? (
        <p className="mt-2 text-sm text-ink-secondary">
          A dispute is already open for this order. Our team will review it and
          follow up by email.
        </p>
      ) : canOpenDispute ? (
        <>
          <p className="mt-2 text-sm text-ink-secondary">
            Report a missing, incorrect, or unusable ticket. Opening a dispute
            pauses order settlement while our team reviews it.
          </p>
          {!showForm ? (
            <Button
              variant="secondary"
              size="md"
              onClick={onShowForm}
              className="mt-4"
            >
              Report a ticket problem
            </Button>
          ) : (
            <form
              className="mt-4 space-y-4"
              onSubmit={(event) => {
                event.preventDefault()
                if (!reason.trim()) return
                setConfirmOpen(true)
              }}
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="purchase-dispute-reason"
                  className="block text-xs font-semibold text-ink"
                >
                  What went wrong?
                </label>
                <textarea
                  id="purchase-dispute-reason"
                  required
                  minLength={1}
                  maxLength={2000}
                  value={reason}
                  onChange={(event) => onReasonChange(event.target.value)}
                  rows={4}
                  placeholder="Describe the issue with your tickets…"
                  className="w-full resize-y rounded-xl border border-border-strong bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet"
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  type="submit"
                  variant="danger"
                  size="md"
                  disabled={submitting || !reason.trim()}
                >
                  {submitting ? "Submitting…" : "Submit report"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  disabled={submitting}
                  onClick={onCancel}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </>
      ) : (
        <p className="mt-2 text-sm text-ink-secondary">
          Ticket problems can be reported after payment is confirmed. Check the
          order status and your email for updates.
        </p>
      )}

      {error ? (
        <div className="mt-4">
          <Toast variant="danger" message={error} />
        </div>
      ) : null}

      {message ? (
        <div className="mt-4">
          <Toast variant="success" message={message} />
        </div>
      ) : null}

      <p className="mt-4 text-sm text-ink-secondary">
        Prefer email?{" "}
        <a
          href={supportMailto}
          className="font-semibold text-ink underline decoration-violet underline-offset-4 hover:text-violet"
        >
          Contact buyer support
        </a>
        .
      </p>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Open ticket dispute?"
        description="Opening a dispute freezes escrow settlement for this order while support investigates."
        maxWidthClass="max-w-md"
      >
        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            size="md"
            autoFocus
            onClick={() => setConfirmOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="md"
            onClick={() => {
              setConfirmOpen(false)
              onConfirmSubmit()
            }}
          >
            Yes, open dispute
          </Button>
        </div>
      </Dialog>
    </section>
  )
}

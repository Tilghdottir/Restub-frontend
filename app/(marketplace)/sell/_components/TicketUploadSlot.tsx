"use client"

import { AlertCircle, CheckCircle2, Clock, FileText, UploadCloud } from "lucide-react"
import Badge, { type BadgeVariant } from "../../../../components/ui/Badge"
import type {
  TicketOcrResult,
  TicketUploadStatus,
} from "../../../../lib/listings/types"

function formatFileSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function TicketUploadSlot({
  slotIndex,
  file,
  isPackage,
  isVerified,
  isUploading,
  isVerifying,
  hasUploadFailed,
  isUploaded,
  ticketStatus,
  ocrSummary,
  uploadProgress,
  isSubmitting,
  manualReviewSubmitted,
  onFileChange,
  onCancelUpload,
}: {
  slotIndex: number
  file: File | null
  isPackage: boolean
  isVerified: boolean
  isUploading: boolean
  isVerifying: boolean
  hasUploadFailed: boolean
  isUploaded: boolean
  ticketStatus: TicketUploadStatus | undefined
  ocrSummary: TicketOcrResult | undefined
  uploadProgress: number
  isSubmitting: boolean
  manualReviewSubmitted: boolean
  onFileChange: (file: File | undefined) => void
  onCancelUpload: () => void
}) {
  const isProcessing = ticketStatus === "processing"
  const isReviewPending = ticketStatus === "manual_review_pending"
  const isReviewApproved = ticketStatus === "manual_review_approved"
  const isReviewRejected = ticketStatus === "manual_review_rejected"
  const inputId = `ticket-file-${slotIndex}`
  const locked =
    isSubmitting || manualReviewSubmitted || isVerified || isProcessing

  const statusLabel = isReviewApproved
    ? "Review approved"
    : isVerified
      ? "Issuer verified"
      : isReviewPending
        ? "Under manual review"
        : isReviewRejected
          ? "Review rejected — replace file"
          : isProcessing
            ? "Verification in progress"
            : isUploading
              ? `Uploading · ${uploadProgress}%`
              : isVerifying
                ? "Verifying ticket…"
                : hasUploadFailed
                  ? isUploaded
                    ? "Verification failed"
                    : "Upload failed"
                  : isUploaded
                    ? "Uploaded · ready to verify"
                    : file
                      ? "Ready to upload"
                      : "File required"

  const badgeVariant: BadgeVariant = isVerified
    ? "success"
    : isReviewRejected || hasUploadFailed
      ? "danger"
      : isReviewPending || isProcessing || isUploading || isVerifying
        ? "warning"
        : file || isUploaded
          ? "violet"
          : "neutral"

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-sm font-bold text-ink">
          {isPackage ? "Package" : "Ticket"} {slotIndex}
        </span>
        <span aria-live="polite">
          <Badge variant={badgeVariant}>
            {isVerified ? (
              <CheckCircle2 className="size-3" aria-hidden="true" />
            ) : isReviewRejected || hasUploadFailed ? (
              <AlertCircle className="size-3" aria-hidden="true" />
            ) : isReviewPending || isProcessing ? (
              <Clock className="size-3" aria-hidden="true" />
            ) : null}
            {statusLabel}
          </Badge>
        </span>
      </div>

      <label
        htmlFor={inputId}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          if (locked) return
          onFileChange(event.dataTransfer.files[0])
        }}
        className={[
          "flex items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-3.5 transition-colors",
          "focus-within:ring-2 focus-within:ring-violet focus-within:ring-offset-2",
          locked
            ? "cursor-not-allowed border-border bg-subtle/60 opacity-75"
            : hasUploadFailed
              ? "cursor-pointer border-danger bg-danger-soft/30 hover:border-danger"
              : "cursor-pointer border-border-strong bg-canvas hover:border-ink",
        ].join(" ")}
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-ink-secondary">
            {file ? (
              <FileText className="size-4 text-violet" aria-hidden="true" />
            ) : (
              <UploadCloud className="size-4" aria-hidden="true" />
            )}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-semibold text-ink">
              {file?.name ??
                (isReviewApproved
                  ? "Approved by staff"
                  : isVerified
                    ? "Issuer verified"
                    : "Drop a file here or browse")}
            </span>
            <span className="mt-0.5 block font-mono-data text-[11px] text-ink-muted">
              {file
                ? formatFileSize(file.size)
                : isReviewApproved
                  ? "Approved through manual review"
                  : isVerified
                    ? "Issuer-verified ticket"
                    : "PDF, JPEG, or PNG · Max 5 MB"}
            </span>
          </span>
        </span>

        <span className="shrink-0 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-ink">
          {isVerified
            ? isReviewApproved
              ? "Approved"
              : "Verified"
            : file
              ? "Replace"
              : "Browse"}
        </span>

        <input
          id={inputId}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          disabled={locked}
          onChange={(event) => {
            onFileChange(event.currentTarget.files?.[0])
            event.currentTarget.value = ""
          }}
          className="sr-only"
        />
      </label>

      {isUploading || isVerifying ? (
        <div className="mt-3" aria-live="polite">
          {isUploading ? (
            <>
              <div
                className="h-2 overflow-hidden rounded-full bg-subtle"
                role="progressbar"
                aria-label={`Uploading ${file?.name ?? `ticket ${slotIndex}`}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={uploadProgress}
              >
                <div
                  className="h-full rounded-full bg-violet transition-[width]"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-xs text-ink-secondary">
                  Uploading securely…
                </span>
                <button
                  type="button"
                  onClick={onCancelUpload}
                  className="min-h-9 rounded-lg px-2.5 text-xs font-semibold text-ink underline underline-offset-2 hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <p className="text-xs text-ink-secondary">
              Checking ticket with the issuing partner…
            </p>
          )}
        </div>
      ) : null}

      {hasUploadFailed ? (
        <p
          role="alert"
          className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-danger"
        >
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          <span>
            {isUploaded
              ? "We couldn’t verify this file. Replace it or retry the upload."
              : "The upload didn’t finish. Retry this file."}
          </span>
        </p>
      ) : null}

      {ocrSummary ? (
        <p className="mt-2.5 rounded-xl bg-canvas px-3 py-2 text-[11px] leading-relaxed text-ink-muted">
          {"status" in ocrSummary ? (
            ocrSummary.status === "disabled" ? (
              "OCR screening is disabled."
            ) : ocrSummary.status === "not_run" ? (
              "OCR screening has not run yet."
            ) : (
              "OCR screening signals are unavailable for this file."
            )
          ) : (
            <>
              Screening signals: {Math.round(ocrSummary.confidence)}% confidence
              · {ocrSummary.characterCount} characters · event-name match:{" "}
              {ocrSummary.eventNameMatch ?? "not reported"}
            </>
          )}{" "}
          {"status" in ocrSummary &&
          ocrSummary.status !== "disabled" &&
          ocrSummary.status !== "not_run"
            ? "Staff may inspect the uploaded ticket directly."
            : "Screening signals do not confirm that a ticket is valid, authentic, or unused."}
        </p>
      ) : null}
    </div>
  )
}

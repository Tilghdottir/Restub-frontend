"use client"

import { useMemo, useRef, useState } from "react"
import ApiErrorNotice from "../../../../../../components/ui/ApiErrorNotice"
import Button from "../../../../../../components/ui/Button"
import Dialog from "../../../../../../components/ui/Dialog"
import ResourceCard from "../../../../../../components/ui/ResourceCard"
import { Skeleton } from "../../../../../../components/ui/Skeleton"
import Toast from "../../../../../../components/ui/Toast"
import { createIdempotencyKey } from "../../../../../../lib/api/device"
import { formatMinorCurrencyAmount } from "../../../../../../lib/money"
import { getApiErrorMessage } from "../../../../../../lib/rtk-api"
import {
  useGetRefundableAdmissionsQuery,
  useRefundAdmissionsMutation,
} from "../../../../../../lib/refunds/rtk"

export default function PurchaseAdmissionRefund({
  orderId,
}: {
  orderId: string
}) {
  const {
    data,
    error: queryError,
    isLoading,
    refetch,
  } = useGetRefundableAdmissionsQuery(orderId)
  const [refundAdmissions, { isLoading: submitting }] =
    useRefundAdmissionsMutation()
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [confirmOpen, setConfirmOpen] = useState(false)
  const idempotencyKey = useRef("")
  const idempotencySelection = useRef("")

  const selectedAdmissions = useMemo(
    () => data?.admissions.filter((admission) =>
      selectedIds.includes(admission.admissionId),
    ) ?? [],
    [data?.admissions, selectedIds],
  )

  const toggleAdmission = (admissionId: string) => {
    setSelectedIds((current) => {
      const next = current.includes(admissionId)
        ? current.filter((id) => id !== admissionId)
        : [...current, admissionId]
      idempotencyKey.current = ""
      idempotencySelection.current = ""
      return next
    })
    setError("")
    setMessage("")
  }

  const submitRefund = async () => {
    if (selectedAdmissions.length === 0) return
    const admissionIds = selectedAdmissions
      .map((admission) => admission.admissionId)
      .sort()
    const signature = admissionIds.join(",")
    if (
      !idempotencyKey.current ||
      idempotencySelection.current !== signature
    ) {
      idempotencyKey.current = createIdempotencyKey()
      idempotencySelection.current = signature
    }

    setError("")
    setMessage("")
    try {
      const result = await refundAdmissions({
        orderId,
        admissionIds,
        idempotencyKey: idempotencyKey.current,
      }).unwrap()
      idempotencyKey.current = ""
      idempotencySelection.current = ""
      setSelectedIds([])
      setMessage(
        result.status === "refunded"
          ? `Refund completed: ${formatMinorCurrencyAmount(result.amountMinor, "NGN")}.`
          : result.status === "refund_failed"
            ? "The refund could not be completed. Contact support if the amount was deducted."
            : `Refund submitted: ${formatMinorCurrencyAmount(result.amountMinor, "NGN")} is being processed.`,
      )
    } catch (reason) {
      setError(
        getApiErrorMessage(reason, "Unable to refund the selected admits."),
      )
    }
  }

  return (
    <ResourceCard>
      <h2 className="font-display text-base font-bold text-ink">
        Refund individual admits
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
        Select the unused admits to refund. Each refund is calculated from the
        original per-admit price and any applicable order fee.
      </p>

      <ApiErrorNotice
        error={queryError}
        fallback="Unable to load refundable admits."
        onRetry={() => void refetch()}
      />

      {isLoading ? (
        <div className="mt-4 space-y-3" role="status" aria-label="Loading refundable admits">
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-14 w-full rounded-xl" />
        </div>
      ) : data?.admissions.length ? (
        <fieldset className="mt-4 space-y-2">
          <legend className="sr-only">Select admits to refund</legend>
          {data.admissions.map((admission) => (
            <label
              key={admission.admissionId}
              className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border bg-canvas px-4 py-3 hover:border-border-strong"
            >
              <span className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(admission.admissionId)}
                  onChange={() => toggleAdmission(admission.admissionId)}
                  className="size-4 accent-violet"
                />
                <span className="text-sm font-semibold text-ink">
                  Admit {admission.sequence}
                </span>
              </span>
              <span className="font-mono-data text-xs text-ink-secondary">
                Face value{" "}
                {formatMinorCurrencyAmount(admission.paidPriceMinor, "NGN")}
              </span>
            </label>
          ))}
          <Button
            variant="danger"
            size="md"
            disabled={selectedIds.length === 0 || submitting}
            onClick={() => setConfirmOpen(true)}
            className="mt-2"
          >
            {submitting ? "Submitting…" : `Refund ${selectedIds.length} admit${selectedIds.length === 1 ? "" : "s"}`}
          </Button>
        </fieldset>
      ) : !queryError ? (
        <p className="mt-4 rounded-xl border border-border bg-canvas p-4 text-sm text-ink-secondary">
          There are no unused admits available for an individual refund.
        </p>
      ) : null}

      {error ? <div className="mt-4"><Toast variant="danger" message={error} /></div> : null}
      {message ? <div className="mt-4"><Toast variant="success" message={message} /></div> : null}

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Refund selected admits?"
        description="This action cannot be undone. The selected admits will be removed from your wallet after the payment provider confirms the refund."
        maxWidthClass="max-w-md"
      >
        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            size="md"
            autoFocus
            onClick={() => setConfirmOpen(false)}
          >
            Keep admits
          </Button>
          <Button
            variant="danger"
            size="md"
            disabled={submitting}
            onClick={() => {
              setConfirmOpen(false)
              void submitRefund()
            }}
          >
            Confirm refund
          </Button>
        </div>
      </Dialog>
    </ResourceCard>
  )
}

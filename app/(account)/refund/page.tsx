"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import BuyerPageShell from "../../../components/account/BuyerPageShell"
import ApiErrorNotice from "../../../components/ui/ApiErrorNotice"
import Badge from "../../../components/ui/Badge"
import Button from "../../../components/ui/Button"
import Dialog from "../../../components/ui/Dialog"
import ResourceCard from "../../../components/ui/ResourceCard"
import Select from "../../../components/ui/Select"
import { Skeleton } from "../../../components/ui/Skeleton"
import Toast from "../../../components/ui/Toast"
import { formatNaira } from "../../../lib/money"
import { useGetAccountSummaryQuery } from "../../../lib/account/rtk"
import { useOpenDisputeMutation } from "../../../lib/disputes/rtk"
import { useGetEscrowOperationStatusQuery } from "../../../lib/orders/rtk"
import { getApiErrorMessage } from "../../../lib/rtk-api"

export default function RefundPage() {
  const {
    data: account,
    error: accountError,
    isLoading: accountLoading,
    refetch: refetchAccount,
  } = useGetAccountSummaryQuery()
  const [openDispute, { isLoading }] = useOpenDisputeMutation()
  const [orderId, setOrderId] = useState("")
  const [reason, setReason] = useState("")
  const [submittedOrderId, setSubmittedOrderId] = useState("")
  const [result, setResult] = useState("")
  const [error, setError] = useState("")
  const [confirmOpen, setConfirmOpen] = useState(false)

  const {
    data: escrowStatus,
    error: escrowError,
    refetch: refetchEscrow,
  } = useGetEscrowOperationStatusQuery(submittedOrderId, {
    skip: !submittedOrderId,
  })
  const refundPending = Boolean(
    escrowStatus &&
      (escrowStatus.escrowStatus === "refund_pending" ||
        escrowStatus.refundStatus === "pending"),
  )
  const refundableOrders =
    account?.purchases.filter(
      (order) => order.status === "paid" || order.status === "fulfilled",
    ) ?? []
  const selectedOrder =
    refundableOrders.find((order) => order.id === orderId) ??
    refundableOrders[0]

  useEffect(() => {
    if (!submittedOrderId || !refundPending) return
    const interval = setInterval(() => {
      void refetchEscrow()
    }, 5000)
    return () => clearInterval(interval)
  }, [refundPending, refetchEscrow, submittedOrderId])

  const submitDispute = async () => {
    if (!selectedOrder) return
    const trimmedReason = reason.trim()
    setError("")
    setResult("")
    try {
      await openDispute({
        orderId: selectedOrder.id,
        reason: trimmedReason,
      }).unwrap()
      setSubmittedOrderId(selectedOrder.id)
      setReason("")
      setResult(
        "Refund dispute submitted. Support will review your order and escrow status.",
      )
    } catch (reasonError) {
      setError(
        getApiErrorMessage(reasonError, "Unable to submit this refund dispute."),
      )
    }
  }

  return (
    <BuyerPageShell eyebrow="Order support" title="Refunds & disputes">
      <ApiErrorNotice
        error={accountError}
        fallback="Unable to load your orders."
        onRetry={() => void refetchAccount()}
      />

      <div className="space-y-5">
        <ResourceCard>
          <h2 className="font-display text-base font-bold text-ink">
            Open a refund dispute
          </h2>
          <p className="mt-1 mb-5 text-sm leading-relaxed text-ink-secondary">
            Refund requests are reviewed by support against escrow and ticket
            redemption status. Submit your reason below to place the order
            escrow under review.
          </p>

          {accountLoading ? (
            <div className="space-y-3" role="status" aria-label="Loading orders">
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>
          ) : refundableOrders.length === 0 ? (
            <p className="rounded-xl border border-border bg-canvas p-4 text-sm text-ink-secondary">
              There are no paid or fulfilled orders currently available for a
              refund dispute.
            </p>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault()
                if (!selectedOrder) return
                if (reason.trim().length < 5) {
                  setError(
                    "Please provide at least 5 characters explaining your refund request.",
                  )
                  return
                }
                setError("")
                setConfirmOpen(true)
              }}
            >
              <Select
                id="refund-order-select"
                label="Order"
                value={selectedOrder?.id ?? ""}
                onChange={(event) => setOrderId(event.target.value)}
              >
                {refundableOrders.map((order) => (
                  <option key={order.id} value={order.id}>
                    {order.eventTitle} · {formatNaira(order.total)}
                  </option>
                ))}
              </Select>

              <div className="space-y-1.5">
                <label
                  htmlFor="refund-reason-textarea"
                  className="block text-xs font-semibold text-ink"
                >
                  Reason for refund
                </label>
                <textarea
                  id="refund-reason-textarea"
                  required
                  minLength={5}
                  maxLength={1000}
                  rows={3}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="Describe why you are requesting a refund for this order…"
                  className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet"
                />
              </div>

              {selectedOrder ? (
                <p className="font-mono-data text-xs text-ink-secondary">
                  Order {selectedOrder.id} · {formatNaira(selectedOrder.total)}{" "}
                  ·{" "}
                  <Link
                    href={`/account/purchases/${encodeURIComponent(selectedOrder.id)}`}
                    className="font-sans font-semibold text-ink underline decoration-violet underline-offset-4 hover:text-violet"
                  >
                    View order details
                  </Link>
                </p>
              ) : null}

              {error ? <Toast variant="danger" message={error} /> : null}
              {result ? <Toast variant="success" message={result} /> : null}

              <Button
                type="submit"
                variant="danger"
                size="md"
                disabled={isLoading || !selectedOrder}
              >
                {isLoading ? "Submitting…" : "Submit refund dispute"}
              </Button>
            </form>
          )}
        </ResourceCard>

        {submittedOrderId ? (
          <ResourceCard>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-ink">
                Order escrow status
              </h2>
              <Badge variant="warning" mono>
                {submittedOrderId}
              </Badge>
            </div>
            {escrowError ? (
              <div className="mt-3">
                <ApiErrorNotice
                  error={escrowError}
                  fallback="Unable to refresh the escrow status."
                />
              </div>
            ) : (
              <p className="mt-3 font-mono-data text-xs text-ink-secondary">
                {escrowStatus
                  ? `Escrow: ${escrowStatus.escrowStatus.replace(/_/g, " ")} · Refund: ${escrowStatus.refundStatus?.replace(/_/g, " ") ?? "pending review"}`
                  : "Checking the latest escrow status…"}
              </p>
            )}
          </ResourceCard>
        ) : null}
      </div>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Submit refund dispute?"
        description="Opening a dispute freezes escrow settlement for this order while our support team reviews your request."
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
              void submitDispute()
            }}
          >
            Yes, submit dispute
          </Button>
        </div>
      </Dialog>
    </BuyerPageShell>
  )
}

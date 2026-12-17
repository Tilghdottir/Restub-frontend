"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { ArrowLeft, Check, Copy } from "lucide-react"
import BuyerPageShell from "../../../../../components/account/BuyerPageShell"
import SellerPageShell from "../../../../../components/account/SellerPageShell"
import ApiErrorNotice from "../../../../../components/ui/ApiErrorNotice"
import { buttonStyles } from "../../../../../components/ui/Button"
import { Skeleton } from "../../../../../components/ui/Skeleton"
import { useAuth } from "../../../../../lib/auth/useAuth"
import { getApiErrorMessage } from "../../../../../lib/rtk-api"
import {
  useAcceptOrderDeliveryMutation,
  useGetEscrowOperationStatusQuery,
  useGetOrderDeliveryQuery,
  useGetOrderDetailQuery,
  useReleaseOrderEscrowMutation,
  useDeliverManualOrderTicketMutation,
} from "../../../../../lib/orders/rtk"
import { useOpenDisputeMutation } from "../../../../../lib/disputes/rtk"
import { getSupportMailto } from "../../../../../lib/support"
import PurchaseOrderOverview from "./_components/PurchaseOrderOverview"
import PurchaseDeliveryEscrow from "./_components/PurchaseDeliveryEscrow"
import PurchaseTicketProblem from "./_components/PurchaseTicketProblem"
import PurchaseAdmissionRefund from "./_components/PurchaseAdmissionRefund"

function PurchaseDetailInner({ orderId }: { orderId: string }) {
  const searchParams = useSearchParams()
  const fromSeller = searchParams.get("from") === "seller"
  const {
    data: order,
    isLoading,
    error,
    refetch: refetchOrder,
  } = useGetOrderDetailQuery(orderId)
  const { user } = useAuth()
  const [acceptDelivery, { isLoading: accepting }] =
    useAcceptOrderDeliveryMutation()
  const [releaseEscrow, { isLoading: releasing }] =
    useReleaseOrderEscrowMutation()
  const [deliverTicket] = useDeliverManualOrderTicketMutation()
  const [openDispute, { isLoading: openingDispute }] = useOpenDisputeMutation()
  const [actionError, setActionError] = useState("")
  const [actionMessage, setActionMessage] = useState("")
  const [disputeReason, setDisputeReason] = useState("")
  const [showDisputeForm, setShowDisputeForm] = useState(false)
  const [disputeError, setDisputeError] = useState("")
  const [disputeMessage, setDisputeMessage] = useState("")
  const [deliveryFiles, setDeliveryFiles] = useState<Record<number, File>>({})
  const [uploadingSlot, setUploadingSlot] = useState<number | null>(null)
  const [copiedOrderId, setCopiedOrderId] = useState(false)

  const canCheckEscrow =
    order?.status === "paid" || order?.status === "fulfilled"
  const {
    data: escrow,
    isFetching: checkingEscrow,
    error: escrowError,
    refetch: refetchEscrow,
  } = useGetEscrowOperationStatusQuery(orderId, {
    skip: !canCheckEscrow,
    refetchOnMountOrArgChange: true,
  })
  const escrowPending = Boolean(
    escrow &&
      (escrow.escrowStatus === "release_pending" ||
        escrow.escrowStatus === "refund_pending" ||
        escrow.releaseStatus === "pending" ||
        escrow.refundStatus === "pending"),
  )
  const isBuyer = Boolean(order && user?.id === order.buyerId)
  const isSeller = Boolean(order && user?.id === order.sellerId)
  const useSellerShell = fromSeller || (isSeller && !isBuyer)
  const Shell = useSellerShell ? SellerPageShell : BuyerPageShell

  const canOpenDispute =
    isBuyer && (order?.status === "paid" || order?.status === "fulfilled")

  const submitTicketProblem = async () => {
    if (!order) return
    setDisputeError("")
    setDisputeMessage("")
    try {
      const dispute = await openDispute({
        orderId: order.id,
        reason: disputeReason.trim(),
      }).unwrap()
      setShowDisputeForm(false)
      setDisputeReason("")
      setDisputeMessage(`Your report was submitted. Reference: ${dispute.id}`)
    } catch (reason) {
      setDisputeError(
        getApiErrorMessage(reason, "Unable to submit your ticket problem."),
      )
    }
  }

  const uploadDeliveryTicket = async (slot: number) => {
    const file = deliveryFiles[slot]
    if (!file || !order) return
    setActionError("")
    setActionMessage("")
    setUploadingSlot(slot)
    try {
      await deliverTicket({
        orderId: order.id,
        slotIndex: slot,
        file,
      }).unwrap()
      setDeliveryFiles((current) => {
        const next = { ...current }
        delete next[slot]
        return next
      })
      await refetchOrder()
      setActionMessage(`Ticket ${slot} delivered.`)
    } catch (reason) {
      setActionError(
        getApiErrorMessage(reason, `Unable to deliver ticket ${slot}.`),
      )
    } finally {
      setUploadingSlot(null)
    }
  }

  const { data: delivery, error: deliveryError } = useGetOrderDeliveryQuery(
    orderId,
    {
      skip:
        !order ||
        !isBuyer ||
        !order.manualDelivery ||
        !order.manualDeliverySubmittedAt,
    },
  )

  useEffect(() => {
    if (!canCheckEscrow || !escrowPending) return
    const interval = setInterval(() => {
      void refetchEscrow()
    }, 5000)
    return () => clearInterval(interval)
  }, [canCheckEscrow, escrowPending, refetchEscrow])

  const handleAcceptDelivery = async () => {
    if (!order) return
    setActionError("")
    setActionMessage("")
    try {
      await acceptDelivery(order.id).unwrap()
      setActionMessage("Delivery accepted.")
    } catch (reason) {
      setActionError(getApiErrorMessage(reason, "Unable to accept delivery."))
    }
  }

  const handleReleaseEscrow = async () => {
    if (!order) return
    setActionError("")
    setActionMessage("")
    try {
      await releaseEscrow({ orderId: order.id }).unwrap()
      setActionMessage(
        "Release started. The provider may take time to confirm settlement.",
      )
    } catch (reason) {
      setActionError(getApiErrorMessage(reason, "Unable to release escrow."))
    }
  }

  const copyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(orderId)
      setCopiedOrderId(true)
      setTimeout(() => setCopiedOrderId(false), 2000)
    } catch {
      // Clipboard unavailable
    }
  }

  const backHref = useSellerShell ? "/account/my-listings" : "/order"
  const backLabel = useSellerShell
    ? "Back to listings & sales"
    : "Back to orders"

  if (isLoading) {
    return (
      <Shell eyebrow={useSellerShell ? "Seller order" : "Order details"} title="Loading order">
        <div role="status" aria-label="Loading order details" className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl bg-stage/15" />
        </div>
      </Shell>
    )
  }

  if (error || !order) {
    return (
      <Shell
        eyebrow={useSellerShell ? "Seller order" : "Order details"}
        title="Order unavailable"
        headerAction={
          <Link
            href={backHref}
            className={buttonStyles({ variant: "secondary", size: "sm" })}
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            {backLabel}
          </Link>
        }
      >
        <ApiErrorNotice
          error={error ?? { message: "Unable to load order details." }}
          fallback="Unable to load order details."
          onRetry={() => void refetchOrder()}
        />
      </Shell>
    )
  }

  return (
    <Shell
      eyebrow={useSellerShell ? "Seller order & settlement" : "Order details"}
      title={order.eventTitle}
      headerAction={
        <Link
          href={backHref}
          className={buttonStyles({ variant: "secondary", size: "sm" })}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          {backLabel}
        </Link>
      }
    >
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-muted">Order ID:</span>
        <button
          type="button"
          onClick={() => void copyOrderId()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 font-mono-data text-xs font-semibold text-ink hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
        >
          <span>{orderId}</span>
          {copiedOrderId ? (
            <Check className="size-3.5 text-success" aria-hidden="true" />
          ) : (
            <Copy className="size-3.5 text-ink-muted" aria-hidden="true" />
          )}
        </button>
      </div>

      <PurchaseOrderOverview order={order} />

      {isBuyer &&
      order.sourceType === "event_ticket" &&
      ["paid", "fulfilled", "disputed"].includes(order.status) ? (
        <div className="mt-6">
          <PurchaseAdmissionRefund orderId={order.id} />
        </div>
      ) : null}

      {order.manualDelivery || canCheckEscrow ? (
        <PurchaseDeliveryEscrow
          order={order}
          isBuyer={isBuyer}
          isSeller={isSeller}
          canCheckEscrow={canCheckEscrow}
          escrow={escrow}
          checkingEscrow={checkingEscrow}
          escrowError={escrowError}
          delivery={delivery}
          deliveryError={deliveryError}
          deliveryFiles={deliveryFiles}
          uploadingSlot={uploadingSlot}
          actionError={actionError}
          actionMessage={actionMessage}
          accepting={accepting}
          releasing={releasing}
          onFileChange={(slot, file) =>
            setDeliveryFiles((current) => {
              const next = { ...current }
              if (file) next[slot] = file
              else delete next[slot]
              return next
            })
          }
          onUpload={(slot) => void uploadDeliveryTicket(slot)}
          onAcceptDelivery={() => void handleAcceptDelivery()}
          onReleaseEscrow={() => void handleReleaseEscrow()}
        />
      ) : null}

      {isBuyer ? (
        <PurchaseTicketProblem
          orderStatus={order.status}
          canOpenDispute={canOpenDispute}
          showForm={showDisputeForm}
          reason={disputeReason}
          submitting={openingDispute}
          error={disputeError}
          message={disputeMessage}
          supportMailto={getSupportMailto(order.id)}
          onShowForm={() => setShowDisputeForm(true)}
          onReasonChange={setDisputeReason}
          onConfirmSubmit={() => void submitTicketProblem()}
          onCancel={() => {
            setShowDisputeForm(false)
            setDisputeReason("")
            setDisputeError("")
          }}
        />
      ) : null}
    </Shell>
  )
}

export default function PurchaseDetailContent({
  orderId,
}: {
  orderId: string
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <PurchaseDetailInner orderId={orderId} />
    </Suspense>
  )
}

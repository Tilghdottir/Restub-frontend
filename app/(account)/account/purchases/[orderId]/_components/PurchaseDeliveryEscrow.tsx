"use client"

import { useState } from "react"
import { Download } from "lucide-react"
import ApiErrorNotice from "../../../../../../components/ui/ApiErrorNotice"
import Badge, { type BadgeVariant } from "../../../../../../components/ui/Badge"
import Button from "../../../../../../components/ui/Button"
import Dialog from "../../../../../../components/ui/Dialog"
import Toast from "../../../../../../components/ui/Toast"
import type {
  EscrowOperationStatus,
  OrderDeliveryResponse,
  OrderDetailResponse,
} from "../../../../../../lib/orders/models"
import ManualTicketDeliverySlots from "./ManualTicketDeliverySlots"

function escrowBadgeVariant(status?: string | null): BadgeVariant {
  if (!status) return "neutral"
  const normalized = status.toLowerCase()
  if (normalized === "released" || normalized === "settled" || normalized === "completed") {
    return "success"
  }
  if (normalized.includes("pending") || normalized === "hold") return "warning"
  if (normalized.includes("refund") || normalized.includes("fail")) return "danger"
  return "neutral"
}

export default function PurchaseDeliveryEscrow({
  order,
  isBuyer,
  isSeller,
  canCheckEscrow,
  escrow,
  checkingEscrow,
  escrowError,
  delivery,
  deliveryError,
  deliveryFiles,
  uploadingSlot,
  actionError,
  actionMessage,
  accepting,
  releasing,
  onFileChange,
  onUpload,
  onAcceptDelivery,
  onReleaseEscrow,
}: {
  order: OrderDetailResponse
  isBuyer: boolean
  isSeller: boolean
  canCheckEscrow: boolean
  escrow: EscrowOperationStatus | undefined
  checkingEscrow: boolean
  escrowError: unknown
  delivery: OrderDeliveryResponse | undefined
  deliveryError: unknown
  deliveryFiles: Record<number, File>
  uploadingSlot: number | null
  actionError: string
  actionMessage: string
  accepting: boolean
  releasing: boolean
  onFileChange: (slot: number, file?: File) => void
  onUpload: (slot: number) => void
  onAcceptDelivery: () => void
  onReleaseEscrow: () => void
}) {
  const [confirmAction, setConfirmAction] = useState<"accept" | "release" | null>(
    null,
  )

  return (
    <section className="mt-6 rounded-2xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-ink">
          Delivery and escrow
        </h2>

        {canCheckEscrow ? (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={escrowBadgeVariant(escrow?.escrowStatus)}>
              Escrow:{" "}
              {escrow?.escrowStatus.replace(/_/g, " ") ??
                (checkingEscrow ? "checking…" : "unavailable")}
            </Badge>
            {escrow?.releaseStatus ? (
              <Badge variant={escrowBadgeVariant(escrow.releaseStatus)}>
                Release: {escrow.releaseStatus.replace(/_/g, " ")}
              </Badge>
            ) : null}
            {escrow?.refundStatus ? (
              <Badge variant={escrowBadgeVariant(escrow.refundStatus)}>
                Refund: {escrow.refundStatus.replace(/_/g, " ")}
              </Badge>
            ) : null}
          </div>
        ) : null}
      </div>

      {order.manualDelivery ? (
        <p className="mt-3 text-sm text-ink-secondary">
          {order.manualDeliveryAcceptedAt
            ? `Delivery accepted ${new Date(order.manualDeliveryAcceptedAt).toLocaleString()}.`
            : order.manualDeliverySubmittedAt
              ? delivery?.tickets.length === order.quantity
                ? "Your tickets are ready to download below. Review the files and accept delivery when satisfied."
                : "The seller submitted the tickets. Secure download links are being prepared."
              : "Waiting for the seller to deliver the tickets."}
        </p>
      ) : null}

      {isBuyer && !order.manualDelivery && canCheckEscrow ? (
        <p className="mt-3 text-sm text-ink-secondary">
          This order uses email delivery. Check the inbox for the address used
          at checkout, including its spam folder, for your ticket.
        </p>
      ) : null}

      {escrowError ? (
        <div className="mt-3">
          <ApiErrorNotice
            error={escrowError}
            fallback="Unable to load escrow status."
          />
        </div>
      ) : null}

      {deliveryError ? (
        <div className="mt-3">
          <ApiErrorNotice
            error={deliveryError}
            fallback="Unable to load delivered ticket files."
          />
        </div>
      ) : null}

      {delivery?.tickets.length ? (
        <div className="mt-4 flex flex-wrap gap-2.5">
          {delivery.tickets.map((ticket) => (
            <a
              key={ticket.slotIndex}
              href={ticket.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border-strong bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            >
              <Download className="size-3.5 text-violet" aria-hidden="true" />
              Download ticket {ticket.slotIndex}
            </a>
          ))}
        </div>
      ) : null}

      {isSeller &&
      order.manualDelivery &&
      order.status === "paid" &&
      !order.manualDeliverySubmittedAt ? (
        <ManualTicketDeliverySlots
          quantity={order.quantity}
          ticketDeliveries={order.ticketDeliveries}
          files={deliveryFiles}
          uploadingSlot={uploadingSlot}
          onFileChange={onFileChange}
          onUpload={onUpload}
        />
      ) : null}

      {actionError ? (
        <div className="mt-4">
          <Toast variant="danger" message={actionError} />
        </div>
      ) : null}

      {actionMessage ? (
        <div className="mt-4">
          <Toast variant="success" message={actionMessage} />
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-3">
        {isBuyer &&
        order.manualDelivery &&
        order.status === "paid" &&
        order.manualDeliverySubmittedAt &&
        !order.manualDeliveryAcceptedAt ? (
          <Button
            variant="primary"
            size="md"
            disabled={accepting}
            onClick={() => setConfirmAction("accept")}
          >
            {accepting ? "Accepting…" : "Accept ticket delivery"}
          </Button>
        ) : null}

        {isSeller && canCheckEscrow && escrow?.escrowStatus === "hold" ? (
          <Button
            variant="primary"
            size="md"
            disabled={releasing || escrow.releaseStatus === "pending"}
            onClick={() => setConfirmAction("release")}
          >
            {releasing || escrow.releaseStatus === "pending"
              ? "Release pending…"
              : "Release escrow"}
          </Button>
        ) : null}
      </div>

      <Dialog
        open={confirmAction !== null}
        onClose={() => setConfirmAction(null)}
        title={
          confirmAction === "accept"
            ? "Accept ticket delivery?"
            : "Release order escrow?"
        }
        description={
          confirmAction === "accept"
            ? "Confirm that you have downloaded and verified every ticket file. Accepting delivery marks the order fulfilled and allows escrow funds to settle to the seller."
            : "This requests escrow release to your connected payout account. Funds cannot be reversed once settled."
        }
        maxWidthClass="max-w-md"
      >
        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            size="md"
            autoFocus
            onClick={() => setConfirmAction(null)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              const action = confirmAction
              setConfirmAction(null)
              if (action === "accept") onAcceptDelivery()
              else if (action === "release") onReleaseEscrow()
            }}
          >
            {confirmAction === "accept"
              ? "Yes, accept delivery"
              : "Yes, release escrow"}
          </Button>
        </div>
      </Dialog>
    </section>
  )
}

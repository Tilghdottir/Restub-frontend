"use client"

import Link from "next/link"
import { Calendar, Lock, MapPin } from "lucide-react"
import Badge, { type BadgeVariant } from "../../../../components/ui/Badge"
import { buttonStyles } from "../../../../components/ui/Button"
import type { DashboardTicketSummary } from "../../../../lib/account-data/types"

export function formatAccountDate(value: string | null): string {
  if (!value) return "Date to be confirmed"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: value.includes("T") ? "numeric" : undefined,
    minute: value.includes("T") ? "2-digit" : undefined,
  }).format(date)
}

function statusLabel(status: DashboardTicketSummary["status"]): string {
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

function statusVariant(status: DashboardTicketSummary["status"]): BadgeVariant {
  switch (status) {
    case "valid":
      return "success"
    case "listed":
    case "transferred":
      return "violet"
    case "sold":
      return "warning"
    case "cancelled":
    case "refunded":
    case "invalid":
    case "expired":
      return "danger"
    default:
      return "neutral"
  }
}

function actionLabel(action: DashboardTicketSummary["action"]): string | null {
  switch (action) {
    case "open_ticket":
      return "Open ticket"
    case "edit_listing":
      return "Edit listing"
    case "sell":
      return "Sell"
    case "transfer_now":
      return "Transfer now"
    default:
      return null
  }
}

export default function DashboardTicketRow({
  ticket,
}: {
  ticket: DashboardTicketSummary
}) {
  const actionText = actionLabel(ticket.action)
  const canSell = ticket.relationship === "buyer" && ticket.status === "valid"
  const orderHref = ticket.orderId
    ? `/account/purchases/${encodeURIComponent(ticket.orderId)}`
    : null
  const showSeparateOrderSupport =
    Boolean(orderHref) && orderHref !== ticket.actionHref

  return (
    <article
      className={[
        "rounded-2xl border p-4 sm:p-5",
        ticket.locked
          ? "border-border bg-subtle/70"
          : "border-border bg-card",
      ].join(" ")}
      aria-label={`${ticket.eventTitle}, ${statusLabel(ticket.status)}${
        ticket.locked ? ", ticket unavailable for use" : ""
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-display text-base font-bold text-ink">
              {ticket.eventTitle}
            </h3>
            {ticket.locked ? (
              <Badge variant="neutral">
                <Lock className="size-3" aria-hidden="true" />
                Locked
              </Badge>
            ) : null}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5 font-mono-data">
              <Calendar className="size-3.5 text-ink-muted" aria-hidden="true" />
              {formatAccountDate(ticket.eventDate)}
            </span>
            {ticket.venue ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-ink-muted" aria-hidden="true" />
                {ticket.venue}
              </span>
            ) : null}
          </div>

          <p className="mt-1.5 font-mono-data text-xs text-ink-muted">
            {[
              ticket.section,
              ticket.row ? `Row ${ticket.row}` : null,
              ticket.seats ? `Seat ${ticket.seats}` : null,
            ]
              .filter(Boolean)
              .join(" · ") ||
              `${ticket.quantity} ticket${ticket.quantity === 1 ? "" : "s"}`}
          </p>

          {ticket.attention ? (
            <p className="mt-2 text-xs font-semibold text-danger">
              {ticket.attention}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={statusVariant(ticket.status)}>
            {statusLabel(ticket.status)}
          </Badge>

          {actionText && ticket.actionHref ? (
            <Link
              href={ticket.actionHref}
              className={buttonStyles({ variant: "primary", size: "sm" })}
            >
              {actionText}
            </Link>
          ) : actionText ? (
            <span className="text-xs font-medium text-ink-muted">
              {ticket.status === "sold" ? "Awaiting acceptance" : actionText}
            </span>
          ) : null}

          {canSell ? (
            <Link
              href="/sell"
              className="text-xs font-semibold text-ink underline decoration-violet underline-offset-4 hover:text-violet"
            >
              Sell
            </Link>
          ) : null}

          {showSeparateOrderSupport && orderHref ? (
            <Link
              href={orderHref}
              className="text-xs font-medium text-ink-secondary underline underline-offset-4 hover:text-ink"
            >
              Order support
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  )
}
